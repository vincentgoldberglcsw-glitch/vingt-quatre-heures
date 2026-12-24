// Sonnet-derived experimental closed coachwork loft. NOT a vehicle or release candidate.
// Game axes: x across, y up, z forward; metres. u increases nose to tail.
// Reuse existing glazing, open tubs, wheel arches, sharp panel edges and physics.
import * as THREE from 'three';
import {similarity,transform} from './silhouette-math.js';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;
const pow=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
const fields=['bot','top','w','sh','n','tv'];
const defaults=[
 [0,.30,.40,.50,.50,3,1],[.06,.10,.50,.85,.50,3,1],
 [.25,.05,.55,.98,.50,4,.9],[.45,.05,.90,1,.45,4,.7],
 [.60,.05,1,.95,.45,3.5,.6],[.80,.05,.75,1,.50,4,.8],
 [.95,.10,.60,.90,.50,3,1],[1,.25,.45,.60,.50,3,1]];
function validate(P,S){
 for(const k of ['length','width','height','wheelbase','frontAxle','clearance','frontZ'])
  if(!Number.isFinite(P[k]))throw Error('Invalid dimension: '+k);
 if(P.length<=0||P.width<=0||P.height<=0||P.wheelbase<=0||P.frontAxle<0||
    P.frontAxle+P.wheelbase>P.length||P.clearance<0)throw Error('Invalid proportions');
 if(S.length<2||S[0].u!==0||S.at(-1).u!==1)throw Error('Stations must span 0 to 1');
 S.forEach((s,i)=>{
  if(!Number.isFinite(s.u)||fields.some(k=>!Number.isFinite(s[k]))||
     (i&&s.u<=S[i-1].u)||s.bot<0||s.top<=s.bot||s.w<=0||
     s.sh<=0||s.sh>=1||s.n<2||s.tv<=0||s.tv>1)throw Error('Invalid station '+i);
 });
}
// Shape-preserving cubic Hermite interpolation: no overshoot between adjacent constraints.
function spline(S,key){
 const h=S.slice(1).map((s,i)=>s.u-S[i].u);
 const d=h.map((v,i)=>(S[i+1][key]-S[i][key])/v);
 const m=[d[0]];
 for(let i=1;i<S.length-1;i++){
  const a=d[i-1],b=d[i],w1=2*h[i]+h[i-1],w2=h[i]+2*h[i-1];
  m.push(a*b<=0?0:(w1+w2)/(w1/a+w2/b));
 }
 m.push(d.at(-1));
 return (u,i)=>{
  const t=clamp((u-S[i].u)/h[i],0,1),t2=t*t,t3=t2*t;
  return clamp((2*t3-3*t2+1)*S[i][key]+(t3-2*t2+t)*h[i]*m[i]+
   (-2*t3+3*t2)*S[i+1][key]+(t3-t2)*h[i]*m[i+1],
   Math.min(S[i][key],S[i+1][key]),Math.max(S[i][key],S[i+1][key]));
 };
}
export function createCarBody(opts={}){
 const P={length:4.2,width:1.85,height:1.1,wheelbase:2.45,frontAxle:.9,clearance:.12,...opts.proportions};
 P.frontZ=P.frontZ??P.length/2;
 const M=P.rings??(opts.lowDetail?48:96),A=P.around??(opts.lowDetail?24:32);
 if(!Number.isInteger(M)||M<8||M>256||!Number.isInteger(A)||A<8||A>96||A%4)throw Error('Invalid fixed mesh resolution');
 const S=(opts.stations??defaults).map(s=>Array.isArray(s)?Object.fromEntries(['u',...fields].map((k,i)=>[k,s[i]])):{...s}).sort((a,b)=>a.u-b.u);
 validate(P,S);
 const V=(M+1)*A,geo=new THREE.BufferGeometry(),pos=new Float32Array((V+2)*3),idx=[];
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 for(let k=0;k<M;k++)for(let j=0;j<A;j++){
  const a=k*A+j,b=k*A+(j+1)%A;idx.push(a,a+A,b,b,a+A,b+A);
 }
 for(let j=0;j<A;j++){const j1=(j+1)%A;idx.push(V,j,j1,V+1,M*A+j1,M*A+j);}
 geo.setIndex(idx);
 function rebuild(){
  validate(P,S);
  const F=Object.fromEntries(fields.map(k=>[k,spline(S,k)]));
  let i=0;
  for(let k=0;k<=M;k++){
   const u=k/M;while(i<S.length-2&&S[i+1].u<u)i++;
   const s=Object.fromEntries(fields.map(k=>[k,F[k](u,i)]));
   const yb=P.clearance+P.height*s.bot,yt=P.clearance+P.height*s.top,ys=mix(yb,yt,s.sh);
   const z=P.frontZ-u*P.length,e=2/s.n;
   for(let j=0;j<A;j++){
    const a=2*Math.PI*j/A,c=Math.cos(a),sn=Math.sin(a),r=Math.pow(Math.abs(sn),e);
    const x=P.width*s.w*.5*pow(c,e)*(sn>=0?1-(1-s.tv)*r*r:1);
    pos.set([x,sn>=0?mix(ys,yt,r):mix(ys,yb,r),z],3*(k*A+j));
   }
   if(k===0||k===M)pos.set([0,ys,z],3*(V+(k===M?1:0)));
  }
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 }
 const mesh=new THREE.Mesh(geo,opts.material??new THREE.MeshStandardMaterial({color:0xcccccc,metalness:0,roughness:.65}));
 mesh.castShadow=true;mesh.receiveShadow=true;
 // These are station-constraint residuals, NOT raster silhouette error or fidelity scores.
 function measure(ref){
  const out={vertical:[],halfWidth:[]};
  for(const s of S){
   const x=s.u*P.length-P.frontAxle,t=ref.side?.(x),w=ref.plan?.(x);
   if(Number.isFinite(t?.top))out.vertical.push(P.clearance+P.height*s.top-t.top);
   if(Number.isFinite(t?.bottom))out.vertical.push(P.clearance+P.height*s.bot-t.bottom);
   if(Number.isFinite(w)&&w>0)out.halfWidth.push(P.width*s.w/2-w);
  }
  const stats=a=>a.length?{samples:a.length,rmsMm:1000*Math.sqrt(a.reduce((n,x)=>n+x*x,0)/a.length),maxAbsMm:1000*Math.max(...a.map(Math.abs))}:null;
  return {vertical:stats(out.vertical),halfWidth:stats(out.halfWidth)};
 }
 function fit(ref,strength=.5){
  if(!Number.isFinite(strength)||strength<0||strength>1)throw Error('Invalid fit strength');
  const before=measure(ref),backup=S.map(s=>({...s}));
  try{
   for(const s of S){
    const x=s.u*P.length-P.frontAxle,t=ref.side?.(x),w=ref.plan?.(x);
    if(Number.isFinite(t?.top))s.top=Math.max(.031,mix(s.top,(t.top-P.clearance)/P.height,strength));
    if(Number.isFinite(t?.bottom))s.bot=mix(s.bot,(t.bottom-P.clearance)/P.height,strength);
    s.bot=clamp(s.bot,0,s.top-.03);
    if(Number.isFinite(w)&&w>0)s.w=Math.max(.05,mix(s.w,2*w/P.width,strength));
   }
   rebuild();
  }catch(e){S.forEach((s,i)=>Object.assign(s,backup[i]));rebuild();throw e;}
  return {before,after:measure(ref)};
 }
 // Pixels to axle-registered metric coordinates, correcting tilt with one similarity.
 // Wheel center heights must match the specific reference (Manx has unequal tyre radii).
 function registerAxles(front,rear,frontRadius=.33,rearRadius=frontRadius){
  if(![...front,...rear,frontRadius,rearRadius].every(Number.isFinite)||frontRadius<=0||rearRadius<=0)throw Error('Invalid reference axles');
  const t=similarity(front,rear,[0,-frontRadius],[P.wheelbase,-rearRadius]);
  return (px,py)=>{const [x,down]=transform([px,py],t);return {x,y:-down};};
 }
 function setProportions(next){
  if('rings'in next||'around'in next)throw Error('Mesh resolution is fixed; create a new mesh');
  const candidate={...P,...next};validate(candidate,S);
  Object.assign(P,candidate);rebuild();return mesh;
 }
 rebuild();
 Object.assign(mesh.userData,{stations:S,proportions:P,rebuild,measure,fit,registerAxles,setProportions,
  axles:()=>({front:P.frontZ-P.frontAxle,rear:P.frontZ-P.frontAxle-P.wheelbase})});
 return mesh;
}
