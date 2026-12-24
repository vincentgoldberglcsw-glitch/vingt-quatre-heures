// The owner, Debbie and Rafe as built from the approved mock-ups of 2026-12-14: planar sculptor's heads and jointed, faceted bodies,
// in place of the smooth and ball-and-tube figures. Heads are written in centimetres with the eyes at y = 0, the face towards +z.
import * as THREE from 'three';
import { buildDylanSculpt } from './portrait-sculpt.js';

const R=[
/*0 crown   */[[0,11.3,2.5],[2,11.2,2.4],[3.6,10.8,2],[4.8,10.3,1.3],[5.4,10,.4],[5.6,10,-1],[5.6,10,-2.6],[4.8,10.2,-4.6],[2.8,10.5,-6],[0,10.6,-6.4]],
/*1 hairline*/[[0,8.2,7.9],[2.4,8.1,7.6],[4.3,7.9,6.6],[5.6,7.7,4.8],[6.5,7.4,2.8],[7.2,7.2,.4],[7.4,7.2,-2.4],[6.4,7.4,-6],[3.8,7.6,-8.4],[0,7.7,-9.2]],
/*2 forehead*/[[0,4.6,9],[2.4,4.7,8.8],[4.4,4.6,7.8],[5.7,4.4,5.7],[6.4,4.3,3.6],[7.6,4,.3],[7.9,3.8,-2.8],[6.9,3.8,-7],[4,3.8,-9.5],[0,3.8,-10.3]],
/*3 brow top*/[[0,2.3,9.2],[1.7,2.3,9.6],[3.9,2.6,9],[5.6,2.1,7],[6.2,1.9,4.2],[7.5,1.6,.3],[7.9,1.3,-2.8],[6.9,1.2,-7],[4,1.2,-9.6],[0,1.2,-10.4]],
/*4 brow low*/[[0,1.3,9],[1.5,1.2,8.6],[3.4,1.6,9],[5.3,1.1,7.5],[6.1,.9,4.4],[7.4,.7,.4],[7.8,.3,-2.8],[6.7,.1,-6.8],[3.9,0,-9.2],[0,0,-10]],
/*5 upper lid*/[[0,.5,9.1],[1.6,.05,7.9],[3.2,.65,8.5],[4.8,.15,7.4],[6,0,4.8],[7.3,-.3,.6],[7.6,-.8,-2.6],[6.3,-1.1,-6.2],[3.7,-1.3,-8.4],[0,-1.3,-9.1]],
/*6 lower lid*/[[0,-.6,9.4],[1.6,-.2,7.9],[3.2,-.65,8.4],[4.8,-.15,7.4],[6.2,-.7,4.8],[7.2,-1.1,.6],[7.2,-1.8,-2.5],[5.8,-2.3,-5.6],[3.4,-2.5,-7.3],[0,-2.5,-7.9]],
/*7 under eye*/[[0,-2.1,10.4],[1,-2,8.6],[3.2,-1.9,7.9],[5.5,-1.7,7.3],[6.7,-1.9,4.6],[7,-2.1,.6],[6.7,-2.8,-2.3],[5.2,-3.3,-5],[3,-3.5,-6.3],[0,-3.5,-6.8]],
/*8 nose tip */[[0,-3.6,11.7],[1.15,-3.4,10],[3,-3.6,7.8],[5.2,-3.5,6.6],[6.4,-3.4,4.2],[6.6,-3.8,.6],[6.1,-4.2,-2],[4.6,-4.4,-4.3],[2.7,-4.5,-5.5],[0,-4.5,-5.9]],
/*9 nose base*/[[0,-4.4,9.9],[1.75,-4.2,8.9],[2.9,-4.6,7.9],[4.5,-5,6.6],[5.9,-4.9,4],[6.3,-5,.7],[5.7,-5.2,-1.8],[4.3,-5.3,-3.9],[2.5,-5.4,-5],[0,-5.4,-5.4]],
/*10 upper lip*/[[0,-5.8,9.7],[1.1,-5.7,9.5],[2.6,-6.4,8],[4.1,-6.4,6.6],[5.6,-6.2,3.9],[6,-6.2,.8],[5.4,-6,-1.6],[4.1,-6,-3.6],[2.4,-6,-4.7],[0,-6,-5.1]],
/*11 mouth    */[[0,-6.55,9.1],[1.2,-6.5,8.9],[2.6,-6.6,8],[4,-7.3,6.4],[5.5,-7.2,3.7],[5.8,-7.1,.9],[5.2,-6.8,-1.5],[3.9,-6.7,-3.4],[2.3,-6.6,-4.5],[0,-6.6,-4.9]],
/*12 lower lip*/[[0,-7.6,9.4],[1.25,-7.5,9],[2.7,-6.9,7.9],[3.9,-8.3,6.3],[5.3,-8,3.4],[5.6,-7.8,1],[4.9,-7.4,-1.4],[3.7,-7.3,-3.2],[2.2,-7.2,-4.3],[0,-7.2,-4.7]],
/*13 chin dip */[[0,-8.8,8.6],[1.5,-8.7,8.3],[2.9,-8.6,7.4],[3.9,-9.2,6],[5,-8.7,3.2],[5.4,-8.3,1],[4.7,-7.9,-1.3],[3.6,-7.8,-3.1],[2.1,-7.7,-4.2],[0,-7.7,-4.6]],
/*14 chin     */[[0,-10.7,9.4],[1.9,-10.6,8.8],[3.1,-10.2,7.2],[4.1,-9.9,5.5],[4.9,-9.2,3],[5.2,-8.7,1],[4.6,-8.3,-1.2],[3.5,-8.2,-3],[2,-8.1,-4.1],[0,-8.1,-4.5]],
/*15 underside*/[[0,-11.6,7.8],[1.7,-11.5,7.3],[2.9,-10.9,6],[3.8,-10.3,4.6],[4.5,-9.6,2.8],[4.8,-9.1,1],[4.3,-8.7,-1.1],[3.3,-8.6,-2.9],[1.9,-8.5,-3.9],[0,-8.5,-4.3]],
/*16 throat   */[[0,-10.9,3],[1.3,-10.8,3],[2.3,-10.6,2.6],[3.2,-10.3,2],[3.8,-9.9,1],[4.1,-9.6,0],[3.7,-9.2,-1.6],[2.9,-9,-3],[1.7,-8.9,-3.8],[0,-8.9,-4.1]]];
const SKIN=0xc4906c,LIP=0xa5655a,GREY=0x8d8781,BROW=0x3a2a20,WHITE=0xd9d2c6,CLAY=0xe6e2da,TEETH=0xf2ecdc;
const PEOPLE={
 driver:{label:'DRIVER',tall:.93,soft:1,locks:1,brow:0x7d6252,lip:0xb87a64,seam:0x94604c,hair:0x33251c,shirt:0xf1ede2,jaw:1,width:1,nose:1,neck:1,glasses:'clear'},
 gendarme:{label:'GENDARME',hair:0x302720,brow:0x413126,lip:0xa76958,jaw:1.08,width:1.02,nose:1.10,neck:1.07,soft:.9,locks:1},
 photographer:{label:'PRESS',hair:0x6d4c32,brow:0x624630,lip:0xad7460,jaw:.90,width:.96,nose:.84,neck:.96,soft:.95,locks:1,glasses:'clear'},
 rafe:{label:'RAFE',salt:[0x4e3c2e,0x5c4d40,0x736960,0x938a80],hair:0x5a3f2a,shirt:0x242528,jaw:1.09,width:1.04,nose:1.05,neck:1.14,smile:1,beard:1},
 dylan:{label:'DYLAN',hair:0xb79b64,brow:0x967643,lip:0xb7806c,seam:0x9d6a59,shirt:0xb3261c,jaw:.83,width:.9,nose:.5,neck:.85,smile:0,refine:1,sub:1,crease:50,alpha:.55,eyeRefine:1,hairRefine:1},
 debbie:{label:'DEBBIE',hair:0x7a3418,shirt:0x18171a,jaw:.96,width:.99,nose:.62,neck:.9,smile:1,glasses:'dark',long:1,lip:0xb04a48}};
let who='driver',P=PEOPLE.driver;
function shape(i,j,p){let[x,y,z]=p;x*=P.width*(i>=10?P.jaw:1);
  if(i>=7&&i<=9&&j<=1){z-=(1-P.nose)*(j===0&&i===8?2.2:.5);if(j===1)x*=.7+.3*P.nose;}
  if(who==='dylan'){y*=.86;if(i>=8&&i<=10&&j<=1)z-=.5;if(i<=4)y+=.3;x*=1.1;if(P.refine){for(const[a,b,dx,dy,dz]of DYL)if(a===i&&b===j){x+=dx;y+=dy;z+=dz;}if(i===11&&j===2)y+=.18;if(i>=13&&i<=15&&j<=3){const k=1-j/4;y+=.35*k;z-=.38*k;}}}   // a child's face: big forehead, small nose and jaw
  if(who==='debbie'){if((i===3||i===4)&&j<=3)z-=.3;if(i===1&&j<=2)y+=.2;if(i>=14&&j<=2)y+=.35;if((i===10||i===12)&&j<=1)z+=.25;}
  if(P.smile){if(i===11&&j===2){y+=.75;}if(i===11&&j===1)y+=.3;if(i===10&&j<=1)y+=.15;if(i===12&&j<=1){y-=.45;z-=.15;}if(i===9&&(j===3||j===2))z+=.35;}
  if(P.beard){if(i>=13&&j<=3){y-=(i>=14?.9:.35);z+=.55;}else if(i>=11&&j>=2&&j<=5){x*=1.04;z+=.2;}}
  if(who==='debbie'){if(i>=5&&i<=12)x*=1.12;else if(i>=13)x*=1.1;else if(i>=2)x*=1.04;if(i>=13)y+=.9;if(i>=14)z-=.3;if(i>=8&&i<=11&&(j===2||j===3))z+=.3;}
  if(who==='driver'){if(i===11&&j===2)y+=.35;if(i===10&&j<=2)y-=.3;if(i===12&&j<=2)y+=.75;if(i===13&&j<=2)y+=.8;if(i===3&&j>0&&j<=2)y-=.3;if(i>=7&&i<=13&&j>=2&&j<=6){x*=1.05;}y*=P.tall;x*=1.07;}
  return[x,y,z];}
function paint(i,j){
  const H=P.hair,skin=SKIN;
  // Mouth color is now a separate continuous, surface-seated mesh rather than painted cage triangles.
  if(i>=10&&i<=12&&j<=1)return P.beard?0x916b55:skin;
  if(P.beard){if(i>=9&&i<=14&&j<=5&&!(i===9&&j>=2)){return(i>=12&&j<=2)?0xb9b4ac:(i>=13&&j<=4)?0x8a8079:0x4a3628;}if(i>=8&&i<=10&&j===5)return 0x4a3628;}
  if(i===3&&j>0&&j<=2)return skin;
  if(i===5&&(j===1||j===2)&&P.glasses!=='dark')return skin; // separate contoured eyes
  if(who==='dylan'){if(i<=1&&(i<1||j>=4))return H; if(i===2&&j>=5)return H; if((i===3||i===4)&&j>=6)return H; if(i>=5&&i<=7&&j>=7)return H; return skin;}   // a boy of eight: fair hair all round, no grey
  if(who==='rafe'){if(i===0)return j<=1||j>=4?H:skin; if(i===1)return j>=4?H:skin; if((i>=2&&i<=4)&&j>=6)return H; if(i>=5&&i<=7&&j>=7)return H; return skin;}
  if(who==='debbie'){if(i===0)return H; if(i===1&&j>=2)return H; if(i>=2&&i<=4&&j>=5)return H; if(i>=5&&i<=10&&j>=7)return H; return skin;}
  if(i<=1&&(i<1||j>=4))return H; if(i===2&&j>=6)return H; if(i===2&&j===5)return GREY;
  if((i===3||i===4)&&j>=6)return j===6?GREY:H; if(i>=5&&i<=7&&j>=7)return H;
  return skin;}
// Dylan-only Sonnet pass 1. Experimental anatomical offsets in cm, not photo measurements.
const DYL=[[6,4,0,0,.12],[7,3,0,.15,.25],[7,4,.1,.1,.22],[9,1,.15,0,-.05],[9,2,0,-.05,-.15],[10,0,0,0,-.12],[10,1,0,0,.15],[11,3,0,.25,.1],[11,4,0,.12,0],[12,0,0,0,.1],[13,0,0,0,-.25],[13,1,0,0,-.2],[14,0,0,0,.15],[14,1,0,0,.1],[14,4,.18,-.08,0],[14,5,.18,-.1,0],[15,5,.12,0,0]];
const DK=(x,y,z)=>Math.round(x*1e3)+','+Math.round(y*1e3)+','+Math.round(z*1e3);
function dylanNormals(pos,deg){
 const T=pos.length/9,fn=new Float32Array(T*3),ang=new Float32Array(T*3),grp=new Map(),cs=Math.cos(deg*Math.PI/180);
 const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),n=new THREE.Vector3(),Q=[A,B,C];
 for(let t=0;t<T;t++){
  for(let c=0;c<3;c++)Q[c].fromArray(pos,t*9+c*3);
  n.crossVectors(u.subVectors(B,A),v.subVectors(C,A)).normalize();fn.set([n.x,n.y,n.z],t*3);
  for(let c=0;c<3;c++){const p=Q[c];u.subVectors(Q[(c+1)%3],p).normalize();v.subVectors(Q[(c+2)%3],p).normalize();ang[t*3+c]=Math.acos(Math.max(-1,Math.min(1,u.dot(v))));const k=DK(p.x,p.y,p.z);if(!grp.has(k))grp.set(k,[]);grp.get(k).push(t*3+c);}
 }
 const out=new Float32Array(pos.length),sm=new Map(),S=new THREE.Vector3();
 for(const[k,L]of grp){
  S.set(0,0,0);for(const i of L){const f=(i/3|0)*3;S.x+=fn[f]*ang[i];S.y+=fn[f+1]*ang[i];S.z+=fn[f+2]*ang[i];}sm.set(k,S.clone().normalize());
  for(const i of L){const f=(i/3|0)*3;n.set(0,0,0);for(const j of L){const g=(j/3|0)*3;if(fn[f]*fn[g]+fn[f+1]*fn[g+1]+fn[f+2]*fn[g+2]>=cs){n.x+=fn[g]*ang[j];n.y+=fn[g+1]*ang[j];n.z+=fn[g+2]*ang[j];}}
   if(n.lengthSq()<1e-12)n.set(fn[f],fn[f+1],fn[f+2]);if(n.lengthSq()<1e-12)n.copy(sm.get(k));if(n.lengthSq()<1e-12)n.set(0,1,0);n.normalize();out.set([n.x,n.y,n.z],i*3);
  }
 }return{out,sm,fn};
}
// Symmetric tangent correction; retain crease/boundary edges and face-local colors.
function dylanSubdivide(pos,col,o={}){
 const al=o.alpha??.5,deg=o.crease??50,cs=Math.cos(deg*Math.PI/180);
 for(let L=0;L<Math.min(o.levels??1,2);L++){
  const{sm,fn}=dylanNormals(pos,deg),mid=new Map(),adj=new Map(),P=[],C=[];
  const key=i=>DK(pos[i],pos[i+1],pos[i+2]),ek=(s,t)=>{const a=key(s),b=key(t);return a<b?a+'|'+b:b+'|'+a;};
  for(let t=0;t<pos.length;t+=9)for(const[a,b]of[[t,t+3],[t+3,t+6],[t+6,t]]){const k=ek(a,b);if(!adj.has(k))adj.set(k,[]);adj.get(k).push(t/3);}
  const V=i=>new THREE.Vector3(pos[i],pos[i+1],pos[i+2]);
  const M=(s,t)=>{const k=ek(s,t);let p=mid.get(k);
   if(!p){const a=V(s),b=V(t),na=sm.get(key(s)),nb=sm.get(key(t)),m=a.clone().add(b).multiplyScalar(.5),fs=adj.get(k);
    let smooth=fs.length===2&&fs[0]!==fs[1];if(smooth){const[f,g]=fs;smooth=fn[f]*fn[g]+fn[f+1]*fn[g+1]+fn[f+2]*fn[g+2]>=cs;}
    if(smooth&&na.lengthSq()>.5&&nb.lengthSq()>.5){const d=Math.max(0,Math.min(1,(na.dot(nb)-cs)/(1-cs))),w=d*d*(3-2*d),da=m.clone().sub(a).dot(na),db=m.clone().sub(b).dot(nb),c=na.clone().multiplyScalar(-.5*al*w*da).addScaledVector(nb,-.5*al*w*db),cap=Math.min(.15,a.distanceTo(b)*.12);if(c.length()>cap)c.setLength(cap);m.add(c);}
    p=m.toArray();mid.set(k,p);
   }return{p,c:[(col[s]+col[t])/2,(col[s+1]+col[t+1])/2,(col[s+2]+col[t+2])/2]};
  };
  for(let t=0;t<pos.length;t+=9){const s=[t,t+3,t+6],v=s.map(i=>({p:[pos[i],pos[i+1],pos[i+2]],c:[col[i],col[i+1],col[i+2]]})),q=[M(s[0],s[1]),M(s[1],s[2]),M(s[2],s[0])];for(const T of[[v[0],q[0],q[2]],[q[0],v[1],q[1]],[q[2],q[1],v[2]],[q[0],q[1],q[2]]])for(const e of T){P.push(...e.p);C.push(...e.c);}}
  pos=P;col=C;
 }return{pos,col};
}
// Dylan-only Sonnet pass 2: surface-conforming stylized eyes, not reference-measured.
function dylanSurface(pos){
 const geo=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),m=new THREE.Mesh(geo,mat);
 const rc=new THREE.Raycaster(),o=new THREE.Vector3(),d=new THREE.Vector3(0,0,-1),cache=new Map();
 return{z(x,y){const k=x.toFixed(5)+','+y.toFixed(5);if(cache.has(k))return cache.get(k);o.set(x,y,40);rc.set(o,d);const h=rc.intersectObject(m)[0],z=h?40-h.distance:null;cache.set(k,z);return z;},dispose(){geo.dispose();mat.dispose();}};
}
function portraitEyes(g,pos,smile=1,options={}){
 const S=dylanSurface(pos),P=[],C=[],I=[],K=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];};
 const WHITE=K(0xf1ece4),CARUNCLE=K(0xe0b0a4),LASH=K(0x4a3322),CREASE=K(0xb5806a),LOWER=K(0xc99c88);
 const IRIS=[K(0x7a5230),K(0x4a2f1b),K(0x1e130b)],PUPIL=[K(0x050403),K(0x050403)],GLINT=[K(0xe8e3da),K(0xe8e3da)];
 // Consistent +Z winding, even for mirrored eye and lower lid; reject collapsed triangles.
 const tri=(a,b,c)=>{if(a<0||b<0||c<0)return;const ax=P[a*3],ay=P[a*3+1],cross=(P[b*3]-ax)*(P[c*3+1]-ay)-(P[b*3+1]-ay)*(P[c*3]-ax);if(Math.abs(cross)<1e-8)return;if(cross<0)I.push(a,c,b);else I.push(a,b,c);};
 try{
 for(const s of[1,-1]){
  const cx=s*(options.eyeX??3.3),a=options.eyeWidth??1.55,up=.62-.06*smile,lo=.44-.07*smile,yc=u=>u*.12,sh=u=>Math.pow(Math.max(0,1-u*u),.7),T=u=>yc(u)+up*sh(u),B=u=>yc(u)-lo*sh(u);
  const E=(x,y,e,c)=>{const z=S.z(x,y);if(z===null)return-1;const u=s*(x-cx)/a,den=Math.max(T(u)-B(u),.05),w=2*(y-B(u))/den-1;P.push(x,y,z+e+.14*Math.max(0,1-u*u)*Math.max(0,1-w*w));C.push(...c);return P.length/3-1;};
  const nu=10,nv=4,G=[];
  for(let i=0;i<=nu;i++){const u=-1+2*i/nu;G.push([]);for(let j=0;j<=nv;j++){const t=j/nv,mix=Math.max(0,Math.min(1,(-u-.68)/.32))*.65,c=WHITE.map((v,k)=>(v*(1-mix)+CARUNCLE[k]*mix)*(1-.15*t));G[i].push(E(cx+s*u*a,B(u)+(T(u)-B(u))*t,.03,c));}}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const p=G[i][j],q=G[i+1][j],r=G[i+1][j+1],t=G[i][j+1];tri(p,q,r);tri(p,r,t);}
  const disc=(x0,y0,r,cs,e,n,clip)=>{
   const c0=E(x0,y0,e,cs[0]),rows=[];
   for(let k=1;k<cs.length;k++){const row=[];for(let q=0;q<n;q++){const t=q/n*Math.PI*2,f=k/(cs.length-1),x=x0+Math.cos(t)*r*f;let y=y0+Math.sin(t)*r*f;if(clip){const u=s*(x-cx)/a;y=Math.min(Math.max(y,B(u)+.03),T(u)-.05);}row.push(E(x,y,e,cs[k]));}rows.push(row);}
   for(let q=0;q<n;q++){const q2=(q+1)%n;tri(c0,rows[0][q],rows[0][q2]);for(let k=1;k<rows.length;k++){const p=rows[k-1][q],pp=rows[k-1][q2],r=rows[k][q],rr=rows[k][q2];tri(p,r,rr);tri(p,rr,pp);}}
  };
  disc(cx,0,.56,IRIS,.085,16,true);disc(cx,0,.22,PUPIL,.135,12,true);disc(cx-.13,.17,.065,GLINT,.18,8,true);
  const rib=(f,u0,u1,w,c,e)=>{let p=null;for(let i=0;i<=10;i++){const u=u0+(u1-u0)*i/10,x=cx+s*u*a,y=f(u),q=[E(x,y,e,c),E(x,y+w(u),e,c)];if(p){tri(p[0],p[1],q[0]);tri(p[1],q[1],q[0]);}p=q;}};
  rib(T,-.95,.95,u=>.065+.04*Math.max(0,u),LASH,.055);
  rib(u=>T(u)+.38,-.7,.8,()=>.035,CREASE,.035);
  rib(B,-.8,.9,()=>-.045,LOWER,.04);
 }
 }finally{S.dispose();}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new THREE.Mesh(geo,mat);mesh.name='portraitEyes';mesh.receiveShadow=true;g.add(mesh);return mesh;
}
// Dylan-only Sonnet pass 3: reference-unverified hair candidate.
// Use existing painted scalp as the mask; retain its approved color and geometry.
function dylanHair(g,pos,col,o={}){
 const H=new THREE.Color(o.hair??0xd9b768),C=new THREE.Vector3(0,1.5,-1.8),W=new THREE.Vector3(0,10.6,-4);
 const N=Math.max(1,Math.min(150,o.count??150)),maxT=Math.max(0,Math.min(2800,o.maxTris??2800)),S=6;
 const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
 const hl=(x,z)=>2.4+4.4*sm(1,7,z)-3.1*sm(-2,-8,z);
 let seed=0x9e3779b9;
 const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const geo0=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 const mat0=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),m=new THREE.Mesh(geo0,mat0);
 const rc=new THREE.Raycaster(),d=new THREE.Vector3(),og=new THREE.Vector3();
 const hit=(v,fringe=false)=>{d.copy(v).sub(C).normalize();if(d.lengthSq()<.5)return null;og.copy(C).addScaledVector(d,40);rc.set(og,d.clone().negate());
  const h=rc.intersectObject(m)[0];if(!h||!h.face)return null;
  const scalp=[h.face.a,h.face.b,h.face.c].every(i=>Math.abs(col[3*i]-H.r)+Math.abs(col[3*i+1]-H.g)+Math.abs(col[3*i+2]-H.b)<.035);
  if(!scalp&&!(fringe&&h.point.z>5.8&&h.point.y>2.65&&Math.abs(h.point.x)<6.4))return null;
  const n=h.face.normal.clone();if(n.dot(d)<0)n.negate();return{p:h.point.clone(),n:n.lerp(d,.5).normalize()};
 };
 const P=[],Cl=[],I=[],c=new THREE.Color(),hsl={},b=new THREE.Vector3();H.getHSL(hsl);
 try{
 for(let a=0;a<N&&I.length/3+8<=maxT;a++){
  const u=(a+.5)/N,th=1.86*Math.sqrt(u)+(R()-.5)*.05,ph=a*2.39996+(R()-.5)*.3;
  const q=new THREE.Vector3(Math.sin(th)*Math.sin(ph),Math.cos(th),Math.sin(th)*Math.cos(ph)).multiplyScalar(12).add(C);
  let h=hit(q);if(!h||h.p.y<hl(h.p.x,h.p.z)+.1)continue;
  let p=h.p,n=h.n;
  const fw=sm(0,6,p.z),L=(3.6+2.8*R())*(1+.58*fw),vol=.32+.75*fw+.34*sm(7,11,p.y),ph0=R()*Math.PI*2;
  const dir=new THREE.Vector3().subVectors(p,W).lerp(new THREE.Vector3(.92,-.83,.18),.88*fw),pts=[];
  for(let k=0;k<=S;k++){
   pts.push({p:p.clone().addScaledVector(n,.12+vol*Math.sin(Math.PI*Math.min(1,k/S)*.93)),n:n.clone()});
   if(k===S)break;
   dir.addScaledVector(n,-dir.dot(n));if(dir.lengthSq()<1e-8)break;dir.normalize();
   dir.applyAxisAngle(n,Math.sin(ph0+k*.83)*.3).y-=.04;
   const fringe=fw>.45;const h2=hit(p.clone().addScaledVector(dir,L/S),fringe);if(!h2||h2.p.y<(fringe&&h2.p.z>5.8?2.75:hl(h2.p.x,h2.p.z)-.3))break;p=h2.p;n=h2.n;
  }
  const maxPoints=Math.floor((maxT-I.length/3)/4)+1;if(pts.length>maxPoints)pts.length=maxPoints;
  if(pts.length<3)continue;
  const base=P.length/3,w0=.7+.36*R(),tone=R(),e=pts.length-1;
  pts.forEach((r,k)=>{
   const f=k/e,tg=pts[Math.min(k+1,e)].p.clone().sub(pts[Math.max(k-1,0)].p);
   b.crossVectors(tg,r.n).normalize();if(b.lengthSq()<.5)b.crossVectors(new THREE.Vector3(0,0,1),r.n).normalize();
   const w=w0*(1-.92*f*f),t=.22*(1-.8*f),l=Math.min(.8,hsl.l*(.72+.42*tone+.15*f)),sat=Math.min(.72,Math.max(.3,hsl.s+(tone-.5)*.18)),hu=hsl.h+(R()-.5)*.02;
   P.push(r.p.x-b.x*w,r.p.y-b.y*w,r.p.z-b.z*w,r.p.x+b.x*w,r.p.y+b.y*w,r.p.z+b.z*w,r.p.x+r.n.x*t,r.p.y+r.n.y*t,r.p.z+r.n.z*t);
   for(const k2 of[.88,.88,1]){c.setHSL(hu,sat,l*k2);Cl.push(c.r,c.g,c.b);}
  });
  for(let k=0;k<e;k++){const A=base+3*k,B=A+3;I.push(A,B,B+2,A,B+2,A+2,A+2,B+2,B+1,A+2,B+1,A+1);}
 }
 }finally{geo0.dispose();mat0.dispose();}
 if(!I.length)return null;
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(Cl,3));geo.setIndex(I);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,side:THREE.DoubleSide}));mesh.name='dylanHair';mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);return mesh;
}
// P0 portrait geometry: independent indexed anatomical surfaces; no claimed photo fit.
// Ear cross-section: concha bowl, antihelix, helix rim and attached lobe.
function sculptAdultEar(side,width,id){
 const N=40,M=14,positions=[],colors=[],indices=[],skin=new THREE.Color(SKIN),shadow=new THREE.Color(0xa36e59),rim=new THREE.Color(0xcc967c),c=new THREE.Color();
 const x0=6.48*width+(id==='debbie'?.13:0);
 for(let j=0;j<=M;j++){
  const r=.015+.985*j/M;
  for(let k=0;k<=N;k++){
   const a=k/N*Math.PI*2,u=Math.cos(a),v=Math.sin(a);
   const lobe=Math.max(0,-u),helix=.42*Math.exp(-(((r-.79)/.15)**2)),anti=.25*Math.exp(-(((r-.46)/.13)**2))*(.65+.35*v),bowl=-.28*Math.exp(-(((r-.23)/.22)**2));
   const out=.66+.37*r+helix+anti+bowl+.13*lobe;
   const y=-2.15+r*(2.85+.22*lobe)*u,z=-1.26+r*(1.42*v-.46*u)+.20*lobe*r;
   positions.push(side*(x0+out),y,z);
   c.copy(skin).lerp(shadow,.38*Math.exp(-(((r-.24)/.26)**2))).lerp(rim,.32*Math.exp(-(((r-.79)/.17)**2)));
   colors.push(c.r,c.g,c.b);
  }
 }
 // Close the back of the shell into the side of the skull.
 for(let k=0;k<=N;k++){const a=k/N*Math.PI*2,u=Math.cos(a),v=Math.sin(a),l=Math.max(0,-u);positions.push(side*(x0-.13),-2.15+(2.85+.22*l)*u,-1.26+1.42*v-.46*u+.20*l);colors.push(skin.r,skin.g,skin.b);}
 const center=positions.length/3;positions.push(side*(x0-.25),-2.15,-1.26);colors.push(skin.r,skin.g,skin.b);
 const tri=(a,b,c)=>{if(side>0)indices.push(a,b,c);else indices.push(a,c,b);};
 for(let j=0;j<=M;j++)for(let k=0;k<N;k++){const a=j*(N+1)+k,b=a+1,d=a+N+1,e=d+1;tri(a,d,b);tri(b,d,e);}
 const back=(M+1)*(N+1);for(let k=0;k<N;k++)tri(back+k,center,back+k+1);
 const bowlCenter=positions.length/3;positions.push(side*(x0+.66-.28*Math.exp(-((.23/.22)**2))),-2.15,-1.26);colors.push(skin.r*.8,skin.g*.8,skin.b*.8);for(let k=0;k<N;k++)tri(bowlCenter,k,k+1);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
 // Match the duplicated seam normals, without averaging front and rear.
 const n=geo.attributes.normal,v0=new THREE.Vector3(),v1=new THREE.Vector3();for(let j=0;j<=M+1;j++){const a=j*(N+1),b=a+N;v0.fromBufferAttribute(n,a).add(v1.fromBufferAttribute(n,b)).normalize();n.setXYZ(a,v0.x,v0.y,v0.z);n.setXYZ(b,v0.x,v0.y,v0.z);}n.needsUpdate=true;
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.74,side:THREE.DoubleSide}));m.name='anatomical ear shell';m.castShadow=m.receiveShadow=true;return m;
}
function addDebbieGroom(g){
 // Preserve the established long auburn silhouette and length, reconstruct as connected flowing volume.
 const Y=[11.9,9.6,6,2,-2,-6,-10,-14,-18.5],RX=[.04,6.2,8.4,9,8.9,9.2,9.8,10.2,8.8],RZ=[.04,6.6,9,10,9,8.2,7.6,7,5.5],OPEN=[48,48,62,80,98,98,98,84,84],N=64,M=48,p=[],col=[],ix=[];
 const base=new THREE.Color(0x7a3418),dark=new THREE.Color(0x56230f),light=new THREE.Color(0x9c5127),c=new THREE.Color();
 const lerp=(a,b,t)=>a+(b-a)*t;
 const interp=(v,t)=>{const i=Math.min(v.length-2,Math.floor(t)),u=t-i,a=v[i],b=v[i+1],m0=(b-v[Math.max(0,i-1)])*.5,m1=(v[Math.min(v.length-1,i+2)]-a)*.5;return Math.max(Math.min(a,b),Math.min(Math.max(a,b),(2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*b+(u**3-u*u)*m1));};
 for(let j=0;j<=M;j++){const t=j/M*(Y.length-1),y=interp(Y,t),rx=interp(RX,t),rz=interp(RZ,t),opening=interp(OPEN,t)*Math.PI/180,vol=Math.min(1,t/1.6);
  for(let k=0;k<=N;k++){const f=k/N,a=opening+(2*Math.PI-2*opening)*f,phase=a*13+t*.83+.65*Math.sin(a*3-t*.8),wave=vol*(.40*Math.sin(phase)+.20*Math.sin(a*5-t*1.4)),hem=Math.max(0,(t-6)/2);
   p.push(Math.sin(a)*(rx+wave),y+hem*(.65*Math.sin(a*5+.6)+.22*Math.sin(phase)),Math.cos(a)*(rz+wave)-lerp(1.8,1.2,vol));
   c.copy(base).lerp(dark,.24*(1-Math.sin(phase))+.10*hem).lerp(light,.16*(1+Math.sin(phase))+.06*Math.sin(a*5)**2);col.push(c.r,c.g,c.b);
  }
 }
 for(let j=0;j<M;j++)for(let k=0;k<N;k++){const a=j*(N+1)+k,b=a+1,d=a+N+1,e=d+1;ix.push(a,d,b,b,d,e);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setIndex(ix);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,side:THREE.DoubleSide}));mesh.name='continuous auburn groom';mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
}
// Candidate anatomy details using Sonnet's surface sampler. Dimensions are scaffold-derived, not photo landmarks.
function adultFaceDetails(g,pos){
 const surf=dylanSurface(pos),p=[],colors=[],indices=[],c=new THREE.Color();
 const smooth=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t);};
 const mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t).getHex();
 const point=(x,y,offset,color)=>{
  const z=surf.z(x,y);if(z===null||!Number.isFinite(z))return -1;
  p.push(x,y,z+offset);c.setHex(color);colors.push(c.r,c.g,c.b);return p.length/3-1;
 };
 const tri=(a,b,c)=>{if(a<0||b<0||c<0)return;const x=p[b*3]-p[a*3],y=p[b*3+1]-p[a*3+1],u=p[c*3]-p[a*3],v=p[c*3+1]-p[a*3+1],n=x*v-y*u;if(Math.abs(n)<1e-8)return;if(n>0)indices.push(a,b,c);else indices.push(a,c,b);};
 // Ribbon sampling with real, independently shaded lip volumes and a recessed-looking opening.
 const ribbon=(n,m,fn)=>{const rows=[];for(let i=0;i<=n;i++){const u=i/n*2-1,row=[];for(let j=0;j<=m;j++)row.push(point(...fn(u,j/m)));rows.push(row);}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=rows[i][j],b=rows[i+1][j],d=rows[i][j+1],e=rows[i+1][j+1];tri(a,b,d);tri(b,e,d);}};
 const center=shape(11,0,R[11][0])[1],corner=shape(11,2,R[11][2]),w=corner[0]*(P.smile?1.02:.96),rise=Math.max(-.12,Math.min(.65,corner[1]-center));
 const lip=P.lip||LIP,dark=P.beard?0x795044:mix(lip,0x5c322d,.42),light=mix(lip,SKIN,.25);
 const y0=u=>center+rise*u*u, taper=u=>Math.pow(Math.max(0,1-u*u),.72),open=u=>(P.smile?.27:.065)*taper(u);
 try{
  ribbon(32,4,(u,t)=>{const a=taper(u),cup=.81+.19*Math.cos((Math.abs(u)-.28)*Math.PI*2),h=(P.smile?.36:.40)*a*cup;return[u*w,y0(u)+open(u)+h*t,.025+.115*a*Math.sin(Math.PI*t)+.035*a*(1-t),mix(dark,lip,smooth(0,.32,t)*(1-.28*smooth(.7,1,t)))];});
  ribbon(32,4,(u,t)=>{const a=taper(u),h=(P.smile?.43:.38)*a;return[u*w,y0(u)-open(u)-h*t,.025+.13*a*Math.sin(Math.PI*t)+.032*a*(1-t),mix(dark,light,.72*Math.sin(Math.PI*t))];});
  ribbon(32,2,(u,t)=>[u*w,y0(u)+open(u)*(2*t-1),.029+.018*taper(u),0x59332f]);
  if(P.smile)ribbon(24,2,(u,t)=>{const v=u*.77,h=open(v),a=taper(u);return[v*w,y0(v)+h*(.06+.75*t*a),.055,mix(0xb6a79a,0xe4dacf,.70*t+.15)];});
  // Nasal apertures: follow the alar base, avoid freestanding black spheres.
  for(const side of [-1,1]){
   const q=shape(9,1,R[9][1]),cx=side*q[0]*.67,cy=q[1]+.055;
   ribbon(18,3,(u,t)=>{const a=taper(u);return[cx+side*u*.43,cy+.11*u+(.23*t-.10)*a,.025,mix(0x885a49,0x57372e,.55*Math.sin(Math.PI*t)*a)];});
   if(P.glasses!=='dark'){
    const q=shape(3,2,R[3][2]),inner=shape(3,1,R[3][1]),outer=shape(3,3,R[3][3]),bx=(inner[0]+outer[0])/2,bw=(outer[0]-inner[0])*.5;
    ribbon(24,3,(u,t)=>{const a=taper(u),x=side*(bx+bw*u),y=q[1]-.21*u+.28*a;return[x,y+(.23*t-.10)*a,.025+.04*a*Math.sin(Math.PI*t),mix(P.brow||BROW,SKIN,.22+.20*Math.abs(u))];});
   }
  }
 }finally{surf.dispose();}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.73,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.name='anatomical lips nostrils and brows';m.receiveShadow=true;g.add(m);
}
function build(id,shades=false){
  if(id==='dylan')return buildDylanSculpt(shades,portraitEyes);
  who=id;P=shades?{...PEOPLE[who],glasses:'dark'}:PEOPLE[who];const painted=true,bare=true;
  const g=new THREE.Group(),pos=[],col=[],C=new THREE.Color();
  const hash=p=>{const v=Math.sin(p[0]*12.9898+p[1]*78.233+p[2]*37.719)*43758.5453;return v-Math.floor(v);};
  const tri=(a,b,c,h,fine,d=0)=>{const beard=who==='rafe'&&(h===0x4a3628||h===0x8a8079||h===0xb9b4ac);if(painted&&d<2&&P.salt&&who!=='rafe'&&(h===P.hair||h===GREY||beard)){const md=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],ab=md(a,b),bc=md(b,c),ca=md(c,a);
      for(const t of[[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]]){const r=hash(md(t[0],md(t[1],t[2])));let k=Math.floor(r*4);if(h===GREY||h===0xb9b4ac)k=2+(k&1);else if(h===0x4a3628)k=r<.78?(k&1):2;else if(h===0x8a8079)k=1+(k%3);if(d<1)tri(t[0],t[1],t[2],h,false,1);else tri(t[0],t[1],t[2],P.salt[k],true,2);}return;}
    C.setHex(painted?h:CLAY);for(const p of[a,b,c]){pos.push(...p);col.push(C.r,C.g,C.b);}};
  const D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),quad=(a,b,c,d,h)=>{if(D(a,c)<D(b,d)){tri(a,d,c,h);tri(a,c,b,h);}else{tri(a,d,b,h);tri(b,d,c,h);}};   // a b along the upper row, d c below
  const m=p=>[-p[0],p[1],p[2]];
  const top=[0,11.8,-1.8],isHair=(i,j)=>i<0||(i<R.length-1&&j>=0&&j<9&&paint(i,j)===P.hair);
  const V=R.map((row,i)=>row.map((p,j)=>{let q=shape(i,j,p);if(painted&&!P.long&&!P.locks){const all=[[i-1,j-1],[i-1,j],[i,j-1],[i,j]].every(([a,b])=>a<0||b<0||b>8||isHair(a,b));if(all)q=[q[0]*1.06,q[1]+.4+Math.max(0,q[2])*.05,(q[2]+1.5)*1.05-1.5];}return q;}));
  for(let j=0;j<9;j++){const a=V[0][j],b=V[0][j+1],h=who==='rafe'&&j>1&&j<4?SKIN:P.hair;tri(top,a,b,h);tri(top,m(b),m(a),h);}
  for(let i=0;i<R.length-1;i++)for(let j=0;j<9;j++){const h=paint(i,j),a=V[i][j],b=V[i][j+1],c=V[i+1][j+1],d=V[i+1][j];quad(a,b,c,d,h);quad(m(b),m(a),m(d),m(c),h);}
  // Shared smoothing for heads without the existing groom subdivision.
  if(!P.locks){const r=dylanSubdivide(pos,col,{levels:2,crease:70,alpha:.85});pos.length=col.length=0;for(const v of r.pos)pos.push(v);for(const v of r.col)col.push(v);}
  // P0 pass: continuous scalp/beard pigmentation replaces random flat triangle patches.
  // Geometry and outfit remain the existing approved character scaffold; no photo-fit claim.
  if(who==='rafe'||who==='debbie'){
    const skin=new THREE.Color(SKIN),base=new THREE.Color(who==='rafe'?0x58483c:0x7a3418),grey=new THREE.Color(0x938a80),brown=new THREE.Color(0x49372d),warm=new THREE.Color(0xb27d65),c=new THREE.Color();
    const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
    for(let i=0;i<pos.length;i+=3){
      const x=pos[i],y=pos[i+1],z=pos[i+2],ax=Math.abs(x),a=Math.atan2(ax,z+1.8),front=Math.cos(a);
      c.copy(skin).lerp(warm,.12*Math.exp(-((ax-4)**2/6+(y+2.2)**2/8))*smooth(0,.8,front));
      if(who==='rafe'){
        const hairline=8.8-7.7*smooth(.57,1.65,a)-4.8*smooth(1.75,2.8,a)+1.15*Math.exp(-(((a-.48)/.20)**2));
        const hair=smooth(hairline-.30,hairline+.30,y);
        const phase=22*a+1.8*y+.32*Math.sin(a*8+y*.45),variation=.5+.5*Math.sin(phase);
        const hairColor=base.clone().lerp(grey,.16+.27*smooth(.4,1.6,a)+.12*variation);
        c.lerp(hairColor,hair);
        // Connected beard, sideburn and moustache masks with a clean mouth opening.
        const beardTop=-5.5+4.7*smooth(2.2,6.4,ax),back=smooth(-2,3.1,z);
        const jaw=smooth(beardTop+.5,beardTop-.55,y)*back;
        const mouthGap=(1-smooth(1.7,3.0,ax))*smooth(-8.25,-7.1,y)*(1-smooth(-5.1,-4.6,y));
        const moustache=(1-smooth(2.0,3.0,ax))*smooth(-6.45,-5.9,y)*(1-smooth(-4.4,-3.9,y))*smooth(6,8,z);
        const beard=Math.max(jaw*(1-mouthGap),moustache);
        const salt=.13+.56*smooth(-7.0,-11.9,y)+.09*(.5+.5*Math.sin(x*19+y*16+Math.sin(z*13)));
        c.lerp(brown.clone().lerp(grey,Math.max(0,Math.min(1,salt))),beard);
      }else{
        const line=8.0-5.5*smooth(.37,1.2,a)-7.5*smooth(1.25,2.25,a);
        c.lerp(base,smooth(line-.45,line+.45,y));
      }
      col[i]=c.r;col[i+1]=c.g;col[i+2]=c.b;
    }
  }
  const dylanFaceEnd=pos.length;
  if(who==='dylan'&&P.refine&&P.hairRefine)dylanHair(g,pos,col,{hair:P.hair});
  // neck and shoulders, faceted
  const ring=(y,rx,rz,z)=>Array.from({length:10},(_,k)=>{const t=k/10*Math.PI*2+Math.PI/10;return[Math.sin(t)*rx,y,z+Math.cos(t)*rz];});
  const nk=P.neck,N=[ring(-6.5,4.6*nk,4.4*nk,-.8),ring(-11,4.8*nk,4.9*nk,-.6),ring(-15,5.2*nk,5.3*nk,-.4),ring(-17.5,8,6.5,-.8),ring(-20,13,7.5,-1),ring(-25,14,8,-1)];
  for(let i=0;i<1;i++)for(let k=0;k<10;k++)quad(N[i][k],N[i][(k+1)%10],N[i+1][(k+1)%10],N[i+1][k],i>=2?P.shirt:SKIN);
  // Independent anatomical ear shells: retain placement, separate from face/groom subdivision.
  for(const side of [-1,1])g.add(sculptAdultEar(side,P.width*(who==='driver'?1.07:1),who));
  if(P.locks){const o=groom(pos,col);pos.length=col.length=0;for(const v of o.pos)pos.push(v);for(const v of o.col)col.push(v);g.add(o.hair);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  if(!P.locks){geo.attributes.normal.array.set(dylanNormals(pos.slice(0,dylanFaceEnd),70).out,0);geo.attributes.normal.needsUpdate=true;}
  if(P.soft&&!(who==='dylan'&&P.refine)){const q=geo.attributes.position,nr=geo.attributes.normal,sum={},key=k=>q.getX(k).toFixed(2)+','+q.getY(k).toFixed(2)+','+q.getZ(k).toFixed(2);for(let k=0;k<q.count;k++){const a=sum[key(k)]||(sum[key(k)]=new THREE.Vector3());a.x+=nr.getX(k);a.y+=nr.getY(k);a.z+=nr.getZ(k);}
    const v=new THREE.Vector3(),w=new THREE.Vector3();for(let k=0;k<q.count;k++){v.set(nr.getX(k),nr.getY(k),nr.getZ(k));w.copy(sum[key(k)]).normalize();v.lerp(w,P.soft).normalize();nr.setXYZ(k,v.x,v.y,v.z);}}
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:painted?.62:.75,flatShading:false,side:THREE.DoubleSide}));mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
  const std=(c,r=.5)=>new THREE.MeshStandardMaterial({color:c,roughness:r,flatShading:true});
  const poly=(pts,c,r=.5,m=0)=>{const q=[];for(let k=1;k<pts.length-1;k++)q.push(...pts[0],...pts[k],...pts[k+1]);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(q,3));G.computeVertexNormals();const o=new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:THREE.DoubleSide,flatShading:true}));o.castShadow=true;g.add(o);return o;};
  if(painted&&P.long){
    // One continuous groom rather than hundreds of isolated flat triangles.
    addDebbieGroom(g);
    for(const s of[1,-1]){const o=new THREE.Mesh(new THREE.TorusGeometry(1.7,.22,6,14),std(0xd9a93e,.25));o.material.metalness=.85;o.position.set(s*7.9,-7,-.4);o.rotation.y=s*1.15;g.add(o);}
    const Z=6.9;
    if(!bare)for(const[c,q]of[[0x1f9a5a,[[-7.5,-15.2],[-3.4,-14.6],[-2.4,-18],[-6.8,-19]]],[0x2a62c8,[[-6.6,-16],[-4.2,-15.4],[-3.8,-17.4],[-5.8,-18]]],[0xd23a2a,[[-5.9,-16.3],[-4.6,-16],[-4.9,-17.3]]],[0xe0b02c,[[2.4,-17.6],[7.8,-16.4],[8,-18.2],[3,-19.4]]]])poly(q.map(([x,y],n)=>[x,y,Z-Math.abs(x)*.12+(c===0x1f9a5a?0:c===0x2a62c8?.15:.3)]),c);
  }
  if(painted&&P.glasses){
    for(const s of[1,-1]){const iris=new THREE.Mesh(new THREE.CircleGeometry(.52,10),std(0x3b2618,.3));iris.position.set(s*3.15,0,P.locks?faceZ(pos,s*3.15,0)+.06:8.72);iris.rotation.y=s*.12;iris.geometry.dispose();iris.material.dispose();
      const bar=(a,b,r,c)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),std(c,.35));o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(o);return o;};
      // tortoiseshell frames
      const F=[[1.1,.9],[2,1.45],[4.6,1.45],[5.5,.6],[5,-1.2],[3.4,-1.75],[1.7,-1.3]].map(([x,y])=>[s*x,y,11-Math.max(0,x-3.5)*.5]);
      if(P.glasses==='dark')poly(F,0x0c0c0f,.12,.4);F.forEach((p,k)=>bar(p,F[(k+1)%F.length],P.locks?.3:.2,P.glasses==='dark'?0x14100e:0x3a2012));
      bar(F[3],[s*7.9,.4,4],.16,0x3a2012);bar([s*7.9,.4,4],[s*8.5,.6,-1.4],.16,0x3a2012);
      if(s>0)bar([-1.1,.9,11],[1.1,.9,11],.17,0x3a2012);}
  }
  if(painted&&P.glasses!=='dark')portraitEyes(g,P.locks?pos:pos.slice(0,dylanFaceEnd),P.smile||0,{eyeX:3.3*P.width*(who==='driver'?1.07:1),eyeWidth:1.45*P.width});
  if(painted)adultFaceDetails(g,P.locks?pos:pos.slice(0,dylanFaceEnd));
  return g;
}

// ---------------------------------------------------------------- owner 2026-12-14: softer features and a real head of hair on the driver (it read as a shaved head with stubble)
// round a faceted mesh off: weld it, then split every triangle in four and ease the points towards their neighbours (Loop subdivision)
function soften(faces,V){
  const E=new Map(),key=(a,b)=>a<b?a+'_'+b:b+'_'+a,nb=V.map(()=>new Set()),edge=V.map(()=>[]);
  for(const[a,b,c]of faces)for(const[p,q,o]of[[a,b,c],[b,c,a],[c,a,b]]){const k=key(p,q);let e=E.get(k);if(!e)E.set(k,e={p,q,o:[]});e.o.push(o);nb[p].add(q);nb[q].add(p);}
  for(const e of E.values())if(e.o.length===1){edge[e.p].push(e.q);edge[e.q].push(e.p);}
  const out=V.map((v,i)=>{if(edge[i].length===2){const[a,b]=edge[i];return v.clone().multiplyScalar(.75).addScaledVector(V[a],.125).addScaledVector(V[b],.125);}
    const n=nb[i].size;if(edge[i].length||n<3)return v.clone();const beta=n===3?3/16:3/(8*n),r=v.clone().multiplyScalar(1-n*beta);for(const q of nb[i])r.addScaledVector(V[q],beta);return r;});
  for(const e of E.values()){e.id=out.length;out.push(e.o.length===2?V[e.p].clone().add(V[e.q]).multiplyScalar(.375).addScaledVector(V[e.o[0]],.125).addScaledVector(V[e.o[1]],.125):V[e.p].clone().add(V[e.q]).multiplyScalar(.5));}
  const F=[];for(const[a,b,c,h]of faces){const ab=E.get(key(a,b)).id,bc=E.get(key(b,c)).id,ca=E.get(key(c,a)).id;F.push([a,ab,ca,h],[ab,b,bc,h],[ca,bc,c,h],[ab,bc,ca,h]);}
  return[F,out];}
const CROWN=new THREE.Vector3(0,1.5,-1.8);
// where the hair starts, by the angle round the head from the face (degrees) → height (cm)
const LINE=[[0,7.5],[25,7.4],[40,6.9],[52,6.1],[60,3.8],[68,-1.2],[76,-1.5],[83,1.1],[96,1.3],[112,.4],[125,-2.4],[150,-4],[180,-4.4]];
const around=p=>Math.atan2(Math.abs(p.x),p.z-CROWN.z)*180/Math.PI;
function above(p){const a=around(p);let k=1;while(k<LINE.length-1&&LINE[k][0]<a)k++;const[a0,y0]=LINE[k-1],[a1,y1]=LINE[k];return p.y-(y0+(y1-y0)*Math.min(1,Math.max(0,(a-a0)/(a1-a0))));}
const ease=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
const silver=p=>Math.max(1-ease(5,8,p.y),0)*ease(40,60,around(p));   // grey at the temples, sides and back; darker on top
function groom(pos,col){
  const ids=new Map();let V=[],F=[];const C=new THREE.Color();
  const id=k=>{const n=pos[k].toFixed(3)+','+pos[k+1].toFixed(3)+','+pos[k+2].toFixed(3);let i=ids.get(n);if(i===undefined){ids.set(n,i=V.length);V.push(new THREE.Vector3(pos[k],pos[k+1],pos[k+2]));}return i;};
  for(let k=0;k<pos.length;k+=9){const a=id(k),b=id(k+3),c=id(k+6);if(a!==b&&b!==c&&c!==a)F.push([a,b,c,C.setRGB(col[k],col[k+1],col[k+2]).getHex()]);}
  [F,V]=soften(F,V);[F,V]=soften(F,V);
  // the scalp: coloured along a smooth hairline and given some depth
  const hairHex=P.hair,isEar=p=>Math.abs(p.x)>6.3&&p.y<1.1&&around(p)>78&&around(p)<120,mid=new THREE.Vector3(),base=new THREE.Color(who==='driver'?0x3a3029:P.hair),grey=new THREE.Color(0x6e6862);
  for(const f of F){mid.copy(V[f[0]]).add(V[f[1]]).add(V[f[2]]).divideScalar(3);if(above(mid)>0&&!isEar(mid)&&mid.y>-6)f[3]=C.copy(base).lerp(grey,silver(mid)).getHex();else if(f[3]===hairHex||f[3]===GREY)f[3]=SKIN;}
  const N=V.map(()=>new THREE.Vector3()),u=new THREE.Vector3(),v=new THREE.Vector3();
  for(const[a,b,c]of F){u.subVectors(V[b],V[a]);v.subVectors(V[c],V[a]);u.cross(v);N[a].add(u);N[b].add(u);N[c].add(u);}
  V.forEach((p,i)=>{const d=above(p);if(d<=0||isEar(p)||p.y<-6)return;N[i].normalize();if(N[i].dot(u.subVectors(p,CROWN))<0)N[i].negate();p.addScaledVector(N[i],ease(0,2.6,d)*(.25+.75*ease(4,10,p.y)+.45*ease(7,9,p.y)*(1-ease(20,60,around(p)))));});
  const op=[],oc=[];for(const[a,b,c,h]of F){C.setHex(h);for(const i of[a,b,c]){op.push(V[i].x,V[i].y,V[i].z);oc.push(C.r,C.g,C.b);}}
  // strands combed over it: how far the scalp is from the middle of the head, in every direction (binned from the points themselves, which is instant; casting rays at it took seconds)
  const NA=48,NE=20,E0=-.7,dir=new THREE.Vector3(),dirAt=(az,el)=>dir.set(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az));
  const rad=Array.from({length:NE+1},()=>new Array(NA).fill(0)),bin=(x,y,z)=>{dir.set(x,y,z).sub(CROWN);const r=dir.length(),el=Math.asin(dir.y/r),i=Math.round((el-E0)/(Math.PI/2-E0)*NE);if(i<0)return;const k=(Math.round(Math.atan2(dir.x,dir.z)/(Math.PI*2)*NA)+NA)%NA;rad[i][k]=Math.max(rad[i][k],r);};
  for(let k=0;k<op.length;k+=9){bin(op[k],op[k+1],op[k+2]);bin(op[k+3],op[k+4],op[k+5]);bin(op[k+6],op[k+7],op[k+8]);bin((op[k]+op[k+3]+op[k+6])/3,(op[k+1]+op[k+4]+op[k+7])/3,(op[k+2]+op[k+5]+op[k+8])/3);}
  for(const row of rad)for(let pass=0;pass<NA;pass++){let open=0;row.forEach((r,k)=>{if(!r){row[k]=Math.max(row[(k+1)%NA],row[(k+NA-1)%NA]);open++;}});if(!open)break;}
  for(let i=NE-1;i>=0;i--)rad[i].forEach((r,k)=>{if(!r)rad[i][k]=rad[i+1][k];});rad[NE].fill(Math.max(...rad[NE])||9);
  const onScalp=(p,lift)=>{dir.subVectors(p,CROWN).normalize();const az=(Math.atan2(dir.x,dir.z)/(Math.PI*2)+1)%1*NA,el=Math.min(NE-.001,Math.max(0,(Math.asin(dir.y)-E0)/(Math.PI/2-E0)*NE)),a=Math.floor(az),e=Math.floor(el),fa=az-a,fe=el-e,
    r=(rad[e][a%NA]*(1-fa)+rad[e][(a+1)%NA]*fa)*(1-fe)+(rad[e+1][a%NA]*(1-fa)+rad[e+1][(a+1)%NA]*fa)*fe;return p.copy(CROWN).addScaledVector(dir,r+lift);};
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const sp=[],sc=[],DARK=[0x3b2f26,0x4a3c30,0x2f261f,0x5a4d42,0x7a736c],LIGHT=[0x8d8781,0xa39d95,0x6d6863,0xb6b0a8,0x5c5650];
  const flow=new THREE.Vector3(),n=new THREE.Vector3(),side=new THREE.Vector3(),tan=new THREE.Vector3();
  for(let el=E0;el<1.55;el+=.115){const count=Math.max(1,Math.round(Math.cos(el)*48));for(let k=0;k<count;k++){
    const p=onScalp(dirAt((k+rnd())/count*Math.PI*2,el+(rnd()-.5)*.09).clone().multiplyScalar(10).add(CROWN),.02);
    if(above(p)<.05||isEar(p)||p.y<-5)continue;
    const top=ease(4.5,7.5,p.y),tint=(rnd()<silver(p)*.9+.08?LIGHT:DARK)[Math.floor(rnd()*5)],pts=[p.clone()],STEPS=5,len=(.62+.5*top)*(.8+rnd()*.45),q=p.clone();
    for(let s=1;s<=STEPS;s++){const back=ease(-4,-8,q.z);flow.set(.6*top+(rnd()-.5)*.22,(-.3*(1-top)-.9*back)+(rnd()-.5)*.16,-1+.8*back).normalize();
      n.subVectors(q,CROWN).normalize();flow.addScaledVector(n,-flow.dot(n)).normalize();q.addScaledVector(flow,len);onScalp(q,.04+Math.sin(Math.PI*s/(STEPS+1))*(.18+.5*top));if(above(q)<-.5||isEar(q))break;pts.push(q.clone());}
    if(pts.length<3)continue;
    const w0=.20+rnd()*.13,rings=pts.map((c,s)=>{const t=s/(pts.length-1),w=w0*(1-.85*t*t)*(s?1:.55),h=w*.45;tan.subVectors(pts[Math.min(s+1,pts.length-1)],pts[Math.max(s-1,0)]).normalize();n.subVectors(c,CROWN).normalize();side.crossVectors(tan,n).normalize();
      return[c.clone().addScaledVector(side,w),c.clone().addScaledVector(n,h),c.clone().addScaledVector(side,-w),c.clone().addScaledVector(n,-h*.4)];});
    C.setHex(tint).lerp(base,.46);for(let s=0;s<rings.length-1;s++)for(let j=0;j<4;j++){const a=rings[s][j],b=rings[s][(j+1)%4],c=rings[s+1][(j+1)%4],d=rings[s+1][j];for(const t of[a,b,c,a,c,d]){sp.push(t.x,t.y,t.z);sc.push(C.r,C.g,C.b);}}}}
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));hg.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));hg.computeVertexNormals();hg.attributes.normal.array.set(dylanNormals(sp,110).out);hg.attributes.normal.needsUpdate=true;
  const hair=new THREE.Mesh(hg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide}));hair.castShadow=true;
  return{pos:op,col:oc,hair};}
// how far forward the face is at a point, for seating the eyes on it
function faceZ(pos,x,y){const m=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)),new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),h=new THREE.Raycaster(new THREE.Vector3(x,y,40),new THREE.Vector3(0,0,-1)).intersectObject(m)[0];m.geometry.dispose();return h?40-h.distance:8.7;}

// a head in metres that drops onto the game's figures: its middle where the old round heads had theirs
const HEADS={};
export function head(id,shades=false){const key=shades?id+'-shades':id;const t=HEADS[key]||(HEADS[key]=build(id,shades));const g=new THREE.Group(),h=t.clone(true);
  // Enlarge the three family portraits around the base of the skull.
  // Leave the driver's eye position and the crowd at their original scale.
  const size=['dylan','debbie','rafe'].includes(id)?1.15:1;
  h.scale.setScalar(.01*size);
  h.position.set(0,.012+.085*(size-1),-.005);
  h.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.add(h);return g;}

// ---------------------------------------------------------------- bodies: loops of points joined by flat panels
export const cloth=(color,roughness=.82)=>new THREE.MeshStandardMaterial({color,roughness,flatShading:true});
function loft(rings,colour){   // colour(panel row, panel column) gives a hex
  const pos=[],col=[],C=new THREE.Color();
  const tri=(a,b,c,h)=>{C.setHex(h);for(const p of[a,b,c]){pos.push(p[0],p[1],p[2]);col.push(C.r,C.g,C.b);}};
  for(let i=0;i<rings.length-1;i++){const a=rings[i],b=rings[i+1],n=a.length;for(let k=0;k<n;k++){const l=(k+1)%n,h=colour(i,k);tri(a[k],a[l],b[l],h);tri(a[k],b[l],b[k],h);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;}
// a limb along a path of [x,y,z,half width,half depth?], closed at both ends; rows run from the first point
export function limbGeo(path,colour=()=>0xffffff,n=9){
  const P_=path.map(p=>new THREE.Vector3(p[0],p[1],p[2]));
  const rings=path.map((p,i)=>{const d=P_[Math.min(i+1,P_.length-1)].clone().sub(P_[Math.max(i-1,0)]).normalize(),ref=Math.abs(d.z)>.9?new THREE.Vector3(0,1,0):new THREE.Vector3(0,0,1),u=new THREE.Vector3().crossVectors(d,ref).normalize(),v=new THREE.Vector3().crossVectors(u,d).normalize();
    return Array.from({length:n},(_,k)=>{const t=(k+.5)/n*Math.PI*2;return P_[i].clone().addScaledVector(u,Math.cos(t)*p[3]).addScaledVector(v,-Math.sin(t)*(p[4]??p[3])).toArray();});});
  const end=i=>rings[i].map(()=>P_[i].toArray());
  return loft([end(0),...rings,end(path.length-1)],(i,k)=>colour(Math.max(0,Math.min(path.length-2,i-1)),k));}
// a trunk from cross-sections [height, half width, depth in front, depth behind], bottom to top; column 0 is just left of the front middle, the last just right of it
export function trunkGeo(T,colour=()=>0xffffff){
  const n=14,rings=T.map(([y,w,f,b])=>Array.from({length:n},(_,k)=>{const t=k/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);return[Math.sign(s)*Math.abs(s)**.8*w,y,Math.sign(c)*Math.abs(c)**.85*(c>0?f:b)];}));
  const end=(r,y)=>r.map(()=>[0,y,0]);
  return loft([end(rings[0],T[0][0]),...rings,end(rings[0],T[T.length-1][0])],(i,k)=>colour(Math.max(0,Math.min(T.length-2,i-1)),k));}
export function join(list){const out={position:[],normal:[],color:[]};for(const g of list)for(const k in out)out[k].push(...g.attributes[k].array);const g=new THREE.BufferGeometry();for(const k in out)g.setAttribute(k,new THREE.Float32BufferAttribute(out[k],3));return g;}
export const mesh=(geo,parent,roughness=.82)=>{const o=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness,flatShading:true}));o.castShadow=true;parent.add(o);return o;};
// a hand hanging from the wrist at the origin, palm towards the body (s: -1 the figure's right, 1 its left): four jointed fingers and a thumb
export function handGeoFlat(s,skin=0xc4906c,size=1){
  const q=(x,y,z,r,d)=>[s*x*size,y*size,z*size,r*size,d===undefined?undefined:d*size],col=()=>skin,list=[limbGeo([q(0,0,0,.022,.028),q(0,-.045,0,.017,.04),q(0,-.085,0,.014,.043)],col,8)];
  for(let f=0;f<4;f++){const z=-.03+f*.02,len=[.8,.97,1,.82][f];list.push(limbGeo([q(0,-.08,z,.0105),q(-.004,-.08-.038*len,z*1.04,.0092),q(-.012,-.08-.072*len,z*1.06,.007)],col,6));}
  list.push(limbGeo([q(-.004,-.025,.03,.016),q(-.01,-.06,.055,.012),q(-.014,-.092,.064,.008)],col,6));return join(list);}

// ---------------------------------------------------------------- the driver's suited body, in the same frame and pose as before: feet on y = 0, his left arm down with the helmet
const DT=[[.80,.130,.078,.088],[.86,.168,.095,.122],[.93,.164,.100,.116],[1.00,.150,.103,.094],[1.08,.147,.110,.089],[1.18,.156,.110,.100],[1.27,.172,.117,.109],[1.335,.186,.110,.108],[1.385,.176,.088,.096],[1.42,.136,.068,.078],[1.452,.070,.052,.060]];
export function driverGeo(colourAt){   // colourAt(x,y): the cloth colour at a height and side
  const paint=g=>{const p=g.attributes.position,c=g.attributes.color,C=new THREE.Color();for(let i=0;i<p.count;i+=3){C.setHex(colourAt((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3));for(let k=0;k<3;k++)c.setXYZ(i+k,C.r,C.g,C.b);}return g;};
  const list=[trunkGeo(DT)];
  for(const s of[-1,1]){list.push(limbGeo([[s*.083,.90,-.008,.085,.09],[s*.09,.74,0,.074],[s*.097,.55,.004,.055],[s*.098,.50,.006,.057],[s*.100,.45,0,.051],[s*.104,.35,-.016,.058],[s*.108,.22,-.014,.042],[s*.110,.105,-.012,.041]]));
    list.push(limbGeo([[s*.13,1.40,-.008,.040],[s*.180,1.368,-.008,.058],[s*.202,1.31,-.008,.054]]));}
  list.push(limbGeo([[.196,1.352,-.006,.052],[.215,1.25,-.014,.047],[.240,1.11,-.028,.037],[.248,1.08,-.030,.040],[.253,1.02,-.022,.044],[.264,.91,.002,.033],[.270,.84,.014,.028]]));
  return paint(join(list));}
// a length of arm one metre long for stretching between two joints (-0.5 at the first)
export function armGeo(r0,r1){return limbGeo([[0,-.5,0,r0],[0,-.18,0,(r0+r1)/2*1.08],[0,.5,0,r1]]);}

// ---------------------------------------------------------------- Rafe, in the game's outfit: dark short-sleeved shirt with a pale button strip, khaki cargo shorts, socks, dark shoes
// b: his body group; legs and arms: the groups that swing (hips at y 1.02, shoulders at 1.57)
export function dressRafe(b,legs,arms){
  const SK=0xc4906c,SH=0x1c1c20,KH=0xb8a272,KH2=0x9c8860,BELT=0x22201e,SOCK=0xd8d4c8,SHOE=0x22201e;
  mesh(trunkGeo([[.98,.155,.095,.115],[1.07,.182,.112,.118],[1.125,.175,.118,.104],[1.16,.174,.122,.100],[1.26,.180,.135,.108],[1.38,.208,.140,.124],[1.50,.245,.132,.130],[1.58,.240,.104,.118],[1.63,.180,.082,.098],[1.68,.072,.060,.068]],
    i=>i<2?KH:i===2?BELT:SH),b);
  mesh(trunkGeo([[1.17,.014,.127,0],[1.26,.014,.140,0],[1.38,.014,.145,0],[1.50,.013,.137,0],[1.60,.012,.098,0]],()=>0xc9c4b8),b);
  legs.forEach((p,n)=>{const s=n?1:-1;mesh(limbGeo([[0,.02,0,.108,.115],[s*.004,-.2,0,.098],[s*.006,-.40,0,.074],[s*.006,-.43,0,.08]],i=>i>1?KH2:KH),p);
    mesh(limbGeo([[s*.006,-.40,0,.062],[s*.006,-.47,.006,.060],[s*.008,-.53,0,.056],[s*.008,-.62,-.012,.070],[s*.008,-.76,-.006,.046],[s*.008,-.85,0,.037],[s*.008,-.95,0,.039]],i=>i>4?SOCK:SK),p);
    mesh(limbGeo([[0,-.955,-.07,.048,.045],[0,-.945,-.01,.064,.066],[0,-.958,.08,.068,.050],[0,-.975,.15,.062,.032],[0,-.985,.19,.040,.022]],()=>SHOE,8),p);});
  // arms in two jointed pieces, each pointing down from its own joint: rafeHold aims them at the sprayer
  arms.forEach((p,n)=>{const s=n?1:-1,up=new THREE.Group(),fore=new THREE.Group();p.add(up,fore);fore.position.y=-UPPER;
    mesh(limbGeo([[-s*.05,.02,0,.05],[-s*.006,.005,0,.078],[s*.006,-.1,0,.072],[0,-.2,0,.064]],()=>SH),up);
    mesh(limbGeo([[0,-.18,0,.054],[0,-.28,0,.045],[0,-UPPER-.01,0,.046]],()=>SK),up);
    mesh(limbGeo([[0,.012,0,.044],[0,-.06,0,.053],[0,-.17,0,.039],[0,-FORE,0,.029]],()=>SK),fore);});
}

// ---- owner 2026-12-14: Rafe really holds his sprayer (it floated): his right hand is closed round the pump handle and slides with it, his left cradles the barrel from underneath
const UPPER=.31,FORE=.285,HANDLE=-.32,CRADLE=-.16;
const WRIST_R=new THREE.Vector3(-.05,-.038,-.058),WRIST_L2=new THREE.Vector3(.082,-.062,-.03);   // from the middle of each grip
// a hand closed round a bar of radius r lying along x or z: fingers and thumb follow the bar between two angles, the palm runs from the wrist to the knuckles
function fist(axis,r,knuckle,tip,spread,thumb,wrist,skin=0xc4906c){
  const col=()=>skin,at=(a,deg,rr)=>{const t=deg*Math.PI/180;return axis==='x'?[a,Math.sin(t)*rr,Math.cos(t)*rr]:[Math.cos(t)*rr,Math.sin(t)*rr,a];},list=[];
  spread.forEach((a,f)=>{const len=[.86,1,.97,.8][f];list.push(limbGeo([0,.34,.68,1].map((u,k)=>[...at(a,knuckle+(tip-knuckle)*u*len,r+.012),.0128-k*.0017]),col,7));});
  list.push(limbGeo([0,.5,1].map((u,k)=>[...at(thumb[0],thumb[1]+(thumb[2]-thumb[1])*u,r+.013),.0155-k*.003]),col,7));
  const mid=(spread[0]+spread[3])/2,half=Math.abs(spread[3]-spread[0])/2+.012,w=wrist.toArray(),k=at(mid,knuckle,r+.014),m=w.map((v,n)=>(v+k[n])/2),sec=(c,a,b)=>axis==='x'?[...c,a,b]:[...c,b,a];
  list.push(limbGeo([sec(w,.031,.024),sec(m,half*.92,.022),sec(k,half,.014)],col,8));
  return join(list);}
export function gripRafe(sp,pl){
  mesh(fist('x',.022,168,-55,[-.038,-.014,.012,.037],[.047,195,310],WRIST_R),pl).position.z=HANDLE;
  mesh(fist('z',.042,335,165,[-.042,-.016,.01,.036],[.05,345,420],WRIST_L2),sp).position.z=CRADLE;}
// aim both arms: the groups stay at the shoulders, the elbows drop out to the sides, the wrists land on the hands
export function rafeHold(arms,sp,pl){
  arms.forEach((arm,n)=>{const s=n?1:-1,w=n?new THREE.Vector3(0,0,CRADLE).add(WRIST_L2):new THREE.Vector3(0,0,HANDLE).add(WRIST_R).add(pl.position);
    w.applyQuaternion(sp.quaternion).add(sp.position).sub(arm.position);arm.rotation.set(0,0,0);
    const d=Math.min(w.length(),UPPER+FORE-.002),dir=w.clone().normalize(),pole=new THREE.Vector3(s,-.75,-.25);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
    const along=(UPPER*UPPER-FORE*FORE+d*d)/(2*d),out=Math.sqrt(Math.max(0,UPPER*UPPER-along*along)),e=dir.multiplyScalar(along).addScaledVector(pole,out),[up,fore]=arm.children,down=new THREE.Vector3(0,-1,0);
    up.quaternion.setFromUnitVectors(down,e.clone().normalize());fore.position.copy(e);const f=w.clone().sub(e);fore.scale.y=f.length()/FORE;fore.quaternion.setFromUnitVectors(down,f.normalize());});}

// ---------------------------------------------------------------- Debbie: black jacket with bright patches, wide black trousers with a white stripe, black shoes
// the same rig as the bakery figure: legs from hips at y .88, a torso group at .88, arms (upper, then a forearm group at the elbow)
export function debbieBody(){
  const SK=0xc4906c,JK=0x19181b,TR=0x141416,W=0xf2f0ea,SHOE=0x1c1a1a,G=new THREE.Group();
  const legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(s*.098,.88,0);G.add(l);mesh(limbGeo([[0,.02,0,.098,.108],[s*.004,-.2,0,.086],[s*.006,-.43,.008,.072],[s*.008,-.62,0,.074],[s*.010,-.82,0,.078]],(i,k)=>k===(s>0?0:4)?W:TR),l);
    mesh(limbGeo([[s*.01,-.845,-.05,.038,.034],[s*.01,-.835,0,.050,.05],[s*.01,-.85,.08,.052,.034],[s*.01,-.862,.13,.032,.02]],()=>SHOE,8),l);return l;});
  const tor=new THREE.Group();tor.position.y=.88;G.add(tor);
  const PATCH={'2,0':0x1f9a5a,'2,1':0xd23a2a,'3,0':0x2a62c8,'3,13':0x1f9a5a,'2,13':0xe0b02c,'4,1':0xe0b02c,'3,2':0x1f9a5a,'2,12':0x2a62c8};
  mesh(trunkGeo([[-.08,.11,.07,.09],[0,.185,.112,.14],[.08,.178,.118,.12],[.17,.158,.112,.098],[.27,.165,.12,.102],[.38,.190,.148,.114],[.48,.196,.118,.112],[.56,.178,.09,.10],[.61,.105,.066,.076],[.66,.050,.044,.050]],
    (i,k)=>i<2?TR:PATCH[i+','+k]||JK),tor);
  const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.205,.53,0);tor.add(a);mesh(limbGeo([[-s*.045,.0,0,.045],[0,-.01,0,.068],[s*.026,-.12,-.006,.056],[s*.048,-.27,-.012,.046]],()=>JK),a);
    const f=new THREE.Group();f.position.set(s*.05,-.27,-.012);a.add(f);mesh(limbGeo([[0,0,0,.047],[s*.006,-.09,.036,.046],[s*.014,-.21,.076,.031],[s*.016,-.235,.086,.028]],(i)=>i<2?JK:SK),f);
    const h=mesh(handGeoFlat(s,SK,.88),f);h.position.set(s*.016,-.235,.086);h.rotation.x=-.45;a.userData.f=f;return a;});
  const hd=head('debbie');hd.position.set(0,.778,.014);tor.add(hd);
  return{G,legs,tor,arms,head:hd};}
