// Sculpted heads for the people of the drive (Debbie, Rafe, Dylan, the driver, the gendarme and the press), in centimetres: eyes at y = 0, the face towards +z.
// 2026-12-26: they replace the faceted heads. Kept from those: each person's colouring, hair, glasses and proportions.
import * as T from 'three';
import {flesh,ball,limb,mirror,horn,skinMat,field,weld,noise3,fbm} from './flesh.js';
const hex=h=>{const c=new T.Color(h);return[c.r,c.g,c.b];},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ss=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},lerp=(a,b,t)=>a+(b-a)*t;

export const WHO={
 driver:{skin:0xc99a78,lip:0xb27a66,hair:[0x33271e,0x43342a,0x281e17],grey:[0x8d8781,0xa39d95,0x6d6863],temple:.75,brow:0x3f3128,iris:0x4a3524,glasses:'clear',jaw:1,wide:1,nose:1,neck:1,line:0},
 gendarme:{skin:0xc4906c,lip:0xa06a5a,hair:[0x302720,0x241c16,0x3b3028],brow:0x2e241c,iris:0x3a2818,jaw:1.1,wide:1.02,nose:1.1,neck:1.08,line:0},
 photographer:{skin:0xcfa080,lip:0xad7460,hair:[0x6d4c32,0x5a3e28,0x7d5a3c],brow:0x54381f,iris:0x4a5a4a,glasses:'clear',jaw:.92,wide:.96,nose:.9,neck:.95,line:0},
 rafe:{skin:0xc48e6a,lip:0xa4665a,hair:[0x4e3c2e,0x5c4d40,0x43342a],grey:[0x736960,0x938a80,0xa8a096],salt:.42,brow:0x3f3026,iris:0x3b2618,jaw:1.08,wide:1.04,nose:1.06,neck:1.16,line:-1.3,beard:1,smile:1},
 dylan:{skin:0xe0b090,lip:0xc48474,hair:[0xd9b768,0xe6c884,0xc49c4c],brow:0xb08a48,iris:0x4a6f8a,jaw:.84,wide:.95,nose:.62,neck:.8,line:.5,child:1,smile:1,mop:1},
 debbie:{skin:0xcf9c7a,lip:0xb0403f,hair:[0x5c2814,0x74381d,0x46200f],brow:0x6a3a24,iris:0x3b2618,glasses:'dark',jaw:.9,wide:.97,nose:.78,neck:.84,line:0,long:1,smile:1,soft:1}};

function shapes(P){
 const c=P.child?1:0,f=P.soft?1:0,n=P.nose,j=P.jaw,sm=P.smile?1:0,lo=c?.86:1,sk={col:P.skin},L={col:P.lip,k:.45,ck:.24};
 const y=v=>v<0?v*lo:v;
 return[
  ball([0,3.7+c*.3,-1.3],[7.45,8.0+c*.2,9.0]),ball([0,4.3,3.0],[6.3,5.1,5.5]),ball([0,y(-2.6),2.0],[6.2,6.8*lo,6.2],{k:2}),
  ...mirror(ball([4.35-c*.1,y(-2.7)-c*.6,4.9],[2.15+c*.5,1.75+c*.9,2.1+c*.1],{k:2.2})),
  ...mirror(limb([5.5*j,y(-5.4),.2],[2.0*j,y(-9.9),6.1],1.6*j,1.6*j,{k:2.2})),
  ball([0,y(-10.1),6.7-c*.5],[(2.25-.5*c-.35*f)*j,1.7-.3*c,1.75-.3*c-.2*f],{k:1.6}),ball([0,y(-6.6),6.3],[3.3,2.7*lo,2.3],{k:1.6}),
  ...(sm?mirror(ball([4.0,y(-4.4),6.2],[1.55,1.4,1.3],{k:1.4})):[]),
  ...mirror(limb([1.4,1.95,7.75],[5.2,1.75,5.7],f||c?.7:1.0,f||c?.6:.8,{k:1.4})),
  ...mirror(ball([3.15,-.1,9.5],[1.95,1.25,1.75],{cut:true,k:1.5})),
  ...mirror(ball([3.5,y(-6.3),3.6],[2.5*j,3.3,3.0],{k:1.8})),
  // nose
  limb([0,1.3,7.9],[0,y(-3.3),9.0+1.15*n],.78,.92*Math.min(1,n+.12),{k:1.1}),ball([0,y(-3.65),9.15+1.2*n],[1.12*(.7+.3*n),.98,1.0],{k:.7}),...mirror(ball([1.2*(.72+.28*n),y(-4.1),9.0+.1*n],[.72,.72,.95],{k:.6})),
  ...mirror(ball([.62,y(-4.85),9.5+.5*n],[.36,.34,.5],{cut:true,k:.3,col:0x4a2018})),
  ball([0,y(-5.5),9.35],[.28,.7,.4],{cut:true,k:.5}),
  // lids
  ...mirror(limb([1.75,.45,7.35],[4.55,.35,6.5],.5,.44,{k:.5}),ball([3.15,.8,7.24],[1.64,.68,1.24],{k:.5}),ball([3.15,-1.12,7.05],[1.5,.36,1.0],{k:.5})),
  // mouth
  ...mirror(limb([.35,y(-6.12),8.75],[2.35,y(-6.62)+sm*.42,7.55],.5+.08*f,.2,L),limb([0,y(-7.35)-sm*.15,8.55],[1.95,y(-7.0)+sm*.35,7.7],.62+.08*f,.24,L)),
  ...(sm?[ball([0,y(-6.72),8.95],[2.05,.27,1.25],{cut:true,k:.16,col:0xeae2d4,ck:.055}),...mirror(limb([1.7,y(-6.62)+.12,8.4],[2.75,y(-6.35)+.35,7.6],.09,.06,{cut:true,k:.12,col:0x6a3026,ck:.1}))]:mirror(limb([0,y(-6.72),9.3],[2.5,y(-6.7),7.7],.1,.07,{cut:true,k:.14,col:0x6a3026,ck:.12}))),
  ball([0,y(-8.65),8.55],[1.7,.5,.6],{cut:true,k:.7}),
  // ears
  ...mirror(ball([7.55,-1.9,-1.0],[.62,3.0*lo,1.75],{rot:[-.18,-.38,0],k:.7}),ball([8.15,-1.7,-.55],[.42,1.95*lo,.95],{cut:true,rot:[-.18,-.38,0],k:.45,col:P.skin}),ball([7.75,-3.9*lo,-.55],[.5,.72,.7],{k:.5})),
  limb([0,-5,-1.9],[0,-14,-2.3],5.0*P.neck,5.1*P.neck,{flat:[1,1,1.02],k:2}),
  ...(P.beard?[ball([0,-10.2,6.6],[3.4,2.6,2.6],{k:1.2}),...mirror(limb([6.2,-4.6,1.4],[2.8,-9.8,6.2],1.35,1.75,{k:1.4}),limb([.7,-5.55,9.0],[2.9,-6.9,7.7],.5,.55,{k:.6}))]:[])];}
// the hairline: angle round the head from the face (degrees) → height
const LINE=[[0,8.1],[22,8.0],[38,7.4],[50,6.4],[58,3.9],[66,-.8],[74,-1.6],[82,1.0],[98,1.6],[112,.4],[126,-2.6],[150,-4.6],[180,-5.2]];
const around=(x,z)=>Math.atan2(Math.abs(x),z+1.8)*180/Math.PI;
function above(P,x,y,z){const a=around(x,z);let k=1;while(k<LINE.length-1&&LINE[k][0]<a)k++;const[a0,y0]=LINE[k-1],[a1,y1]=LINE[k];let l=lerp(y0,y1,Math.min(1,Math.max(0,(a-a0)/(a1-a0))));l-=P.line*ss(60-a,0,25)*1.0;if(P.line<0)l+=1.2*Math.exp(-(((a-34)/14)**2));return y-l;}

const CACHE={},MATS={};
const mats=()=>MATS.skin?MATS:Object.assign(MATS,{skin:skinMat({kind:'skin',size:9,bump:.13,tone:.07,rough:.56}),hair:Object.assign(new T.MeshPhysicalMaterial({vertexColors:true,roughness:.46,sheen:.6,sheenRoughness:.4,sheenColor:new T.Color(0x8a6a4a),side:T.DoubleSide})),eye:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.06,clearcoat:1,clearcoatRoughness:.04}),
 tort:new T.MeshPhysicalMaterial({color:0x3a2012,roughness:.22,clearcoat:.8}),black:new T.MeshPhysicalMaterial({color:0x17110e,roughness:.2,clearcoat:.8}),dark:new T.MeshPhysicalMaterial({side:T.DoubleSide,color:0x0b0c0f,roughness:.05,clearcoat:1,metalness:.2}),clear:new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.1,roughness:.02,clearcoat:1,depthWrite:false}),gold:new T.MeshStandardMaterial({color:0xd9a93e,metalness:.9,roughness:.22})});
function lock(pts,r,col,seg=6,sides=5){return horn(pts.map((p,i)=>[...p,r*(i===0?.5:i===pts.length-1?.05:1)]),()=>col,{seg,sides});}

// the street crowd: ten light builds, men and women, of different skin and hair
export const CROWD=[];{const SK=[0xf0c8a8,0xd9a37c,0xb97f56,0x8a5636,0x5f3a26],HR=[[0x1c1612,0x2a211b,0x120e0b],[0x3a281a,0x4a3422,0x2c1e13],[0x5a3c22,0x6c4a2c,0x46301a],[0x9a7040,0xb08850,0x7c5830],[0x8a8680,0xa6a29a,0x6e6a64]],LP=[0xb87868,0xa86a58,0x94523e,0x743c2c,0x5a2c22];
 for(let i=0;i<12;i++){const f=i&1,k=(i>>1)*2%5,id='crowd'+i,dark=k>2;WHO[id]={skin:SK[k],lip:LP[k],hair:HR[dark?0:(i*3+1)%5],brow:dark?0x15100c:0x33251a,iris:dark?0x1c0f08:[0x4a3524,0x4a5a4a,0x4a6f8a][i%3],jaw:f?.88:1+.03*(i%3),wide:1,nose:[1,.86,1.08,.95][i%4],neck:f?.84:1,line:!f&&i%5===0?-1.1:0,soft:f,long:f&&i%4!==3?1:0,smile:i%3===0?1:0,beard:!f&&i%4===2&&!dark?1:0,lite:1};CROWD.push(id);}}

function build(id){const P=WHO[id],S=shapes(P),D=field(S,1.2),skin=hex(P.skin),blush=mix(skin,[.72,.24,.18],.5),hairC=hex(P.hair[0]),greyC=P.grey?hex(P.grey[1]):hairC,bC=hex(0x4a3a2e),bG=hex(0xaaa39a),lo=P.child?.86:1;
 const silver=(x,y,z)=>P.salt?P.salt:P.temple?P.temple*ss(around(x,z),42,62)*(1-ss(y,5,8.5)):0;
 const paint=([x,y,z],n)=>{let c=skin;const f=fbm(x*.6+5,y*.6,z*.6,3);
  c=mix(c,blush,.34*Math.exp(-(((Math.abs(x)-4.4)/2.1)**2+((y+3.1)/1.9)**2))*ss(z,2,5)+.32*Math.exp(-((x/1.4)**2+((y+3.7*lo)/1.1)**2))*ss(z,8,9.4)+.3*ss(Math.abs(x),7,8.2)*ss(z,-4,0)*(y<2?1:0));
  c=mix(c,mix(skin,[.35,.2,.2],.6),.3*Math.exp(-(((Math.abs(x)-3.1)/1.8)**2+((y+1.5)/.8)**2))*ss(z,5,7));   // the hollow under the eye
  if(!P.child&&!P.soft&&!P.beard)c=mix(c,[.42,.36,.33],.2*ss(-y,4.6,7)*ss(z,-1,3)*(1-ss(-y,11.5,13)));   // a shaven jaw
  const ab=above(P,x,y,z);if(ab>-.3&&Math.abs(x)<7.35+(y>1.2?9:0)&&y>-7)c=mix(c,mix(hairC,greyC,silver(x,y,z)),ss(ab+noise3(x*4,y*4,z*4)*.6,-.1,.75));
  if(P.beard){const a=around(x,z),top=lerp(-5.35,-1.4,ss(a,18,72)),side=ss(top-y,-.2,.8)*(1-ss(-y,12.2,13.2))*(1-ss(a,82,92)),mouth=Math.exp(-((x/2.6)**4+((y+6.85)/1.15)**4)),b=side*(1-mouth*.96);if(b>0){const g=.2+.75*Math.exp(-((x/3)**2))*ss(-y,7.6,9.5)+.35*noise3(x*5,y*5,z*5);c=mix(c,mix(bC,bG,Math.min(1,g)),b*.9);}}
  return c.map(v=>v*(.95+.1*f));};
 const g=new T.Group(),m=mats(),put=(geo,mt)=>{const o=new T.Mesh(geo,mt);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
 put(flesh(S,{h:P.lite?.95:.45,k:1.2,paint}),m.skin);
 // eyes: a wet ball with an iris, a dark rim and a pupil
 const ek='e'+P.iris+(P.lite?'l':''),eb=CACHE[ek]||(CACHE[ek]=(()=>{const q=new T.SphereGeometry(1.34,P.lite?16:36,P.lite?14:26),p=q.attributes.position,c=[],I=hex(P.iris),W=[.86,.83,.79];for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getY(i)),z=p.getZ(i),a=Math.atan2(p.getY(i),p.getX(i));let k=W;if(z>0){k=mix(I.map(v=>v*(.8+.7*noise3(a*6,1,1))),mix(W,[.8,.5,.45],.12*ss(r,.8,1.3)),ss(r,.6,.68));k=mix([.01,.01,.01],k,ss(r,.24,.3));if(r>.52&&r<.68)k=k.map(v=>v*.55);}c.push(...k);}q.setAttribute('color',new T.Float32BufferAttribute(c,3));return q;})());
 for(const s of[-1,1]){const e=put(eb,m.eye);e.position.set(s*3.12,-.03,6.62+(P.child?.12:0));e.rotation.y=s*.06;if(P.child)e.scale.setScalar(1.12);
  if(P.glasses!=='dark'&&!P.lite){const L=[];for(let i=0;i<9;i++){const u=i/8*2-1,x=3.12+u*1.38,y=.46-.42*u*u+(u>.6?-.02:0);L.push(lock([[s*x,y,8.0-Math.abs(u)*.5],[s*(x+u*.2),y+.16,8.45-Math.abs(u)*.5],[s*(x+u*.34),y+.42,8.62-Math.abs(u)*.5]],.055+(P.soft?.02:0),0x1a120e,3,4));}put(weld(L),m.hair);}}
 // where the skin is, looking out from the middle of the head
 const C0=[0,1.5,-1.8],out=(dx,dy,dz,lift)=>{const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;let r=14;for(let i=0;i<22;i++){const d=D(C0[0]+dx*r,C0[1]+dy*r,C0[2]+dz*r);r-=d*.9;if(Math.abs(d)<.02)break;}r+=lift;return[C0[0]+dx*r,C0[1]+dy*r,C0[2]+dz*r];},reseat=(p,lift)=>out(p[0]-C0[0],p[1]-C0[1],p[2]-C0[2],lift);
 let sd=id.length*971+17;const R=(a=0,b=1)=>a+(sd=sd*16807%2147483647)/2147483647*(b-a),pick=a=>a[R(0,a.length)|0],H=[];
 // eyebrows
 for(const s of[-1,1])for(let i=0;i<(P.lite?14:44);i++){const u=P.lite?i/13:(i>>1)/21,x=1.3+u*4.1,y=1.8+R(-.28,.3)*(1-u*.65)+.75*Math.sin(u*2.4)-.35*u,p=out(s*x-C0[0],y+(P.soft?.35:0)-C0[1],8.4-u*2.5-C0[2],.02),d=[s*(.5+.35*u),.3-.45*u,-.12],l=.75-.25*u;H.push(lock([p,[p[0]+d[0]*l*.5,p[1]+d[1]*l*.5,p[2]+d[2]*l+.12],[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l*1.4]],(P.lite?1.7:1)*(P.child||P.soft?.095:.15)*(1-.4*u)*R(.8,1.2),P.brow,3,4));}
 if(P.long){   // long waves from a side parting, over the ears and shoulders, with a soft sweep across the forehead
  const cols=()=>pick(P.hair),part=1.6;
  for(let layer=0;layer<3;layer++){const N=(P.lite?[24,20,0]:[84,80,60])[layer];for(let i=0;i<N;i++){const u=(i+R(0,.8))/N,a0=(56+u*248)*Math.PI/180+(layer-1)*.03,sx=Math.sin(a0),cz=Math.cos(a0),ph=R(0,6.3),wv=.55+.35*R(),drop=[-16.5,-14.5,-11][layer]+R(-2,2)-(cz<-.3?2:0);
    const st=out(part*.8+sx*1.6,8.2,-1.4+cz*2.6,.15+layer*.18),pts=[st];const m1=out(sx*6.5,5.8,cz*7,.8+layer*.45),m2=out(sx*8.6,.8,cz*8.6,1.0+layer*.5);pts.push(m1,m2);for(let k=1;k<=5;k++){const t=k/5,y=lerp(.8,drop,t),rr=8.9+layer*.45+wv*Math.sin(t*7.5+ph)+1.1*Math.sin(t*3.1)-1.9*t*t*(cz>0?1:.4),zz=cz*rr*.92-1.6-(cz>0?t*1.2:0);pts.push([sx*rr,y,zz]);}
    H.push(lock(pts,(P.lite?1.15:.4)-.05*layer+R(0,.14),cols(),P.lite?9:15,P.lite?4:5));}}
  for(let i=0;i<(P.lite?9:30);i++){const u=i/(P.lite?8:29),p0=out(part-.4,9.2,2.6+R(-.4,.4),.3),x=lerp(1.2,-7.3,u),pts=[p0,out(lerp(part,-4.8,u*.9),7.9-u*.8,7.4-u*3.2,.55+.2*R()),out(x*1.02,5.0-u*2.4,8.4-u*4.6,.55),out(-7.6-.2*u,lerp(3.0,-1.2,u),4.6-u*3.4,.8),[-8.9,-4.5-u*2,1.6-u*2]];H.push(lock(pts,(P.lite?.85:.33)+R(0,.1),cols(),P.lite?7:14,P.lite?4:5));}
  for(let i=0;i<(P.lite?7:24);i++){const u=i/(P.lite?6:23),pts=[out(part+.2,9.2,2.6,.3),out(4.0+u*1.8,7.4-u,6.6-u*2.2,.5),out(7.0,3.6-u*1.6,4.2-u*2,.65),[8.7,-1.8,2.2-u*2.6],[9.0,-6.5-u*2,1.5-u*2]];H.push(lock(pts,(P.lite?.85:.33)+R(0,.1),cols(),P.lite?7:14,P.lite?4:5));}
  put(flesh([ball([0,3.9,-1.9],[8.1,8.4,9.2],{k:1}),ball([0,-3.5,-5.6],[7.4,9,4.6],{k:2}),ball([0,2.2,9.5],[7.7,6.0,6.2],{cut:true,k:1}),ball([0,-7,7],[7.8,10,9.6],{cut:true,k:1})].map(q=>({...q,col:P.hair[2]})),{h:P.lite?1.3:.75,k:1}),m.hair);
  if(!P.lite)for(const s of[1,-1]){const o=put(new T.TorusGeometry(1.7,.19,10,30),m.gold);o.position.set(s*8.35,-7.0,1.0);o.rotation.y=s*1.15;}
 }else{   // short hair: some three hundred locks, combed back and to the side, following the skull
  for(let el=-.72;el<1.52;el+=P.lite?.24:P.mop?.092:.082){const n=Math.max(1,Math.round(Math.cos(el)*(P.lite?22:P.mop?66:74)));for(let k=0;k<n;k++){const a=(k+R())/n*Math.PI*2,e=el+R(-.05,.05);let p=out(Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a),.03);const ab=above(P,...p);if(ab<.12||(Math.abs(p[0])>6.7&&p[1]<1.6&&around(p[0],p[2])>74&&around(p[0],p[2])<108))continue;
    const top=ss(p[1],4.2,8),col=R()<silver(...p)*.95?pick(P.grey):pick(P.hair),pts=[p],len=(P.mop?1.25+.55*top:.62+.62*top)*R(.8,1.2);let q=p;
    for(let s=1;s<=4;s++){const back=ss(-q[2],3,8);let d=P.mop?[R(-.35,.35)+Math.sign(q[0]||1)*.45*(1-top)+.35*top,-.75*(1-top)-.15,q[2]>1?.75*(1-back):-.5-.4*back]:[.45*top+R(-.2,.2),(-.35*(1-top)-.9*back)+R(-.12,.12),-1+.75*back];q=reseat([q[0]+d[0]*len,q[1]+d[1]*len,q[2]+d[2]*len],.1+Math.sin(Math.PI*s/5)*((P.mop?.5:.3)+(P.mop?.55:.62)*top)*(P.line<0?.75:1));if(!P.mop&&above(P,...q)<-.6)break;pts.push(q);}
    if(pts.length>2)H.push(lock(pts,P.lite?.62:(P.mop?.27:.2)+R(0,.07),col,P.lite?3:5,P.lite?4:4));}}
 }
 if(P.beard)for(let i=0;i<(P.lite?120:900);i++){const a=R(-86,86)*Math.PI/180,p=out(Math.sin(a),R(-1.55,-.12),Math.cos(a),0),an=around(p[0],p[2]),top=lerp(-5.5,-1.2,ss(an,18,72));if(p[1]>top||p[1]<-13||(Math.abs(p[0])<2.75&&p[1]>-7.95&&p[1]<-5.75))continue;const front=Math.exp(-((p[0]/3.2)**2))*ss(-p[1],7.4,9.4),l=R(.55,.95)+front*.5,q=reseat([p[0]*1.02,p[1]-l*.6,p[2]+.1],.22),e=[q[0]*1.01,q[1]-l*.7,q[2]+.12*l];H.push(lock([p,q,e],P.lite?.24:.105,R()<.18+.7*front?pick([0xa8a29a,0xc4beb4,0x8c857c]):pick([0x4a3a2e,0x5a4838,0x3c2f26]),3,4));}
 if(H.length)put(weld(H),m.hair);
 if(P.glasses){const dark=P.glasses==='dark',fm=dark?m.black:m.tort,zf=dark?9.9:9.7;for(const s of[1,-1]){
   const O=[[1.15,.9],[2.1,1.62],[3.6,1.75],[5.1,1.5],[5.75,.55],[5.4,-1.0],[4.1,-1.95],[2.6,-1.9],[1.45,-1.0]].map(([x,y])=>new T.Vector3(s*x*(dark?1.06:1),y*(dark?1.12:1),zf-Math.max(0,x-3)*.42)),cv=new T.CatmullRomCurve3(O,true),pts=cv.getPoints(48);
   put(new T.TubeGeometry(cv,56,dark?.3:.23,8,true),fm);const lens=new T.BufferGeometry(),q=[],cx=s*3.5,cy=-.1,cz=zf+.18;for(let i=0;i<48;i++){const a=pts[i],b=pts[i+1];const t=[[cx,cy,cz],a.toArray(),b.toArray()];if(s<0)t.reverse();q.push(...t.flat());}lens.setAttribute('position',new T.Float32BufferAttribute(q,3));lens.computeVertexNormals();const lo_=put(lens,dark?m.dark:m.clear);if(!dark){lo_.castShadow=false;}
   put(new T.TubeGeometry(new T.CatmullRomCurve3([[s*5.8,.75,zf-1.1],[s*7.6,.7,5.4],[s*8.2,.5,.6],[s*8.15,-.5,-2.2]].map(p=>new T.Vector3(...p))),20,.2,7),fm);}
  put(new T.TubeGeometry(new T.CatmullRomCurve3([[-1.25,.75,zf-.02],[0,1.15,zf+.3],[1.25,.75,zf-.02]].map(p=>new T.Vector3(...p))),10,.2,7),fm);}
 return g;}
export function portrait(id,shades){const k=id+(shades?'-shades':'');if(!CACHE[k]){if(shades){const o=WHO[id];WHO[k]={...o,glasses:'dark'};}CACHE[k]=build(shades?k:id);}return CACHE[k].clone(true);}
