// The big animals of the drive, sculpted with flesh.js. Each maker returns the same handles the game already animates (legs, head, segments).
import * as T from 'three';
import {flesh,ball,limb,mirror,horn,skinMat,noise3,fbm} from './flesh.js';

const hex=h=>{const c=new T.Color(h);return[c.r,c.g,c.b];},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ss=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const cast=o=>{o.castShadow=true;return o;},add=(p,g,m,x=0,y=0,z=0)=>{const o=cast(new T.Mesh(g,m));o.position.set(x,y,z);p.add(o);return o;};
const one=(m,k,f)=>m.has(k)?m.get(k):(m.set(k,f()),m.get(k));
let eyeM=null,sph=null;
const eyes=(p,x,y,z,r,iris=0x2a1408)=>{eyeM??=new Map();sph??=new T.SphereGeometry(1,20,14);const m=one(eyeM,iris,()=>new T.MeshPhysicalMaterial({color:iris,roughness:.08,clearcoat:1,clearcoatRoughness:.05}));for(const s of[-1,1]){const o=add(p,sph,m,s*x,y,z);o.scale.setScalar(r);}};

// ---- cattle. breed: longhorn, ox (humped draught ox), holstein, normande, buffalo. Shoulder about 1.55 m, nose at +z, feet on y=0.
const BREED={
 longhorn:{base:0x9a4f26,patch:0xeadfca,cut:.53,size:1.7,horn:'long',hump:.0,dew:1.1,muz:0x5a3a30,speck:1},
 ox:{base:0xcdb58c,patch:0xe6d8ba,cut:.7,size:1.4,horn:'lyre',hump:1,dew:1.35,muz:0x3c2c26,dusk:1},
 oxred:{base:0x8a4526,patch:0xb57747,cut:.75,size:1.2,horn:'lyre',hump:1,dew:1.35,muz:0x3c2c26,dusk:1},
 holstein:{base:0xf0ece2,patch:0x1c1a19,cut:.5,size:1.35,horn:null,hump:0,dew:.55,muz:0xc49184,udder:1},
 normande:{base:0xeadfcb,patch:0x5c3822,cut:.5,size:2.4,horn:'short',hump:0,dew:.6,muz:0xb98a7a,udder:1,speck:1},
 rouge:{base:0x7e3318,patch:0xeadfcf,cut:.68,size:1.5,horn:'short',hump:0,dew:.7,muz:0xb98a7a,udder:1},
 charolais:{base:0xe2d6ba,patch:0xefe6d2,cut:.6,size:1.1,horn:'short',hump:0,dew:.7,muz:0xc9a08e},
 buffalo:{base:0x2c2724,patch:0x3d3530,cut:.6,size:1.2,horn:'sweep',hump:.25,dew:.6,muz:0x191614}};
const CG=new Map(),CM=new Map();
function cattleParts(breed,graze=0){return one(CG,breed+(graze?'~':''),()=>{
 const B=BREED[breed],A=hex(B.base),Pc=hex(B.patch),se=breed.length*3.7,belly=mix(A,[1,.95,.85],.35);
 const paint=(oy,oz)=>([x,y,z],n)=>{y+=oy;z+=oz;const f=fbm(x*B.size+se,y*B.size*1.1,z*B.size+se*.3,3),e=ss(f,B.cut-.012,B.cut+.012);let q=mix(A,Pc,e);
  if(B.speck){const s=noise3(x*26,y*26,z*26);q=mix(q,e>.5?A:Pc,s>.74?.65*ss(f,B.cut-.16,B.cut+.02)*(1-ss(f,B.cut+.03,B.cut+.17)):0);}
  if(B.dusk)q=mix(q,hex(0x4a3524),.6*ss(z,.25,.95)*ss(y,1.05,1.5)*(1-ss(y,1.9,2.2))+.3*(1-ss(y,.35,.75)));
  const k=(.86+.22*fbm(x*7,y*7,z*7,2))*(1-.22*ss(-n[1],.2,.95));q=q.map(v=>v*k);return mix(q,belly.map(v=>v*k),.35*ss(-n[1],.35,.9));};
 const all=[
  ball([0,1.16,.55],[.33,.43,.42]),ball([0,1.17,.05],[.385,.43,.6]),ball([0,1.03,-.12],[.34,.31,.5]),ball([0,1.24,-.62],[.33,.35,.4]),
  limb([0,1.53,.55],[0,1.5,-.8],.085,.085),ball([0,1.55,.45],[.13,.13,.3]),
  ...(B.hump?[ball([0,1.6+.09*B.hump,.5],[.16,.1+.17*B.hump,.24],{rot:[.25,0,0]})]:[]),
  ...mirror(ball([.22,1.48,-.52],[.085,.07,.12]),ball([.11,1.42,-.98],[.075,.075,.08]),ball([.24,1.18,.62],[.13,.36,.22],{rot:[.18,0,0]}),ball([.24,1.02,-.7],[.15,.36,.27],{rot:[-.12,0,0]}),ball([.3,1.1,.12],[.1,.3,.42])),
  ball([0,.98,.86],[.17,.2,.2]),limb([0,1.34,.78],[0,1.52,1.26],.255,.165,{flat:[.8,1.05,1],nk:1}),limb([0,1.62,.62],[0,1.66,1.2],.1,.09,{nk:1}),
  limb([0,1.14,1.12],[0,.9,.8],.05,.06,{flat:[.7,1.9*B.dew,1.2],k:.1,nk:1}),
  ...(B.udder?[ball([0,.76,-.46],[.17,.15,.2],{col:0xd8a596,k:.05}),...mirror(limb([.07,.68,-.38],[.075,.58,-.38],.02,.016,{col:0xd29a8c,k:.02}),limb([.07,.68,-.54],[.075,.58,-.54],.02,.016,{col:0xd29a8c,k:.02}))]:[ball([0,.86,-.1],[.06,.07,.16],{k:.1})]),
 ],body=flesh(graze?[...all.filter(p=>!p.nk),ball([0,1.32,.82],[.2,.27,.2])]:all,{h:.043,k:.13,paint:paint(0,0)}),neck=graze?flesh([...all.filter(p=>p.nk),ball([0,1.34,.76],[.2,.27,.2])],{h:.034,k:.11,paint:paint(0,0)}).translate(0,-1.36,-.8):null;
 // the tail: a rope and a brush of long hair
 const tail=flesh([limb([0,1.46,-1.0],[0,1.3,-1.14],.05,.036),limb([0,1.3,-1.14],[.01,.78,-1.15],.034,.024),limb([.01,.78,-1.15],[.02,.42,-1.13],.05,.055,{col:breed==='holstein'?0xe8e2d4:0x2a1c12}),ball([.02,.36,-1.13],[.045,.13,.045],{col:breed==='holstein'?0xe8e2d4:0x2a1c12})],{h:.018,k:.04,paint:paint(0,0),relief:.012,reliefScale:22});
 const dk=0x241a14,mz=B.muz,face=breed==='holstein'||breed==='normande'?0xf0ebe0:undefined;
 const head=flesh([
  ball([0,.05,.06],[.145,.16,.18]),ball([0,.115,.17],[.115,.085,.14]),limb([0,.03,.2],[0,-.06,.56],.135,.092,{flat:[.92,1,1]}),limb([0,.09,.22],[0,.005,.5],.06,.05,...(face?[{col:face,ck:.03}]:[])),
  limb([0,-.1,.08],[0,-.155,.5],.09,.062),...mirror(ball([.085,-.04,.12],[.055,.115,.12]),ball([.115,.1,.225],[.036,.034,.06],{k:.04}),ball([.05,-.075,.6],[.055,.05,.05],{col:mz,k:.05})),
  ball([0,-.085,.6],[.095,.07,.055],{col:mz,k:.05}),ball([0,-.155,.55],[.07,.035,.055],{col:mz,k:.04}),
  ...mirror(ball([.052,-.07,.652],[.02,.026,.02],{cut:true,col:0x0a0606,k:.012}),limb([.02,-.128,.655],[.082,-.112,.5],.006,.006,{cut:true,col:0x1a0e0a,k:.01}),ball([.143,.098,.232],[.022,.02,.03],{cut:true,col:dk,k:.012})),
  ...mirror(limb([.13,.1,.0],[.24,.1,-.04],.03,.05,{flat:[1,.62,1],k:.04}),limb([.24,.1,-.04],[.37,.05,-.05],.056,.018,{flat:[1,.5,1],k:.03}),limb([.2,.1,.02],[.32,.07,-.01],.022,.012,{cut:true,k:.02,col:0xb88a78})),
  ball([0,.2,.03],[.1,.06,.09]),...(B.horn==='long'||B.horn==='lyre'?mirror(ball([.09,.19,.02],[.06,.05,.055])):[]),
 ],{h:.0205,k:.06,paint:paint(1.45,1.15)});
 const HC=u=>u<.8?0xddd0ae:0x4a3826,H={long:[[.1,.19,.02,.062],[.36,.17,.04,.058],[.68,.17,.1,.05],[1.0,.3,.18,.036],[1.2,.54,.14,.018],[1.27,.72,.07,.004]],lyre:[[.09,.19,.01,.06],[.24,.26,-.02,.055],[.36,.42,.02,.044],[.38,.62,.1,.028],[.32,.8,.2,.005]],
  short:[[.09,.19,.01,.034],[.2,.23,.03,.03],[.28,.29,.09,.02],[.29,.36,.14,.004]],sweep:[[.1,.17,0,.07],[.32,.13,-.08,.064],[.54,.14,-.24,.05],[.62,.28,-.4,.03],[.54,.42,-.5,.005]]}[B.horn];
 const horns=H?[1,-1].map(s=>horn(s>0?H:H.map(([x,y,z,r])=>[-x,y,z,r]),B.horn==='sweep'?()=>0x37302a:HC,{seg:34,sides:14,ridges:B.horn==='sweep'?.12:.03})):[];
 const hoof=0x1f1814,sock=breed==='holstein'||breed==='normande'?0xf0ebe0:undefined,hv=mirror(limb([.036,-1.0,.012],[.038,-1.065,.05],.05,.056,{col:hoof,k:.012,ck:.01}));
 const fore=flesh([limb([0,.12,.0],[0,-.2,.0],.13,.115),limb([0,-.2,0],[0,-.46,.012],.1,.066),ball([0,-.5,.02],[.07,.08,.072]),limb([0,-.55,.01],[0,-.88,0],.05,.044,{col:sock}),ball([0,-.91,-.002],[.056,.055,.062],{col:sock}),limb([0,-.92,0],[0,-1.0,.03],.05,.052,{col:sock}),...hv],{h:.024,k:.05,paint:paint(1.1,.7)});
 const hind=flesh([limb([0,.12,.02],[0,-.18,.06],.17,.14),limb([0,-.18,.06],[0,-.47,-.1],.115,.062),ball([0,-.5,-.13],[.058,.09,.07]),limb([0,-.52,-.12],[0,-.88,-.05],.052,.046,{col:sock}),ball([0,-.91,-.045],[.056,.055,.062],{col:sock}),limb([0,-.92,-.04],[0,-1.0,.02],.05,.052,{col:sock}),...hv],{h:.024,k:.05,paint:paint(1.1,-.7)});
 return{body,neck,tail,head,horns,fore,hind};});}
export function cattle(breed='longhorn'){
 const P=cattleParts(breed),hide=one(CM,'hide',()=>skinMat({kind:'hide',size:105,bump:.7,tone:.36,rough:.82})),hm=one(CM,'horn',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.38,clearcoat:.35,clearcoatRoughness:.4}));
 const g=new T.Group();add(g,P.body,hide);g.tail=add(g,P.tail,hide);
 const hd=new T.Group();hd.position.set(0,1.56,1.24);hd.rotation.x=.35;g.add(hd);add(hd,P.head,hide);for(const h of P.horns)add(hd,h,hm);eyes(hd,.128,.1,.225,.0245);
 g.legs=[];for(const[x,z]of[[-.2,.66],[.2,.66],[-.22,-.72],[.22,-.72]]){const l=new T.Group();l.position.set(x,1.1,z);g.add(l);add(l,z>0?P.fore:P.hind,hide);g.legs.push(l);}
 if(breed==='longhorn'){const cm=one(CM,'coat',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide}));add(g,coat('b',P.body,5200,.05),cm);add(hd,coat('h',P.head,2600,.034,1),cm);}
 g.hd=hd;return g;}
// owner 2026-12-27: a real coat for the longhorns: thousands of short hairs lying back along the hide in its own colours, long and curly on the poll and brisket
function coat(key,geo,N,len,head=0){return one(CG,'coat'+key,()=>{const P=geo.attributes.position,Nn=geo.attributes.normal,C=geo.attributes.color,ps=[],ns=[],cs=[],v=new T.Vector3(),n=new T.Vector3(),d=new T.Vector3(),s=new T.Vector3();let q=4177;const r=()=>(q=q*16807%2147483647)/2147483647;
 for(let i=0;i<N;i++){const k=r()*P.count|0;v.fromBufferAttribute(P,k);n.fromBufferAttribute(Nn,k);const poll=head&&v.y>.1&&v.z<.17&&Math.abs(v.x)<.12,bris=!head&&v.y<1.05&&v.z>.55;if(head&&!poll&&(v.z>.45||Math.abs(v.x)>.12))continue;const L=len*(poll?3.4:bris?2.6:1)*(.6+r()*.8);d.set((r()-.5)*.7,poll?-.1:-.55,poll?.9:-1).addScaledVector(n,poll?.7:.32).normalize();s.crossVectors(d,n).normalize().multiplyScalar(poll?.006:.0045);const t=v.clone().addScaledVector(d,L),b=.72+r()*.62,c=[C.getX(k)*b,C.getY(k)*b,C.getZ(k)*b];
  for(const[p,e]of[[v.clone().add(s),.7],[v.clone().sub(s),.7],[t,1.15]]){ps.push(p.x,p.y,p.z);ns.push(n.x,n.y,n.z);cs.push(c[0]*e,c[1]*e,c[2]*e);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('normal',new T.Float32BufferAttribute(ns,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));return g;});}
export const BREEDS=Object.keys(BREED);

// ---- iguanas. One skin over a chain of bones, so the wave runs smoothly down the body. Handles: g (whole), b (body), segs [{g,z}] head to tail tip, legs [{g,s,f}].
// kind 'green' (the big and small land iguanas), 'marine' (dark, blunt-nosed). Length about 1.45 at scale 1.
const IG=new Map();
const IGP={green:{top:0x4a7a38,side:0x74984f,belly:0xc3cf98,band:0x22381c,crest:0x9fb476,jowl:0xb9c9ae,cr:1},teal:{top:0x3c7f50,side:0x57997c,belly:0xb8dfb0,band:0x1f4d38,crest:0x86d8c0,jowl:0xbfe3d0,cr:1.25},marine:{top:0x3a3835,side:0x5f7a68,belly:0x9a7a62,band:0x171615,crest:0xb9ae92,jowl:0x9a4a38,cr:1.45,blunt:1,sea:1}};
const IZ=[.6,.47,.33,.18,.03,-.11,-.25,-.39,-.53,-.66,-.78];
function iguParts(kind){return one(IG,kind,()=>{const K=IGP[kind],A=hex(K.top),S=hex(K.side),Bl=hex(K.belly),D=hex(K.band),J=hex(K.jowl);
 const paint=([x,y,z],n)=>{const f=fbm(x*16,y*16,z*16,3);let c=mix(A,S,ss(f+.35*(1-n[1]),.45,.95));const tail=ss(-z,.0,.18),w=.5+.5*Math.sin(z*(tail>.02?46:30)+2.2*f+.7);c=mix(c,D,ss(w,.7,.93)*(.72+.28*tail)*ss(n[1],-.6,.1));c=mix(c,Bl,ss(-n[1],.25,.8)*.85);
  if(z>.55)c=mix(c,J,.45*ss(Math.abs(n[0]),.4,.9)*(1-ss(z,.62,.7)));if(K.sea){const rd=ss(fbm(x*9+4,y*9,z*7,3),.5,.66),tq=ss(fbm(x*8,y*8+9,z*6,3),.54,.68);c=mix(c,hex(0x9c4030),rd*.62*ss(z,-.2,.05));c=mix(c,hex(0x4f8f7c),tq*.6);if(z>.55&&n[1]>.1)c=mix(c,hex(0xd9d3c2),.75*ss(fbm(x*50,y*50,z*50,2),.42,.6));}const k=.82+.36*fbm(x*40,y*40,z*40,2);return c.map(v=>v*k);};
 const Y=.115,spine=[[.52,.052,.05,0],[.45,.046,.052,.002],[.33,.066,.06,0],[.18,.083,.073,-.002],[.05,.078,.066,0],[-.1,.05,.05,.002],[-.25,.036,.036,-.008],[-.4,.027,.027,-.022],[-.55,.019,.02,-.036],[-.7,.0125,.013,-.05],[-.86,.004,.004,-.062]],P=[];
 for(let i=0;i<spine.length-1;i++){const a=spine[i],b=spine[i+1],f=[a[1]/a[2],1,1];P.push(limb([0,Y+a[3],a[0]],[0,Y+b[3],b[0]],a[2],b[2],{flat:f,k:.03}));}
 const m=K.blunt;
 P.push(ball([0,Y+.012,.585],[.048,.045,.07],{k:.03}),limb([0,Y+.006,.61],[0,Y-.004,m?.69:.72],.04,m?.033:.024,{flat:[1,.85,1],k:.03}),limb([0,Y-.026,.56],[0,Y-.022,m?.68:.705],.036,.019,{flat:[1,.6,1],k:.02}),
  ...mirror(ball([.037,Y+.03,.625],[.018,.012,.024],{k:.014}),ball([.046,Y-.012,.555],[.018,.034,.036],{k:.018,col:K.jowl}),ball([.0135,Y+.012,m?.72:.742],[.005,.005,.006],{cut:true,col:0x0c0a08,k:.004}),limb([.002,Y-.016,m?.725:.744],[.05,Y-.014,.6],.0022,.0022,{cut:true,col:0x20180f,k:.004}),ball([.049,Y+.021,.626],[.012,.0115,.013],{cut:true,col:0x15120c,k:.006})),
  ball([0,.056,.5],[.009,.05,.06],{k:.035,rot:[.35,0,0],col:K.belly}),
  ...mirror(ball([.062,Y+.004,.35],[.035,.034,.045],{k:.04}),ball([.055,Y-.002,-.02],[.04,.036,.055],{k:.04})));
 if(m)for(let i=0;i<34;i++){const a=(i*2.399)%3.1416-1.5708,z=.56+(i%9)*.0165,w=.043*(1-Math.max(0,z-.62)*3.2);P.push(ball([Math.sin(a)*w,Y+.012+Math.cos(a)*w*.95,z],[.0095,.0095,.0085],{k:.006}));}   // the knobbly crown of a marine iguana
 const body=flesh(P,{h:m?.0074:.0098,k:.03,paint});
 // the crest: a comb of leaning blades, tall on the neck, low on the tail
 const q=[],col=[],nr=[],cC=hex(K.crest),dk=hex(K.band);for(let i=0;i<46;i++){const z=.5-i*.0245,t=i/46,hgt=(z>.1?.055+.02*Math.sin(i*1.7):.055*Math.max(.18,1-(.1-z)*1.6))*K.cr*(i<2?.55:1)*(.85+.3*noise3(i,2,5));let a=spine[0],b=spine[0];for(let j=0;j<spine.length-1;j++)if(z<=spine[j][0]&&z>=spine[j+1][0]){a=spine[j];b=spine[j+1];}const u=(a[0]-z)/((a[0]-b[0])||1),y=Y+a[3]+(b[3]-a[3])*u+a[2]+(b[2]-a[2])*u-.006,w=.0065,l=.013;
  const tip=[0,y+hgt,z-hgt*.55],r=[[w,y,z],[0,y,z+l],[-w,y,z],[0,y,z-l]];for(let j=0;j<4;j++){const A_=r[j],B_=r[(j+1)%4],e1=B_.map((v,k)=>v-A_[k]),e2=tip.map((v,k)=>v-A_[k]),nn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],L=Math.hypot(...nn)||1,sg=(nn[0]*(A_[0]+B_[0])+nn[2]*((A_[2]+B_[2])/2-z))<0?-1:1;const tri=sg>0?[A_,B_,tip]:[B_,A_,tip];for(const v of tri){q.push(...v);nr.push(...nn.map(e=>e/L*sg));col.push(...(v===tip?cC:mix(dk,cC,.35)));}}}
 const crest=new T.BufferGeometry();crest.setAttribute('position',new T.Float32BufferAttribute(q,3));crest.setAttribute('normal',new T.Float32BufferAttribute(nr,3));crest.setAttribute('color',new T.Float32BufferAttribute(col,3));
 // legs: held out sideways, elbow high, five long clawed toes
 const leg=(hind)=>{const L=[limb([-.012,.012,0],[.062,.016,hind?.03:-.012],hind?.031:.025,hind?.022:.017),ball([.066,.014,hind?.032:-.014],hind?.021:.0175),limb([.066,.012,hind?.032:-.014],[.088,-.076,hind?-.012:.012],hind?.02:.016,.0115),ball([.09,-.09,hind?.004:.022],[.017,.009,.021])];
  for(let t=0;t<5;t++){const a=(t-1.6)*.42+(hind?.35:.12),l=(hind?.062:.044)*(1-.16*Math.abs(t-2.4)),x=.09,z=hind?.01:.03,m1=[x+Math.sin(a)*l*.55,-.082,z+Math.cos(a)*l*.55],e=[x+Math.sin(a)*l,-.097,z+Math.cos(a)*l];L.push(limb([x,-.091,z],m1,.0062,.0052,{k:.006}),limb(m1,e,.0052,.004,{k:.004}),limb(e,[x+Math.sin(a)*(l+.013),-.1,z+Math.cos(a)*(l+.013)],.0036,.0012,{k:.003,col:0x1a1410}));}
  return flesh(L,{h:.0058,k:.018,paint});};
 const flip=g=>{const f=g.clone(),p=f.attributes.position,n=f.attributes.normal;for(let i=0;i<p.count;i++){p.setX(i,-p.getX(i));n.setX(i,-n.getX(i));}const x=f.index.array.slice();for(let i=0;i<x.length;i+=3){const t=x[i];x[i]=x[i+1];x[i+1]=t;}f.setIndex(new T.BufferAttribute(x,1));return f;};
 const fr=leg(0),hi=leg(1);
 for(const g of[body,crest]){const p=g.attributes.position,si=[],sw=[];for(let i=0;i<p.count;i++){const z=p.getZ(i);let j=0;while(j<IZ.length-2&&z<IZ[j+1])j++;const u=Math.min(1,Math.max(0,(IZ[j]-z)/(IZ[j]-IZ[j+1])));si.push(j,j+1,0,0);sw.push(1-u,u,0,0);}g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));}
 return{kind,body,crest,legs:{f1:fr,'f-1':flip(fr),h1:hi,'h-1':flip(hi)},Y,m};});}
const big=(P,k)=>k===1?P:one(IG,P.kind+k,()=>({body:P.body.clone().scale(k,k,k),crest:P.crest.clone().scale(k,k,k),legs:Object.fromEntries(Object.entries(P.legs).map(([a,g])=>[a,g.clone().scale(k,k,k)])),Y:P.Y}));
// k: a larger build of the same animal (the handles are in the larger measure, so the wave keeps its own size)
export function iguana(kind='green',k=1){const P=big(iguParts(kind),k),mat=one(CM,'igu'+k,()=>skinMat({kind:'scale',size:150/k,bump:.45,tone:.26,rough:.52,clear:.22})),cm=one(CM,'crest',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}));
 const g=new T.Group(),b=new T.Group();g.add(b);const segs=IZ.map(q=>{const z=q*k,s=new T.Bone();s.position.z=z;b.add(s);return{g:s,z};});
 const sk=new T.Skeleton(segs.map(s=>s.g),segs.map(s=>new T.Matrix4().makeTranslation(0,0,-s.z))),I=new T.Matrix4();
 for(const[geo,m]of[[P.body,mat],[P.crest,cm]]){const o=cast(new T.SkinnedMesh(geo,m));o.frustumCulled=false;b.add(o);o.bind(sk,I);}
 const hd=new T.Group();hd.scale.setScalar(k);segs[0].g.add(hd);eyes(hd,.047,P.Y+.021,.026,.0105,kind==='marine'?0x4a2c14:0xa86a18);{const m=one(CM,'pupil',()=>new T.MeshStandardMaterial({color:0x050403,roughness:.1}));for(const s of[-1,1]){const o=add(hd,sph,m,s*.0555,P.Y+.021,.0275);o.scale.set(.0032,.0062,.005);}}
 const legs=[];for(const[si,zz,hind]of[[2,.02,0],[4,-.05,1]])for(const s of[-1,1]){const l=new T.Group();l.position.set(s*(hind?.052:.05)*k,(P.Y-.012)*k,zz*k);segs[si].g.add(l);add(l,P.legs[(hind?'h':'f')+s],mat);legs.push({g:l,s,f:hind?-1:1});}
 return{g,b,segs,legs};}

// ---- the giant mosquito: hairy hunched thorax, big faceted eyes, plumed antennae, a sheathed needle, the owner's red abdomen with white dots and green head. Nose at +z.
let MQ=null;
export function mosquitoParts(){if(MQ)return MQ;const dk=0x2a2420;
 const thorax=flesh([ball([0,.1,.05],[.62,.62,.78]),ball([0,.42,.12],[.45,.36,.55]),ball([0,-.22,.0],[.44,.4,.6]),ball([0,.28,-.62],[.34,.3,.3]),limb([0,-.02,.75],[0,-.08,1.0],.2,.16),...mirror(ball([.36,-.2,.28],[.2,.24,.2]),ball([.38,-.22,-.12],[.2,.24,.2]),ball([.34,-.2,-.5],[.18,.22,.19]),ball([.34,.38,-.1],[.16,.14,.24]))],
  {h:.055,k:.16,relief:.05,reliefScale:7,paint:([x,y,z],n)=>{const s=ss(Math.abs(Math.abs(x)-.2),.03,.07),f=.7+.5*fbm(x*9,y*9,z*9,3);return mix(hex(0xd9cfb8),hex(dk),Math.max(s,ss(-n[1],-.5,.0))).map(v=>v*f);}});
 const head=flesh([ball([0,0,0],[.36,.36,.34]),ball([0,-.16,.24],[.16,.15,.22]),...mirror(ball([.13,.2,.26],[.1,.1,.09],{k:.04}))],{h:.034,k:.1,paint:([x,y,z],n)=>{const d=noise3(x*24,y*24,z*24);return(d>.78?hex(0x10140c):mix(hex(0x4fae35),hex(0x2c7420),fbm(x*5,y*5,z*5,2))).map(v=>v*(.8+.3*n[1]));}});
 // the abdomen: seven overlapping rings, swollen towards the tail
 const R=[[-.55,.2],[-.95,.34],[-1.45,.46],[-2.0,.53],[-2.55,.55],[-3.1,.5],[-3.6,.4],[-4.0,.24]],Ab=[];for(let i=0;i<R.length;i++)Ab.push(ball([0,-.02-.05*i,R[i][0]],[R[i][1],R[i][1]*.94,.37],{k:.05}));Ab.push(limb([0,-.38,-4.1],[0,-.44,-4.42],.12,.05,{k:.1}));
 const abdomen=flesh(Ab,{h:.036,k:.05,paint:([x,y,z],n)=>{const a=Math.atan2(x,y+.1)*1.59,v=(z+9)*3.1,j=Math.floor(v),fx=a+(j&1)*.5,dx=fx-Math.floor(fx)-.5,dz=v-j-.5,d=Math.hypot(dx,dz*.8);const seam=ss(-n[1],.6,1);return mix(mix(hex(0xc8141b),hex(0x7d0a10),seam*.7+.3*fbm(x*4,y*4,z*4,2)),hex(0xfbf6ec),1-ss(d,.19,.25));}});
 // one leg segment, unit length along y, with bristles; scaled to fit by the game
 const bris=[];const legG=(r0,r1,band)=>{const g=horn([[0,-.5,0,r0],[0,-.3,0,r0*1.12],[0,.2,0,(r0+r1)/2],[0,.5,0,r1]],u=>band&&(u*4%1)>.72?0xe8e0cc:0x241e1a,{seg:20,sides:8});return g;};
 // compound eye: a dome of facets
 const eye=new T.IcosahedronGeometry(1,5);{const p=eye.attributes.position,c=[];for(let i=0;i<p.count;i+=3){const f=noise3(i*.37,1,1),q=mix(hex(0x5a0f0a),hex(0x1f6a4a),.5+.5*Math.sin(p.getY(i)*3+p.getX(i)*2));for(let j=0;j<3;j++)c.push(...q.map(v=>v*(.7+.6*f)));}eye.setAttribute('color',new T.Float32BufferAttribute(c,3));}
 return MQ={thorax,head,abdomen,upper:legG(.06,.045),lower:legG(.045,.02,1),eye,fur:skinMat({kind:'wool',size:26,bump:.9,tone:.5,rough:.9}),shell:skinMat({kind:'chitin',size:14,bump:.25,tone:.18,rough:.32,clear:.8}),eyeM:new T.MeshPhysicalMaterial({vertexColors:true,flatShading:true,roughness:.16,clearcoat:.8,iridescence:.6}),legM:new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),dark:new T.MeshStandardMaterial({color:0x1d1815,roughness:.5})};}
export function bristles(n,at,len,m){const p=[],ix=[];for(let i=0;i<n;i++){const[o,d]=at(i/n,i),l=len*(.6+.7*noise3(i,3,7)),a=new T.Vector3(...o),b=new T.Vector3(...d).normalize(),s=new T.Vector3(b.y,b.z,b.x).cross(b).normalize().multiplyScalar(len*.035),k=p.length/3;for(const v of[a.clone().add(s),a.clone().sub(s),a.clone().addScaledVector(b,l)])p.push(v.x,v.y,v.z);ix.push(k,k+1,k+2);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return new T.Mesh(g,m||new T.MeshStandardMaterial({color:0x17120f,roughness:.8,side:T.DoubleSide}));}

// a cow for the field: the neck is a joint of its own, so that she can graze. Handles as the herd uses them: g, legs (hip pivots), nk (neck and head), tl (tail)
export function cow(breed='holstein'){const P=cattleParts(breed,1),c=cattle(breed),g=c;g.children.find(o=>o.geometry&&o!==g.tail).geometry=P.body;const hide=CM.get('hide'),nk=new T.Group();nk.rotation.order='YXZ';nk.position.set(0,1.36,.8);g.add(nk);add(nk,P.neck,hide);nk.add(c.hd);c.hd.position.set(0,.2,.44);
 const tl=new T.Group();tl.position.set(0,1.46,-1.0);g.add(tl);tl.add(g.tail);g.tail.position.set(0,-1.46,1.0);return{g,legs:c.legs,nk,tl};}
