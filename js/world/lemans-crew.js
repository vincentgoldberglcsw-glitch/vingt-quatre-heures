// The people round the car in the Le Mans inspection view (owner's sheet KIT_CHR_1971_Crowd_01, 2 January 2027): gendarmes, photographers, a film crew, mechanics
// and onlookers, sculpted with the kit of js/world/flesh.js and wearing the heads of js/world/portraits.js. Invented faces: none is a portrait of a real person.
// Each person: metres, feet on y = 0, facing +z, his left at +x. Wardrobe colours are the sheet's. Built on first use, never during a race.
import * as T from 'three';
import {flesh,ball,limb,mirror,skinMat,field,noise3,fbm} from './flesh.js';
import {WHO,portrait} from './portraits.js';
import {handGeo2} from '../people.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b];},bump=(v,c,w)=>Math.exp(-(((v-c)/w)**2)),A=v=>[v.x,v.y,v.z];
const shade=(c,x,y,z)=>{const f=.86+.26*fbm(x*18,y*18,z*18,2);return c.map(v=>v*f);};
const drape=(amt,at=()=>1)=>(x,y,z)=>{const n=1-Math.abs(2*noise3(x*7+z*3+2,y*17+x*7,z*7+5)-1),m=1-Math.abs(2*noise3(x*15+9,y*30-x*11,z*15)-1);return .5*amt*(n*n*1.7+.4*m*m-.8)*at(x,y,z);};
const memo={},once=(k,f)=>memo[k]||(memo[k]=f());

// ---------------------------------------------------------------- faces
const face=(hair,o={})=>({skin:0xc99a78,lip:0xa8705e,hair,brow:hair[1],iris:0x4a3524,jaw:1,wide:1,nose:1,neck:1.02,line:0,...o});
const DARK=[0x2a211b,0x1c1612,0x3b2d22],BROWN=[0x5a3c22,0x46301a,0x6c4a2c],FAIR=[0x9a7040,0x7c5830,0xb08850],IRON=[0x8a8680,0x6e6a64,0xa6a29a];
Object.assign(WHO,{
  lmGendA:face(DARK,{jaw:1.1,nose:1.1,neck:1.08}),lmGendB:face(IRON,{skin:0xc4906c,jaw:1.05,nose:1.04,wide:1.03,brow:0x4a4540}),
  lmSummer:face(BROWN,{glasses:'dark',jaw:.95,nose:.94}),lmTrench:face(DARK,{glasses:'clear',jaw:.95,wide:.97}),lmSound:face(BROWN,{jaw:.98,nose:.96,iris:0x4a5a4a}),
  lmCine:face(DARK,{jaw:1.02,nose:1.06}),lmMech:face(DARK,{skin:0xbf8a66,jaw:1.06,nose:1.02}),lmOrangeA:face(BROWN,{jaw:1.03}),lmOrangeB:face(FAIR,{jaw:1,nose:.95,iris:0x4a6f8a}),
  lmHat:face(IRON,{skin:0xcfa080,jaw:1.02,nose:1.1,wide:1.02}),lmPressA:face(DARK,{jaw:.94,nose:1.04}),lmPressB:face(FAIR,{jaw:.98,nose:.98}),lmPressC:face(BROWN,{jaw:1,line:-1.1})});

// ---------------------------------------------------------------- materials
let MT=null;const mats=()=>MT||(MT={cloth:skinMat({kind:'cloth',size:260,bump:.35,tone:.16,rough:.88}),cord:skinMat({kind:'cloth',size:120,bump:.6,tone:.22,rough:.92}),skin:skinMat({kind:'skin',size:900,bump:.12,tone:.07,rough:.58}),
  black:new T.MeshStandardMaterial({color:0x17181a,roughness:.5}),leather:new T.MeshStandardMaterial({color:0x1a1d21,roughness:.38}),tan:new T.MeshStandardMaterial({color:0x5c3a22,roughness:.6}),canvas:new T.MeshStandardMaterial({color:0x6f6a52,roughness:.95}),
  chrome:new T.MeshStandardMaterial({color:0xb9babb,roughness:.3,metalness:.85}),glass:new T.MeshPhysicalMaterial({color:0x10141d,roughness:.05,clearcoat:1}),white:new T.MeshStandardMaterial({color:0xe6e2d6,roughness:.8}),
  felt:new T.MeshStandardMaterial({color:0x8a7a5e,roughness:.95}),navy:new T.MeshStandardMaterial({color:0x1b2230,roughness:.85}),fur:new T.MeshStandardMaterial({color:0x5b5d60,roughness:1}),gold:new T.MeshStandardMaterial({color:0xb99a4e,roughness:.35,metalness:.8})});
const put=(par,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;par.add(o);return o;};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=20)=>new T.CylinderGeometry(a,b,h,n),rope=(par,m,pts,r)=>put(par,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),28,r,6),m);

// ---------------------------------------------------------------- props
function slr(){const M=mats(),g=new T.Group();put(g,box(.142,.05,.042),M.black,0,-.008,0);put(g,box(.144,.024,.044),M.chrome,0,.029,0);put(g,box(.144,.01,.044),M.chrome,0,-.037,0);put(g,box(.046,.026,.046),M.chrome,0,.05,.002);put(g,cyl(.012,.012,.012),M.chrome,.05,.046,0);put(g,cyl(.009,.009,.012),M.chrome,-.052,.046,0);
  put(g,cyl(.033,.033,.03),M.black,0,-.004,.034,Math.PI/2);put(g,cyl(.03,.031,.034),M.chrome,0,-.004,.055,Math.PI/2);put(g,cyl(.034,.029,.03),M.black,0,-.004,.08,Math.PI/2);put(g,cyl(.026,.026,.004),M.glass,0,-.004,.0955,Math.PI/2);return g;}
function tele(){const M=mats(),g=slr();put(g,cyl(.036,.033,.15),M.black,0,-.004,.16,Math.PI/2);put(g,cyl(.039,.039,.02),M.chrome,0,-.004,.15,Math.PI/2);put(g,cyl(.033,.033,.004),M.glass,0,-.004,.2365,Math.PI/2);return g;}
// a 16 mm film camera: tapered body, twin-lobed magazine on its back, a long zoom in a matte box, and an eyepiece out to the side
function cine(){const M=mats(),g=new T.Group();put(g,box(.085,.15,.19),M.black,0,0,0);put(g,box(.09,.02,.17),M.chrome,0,.07,0);for(const z of[-.11,.045]){put(g,cyl(.088,.088,.062,32),M.black,0,.165,z,0,0,Math.PI/2);put(g,cyl(.03,.03,.068,20),M.chrome,0,.165,z,0,0,Math.PI/2);}put(g,box(.06,.12,.15),M.black,0,.155,-.03);
  put(g,cyl(.037,.037,.05),M.chrome,0,.01,.115,Math.PI/2);put(g,cyl(.043,.036,.2),M.black,0,.01,.22,Math.PI/2);put(g,cyl(.046,.046,.018),M.chrome,0,.01,.2,Math.PI/2);put(g,cyl(.055,.045,.05),M.black,0,.01,.335,Math.PI/2);put(g,cyl(.04,.04,.004),M.glass,0,.01,.362,Math.PI/2);put(g,cyl(.016,.02,.11),M.black,.085,.055,-.07,Math.PI/2);put(g,cyl(.02,.02,.14),M.black,0,-.14,-.02);return g;}

// hats and headphones, in the head's frame: metres, eyes at y = 0
function kepi(par){const M=mats(),g=new T.Group();g.position.set(0,.055,-.012);g.rotation.x=-.05;par.add(g);const e=(r0,r1,h,m,y)=>{const o=put(g,cyl(r0,r1,h,40),m,0,y,0);o.scale.z=1.2;return o;};
  e(.0885,.0925,.082,M.navy,.041);e(.0935,.0937,.02,M.black,.012);e(.0916,.0922,.004,M.white,.025);e(.0892,.0894,.0035,M.white,.073);e(.0865,.0885,.004,M.navy,.084);for(const a of[0,Math.PI/2,-Math.PI/2])put(g,box(.003,.05,.003),M.white,Math.sin(a)*.0915,.05,Math.cos(a)*.1095);
  put(g,new T.SphereGeometry(.01,12,8),M.gold,0,.05,.109).scale.z=.4;rope(g,M.white,[[-.085,.012,.055],[-.045,.01,.102],[0,.009,.117],[.045,.01,.102],[.085,.012,.055]],.0028);
  const b=put(g,new T.SphereGeometry(1,28,12,0,Math.PI),M.leather,0,.004,.06,.34);b.scale.set(.083,.006,.1);}
function fedora(par){const M=mats(),g=new T.Group();g.position.set(0,.05,-.012);g.rotation.x=-.06;par.add(g);
  const P=[],I=[],rows=[[.083,.1,0],[.088,.108,.006],[.115,.142,.004],[.142,.172,.012],[.143,.173,.016],[.114,.142,.01],[.088,.108,.013],[.087,.106,.045],[.083,.1,.08],[.07,.086,.1],[.035,.055,.101],[.001,.001,.088]],N=40;
  rows.forEach(([a,b,y],r)=>{for(let k=0;k<=N;k++){const q=k/N*Math.PI*2,c=Math.cos(q),s=Math.sin(q),front=Math.max(0,c),pinch=r>7?1-.2*front*Math.abs(s):1;P.push(s*a*pinch,y+(r>1&&r<6?.018*s*s-.01*front:0),c*b);if(r<rows.length-1&&k<N){const i=r*(N+1)+k;I.push(i,i+1,i+N+1,i+1,i+N+2,i+N+1);}}});
  const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setIndex(I);h.computeVertexNormals();const m=M.felt.clone();m.side=T.DoubleSide;put(g,h,m);const band=put(g,cyl(.0885,.0895,.026,40,1,true),M.navy,0,.028,0);band.scale.z=1.215;}
function phones(par){const M=mats(),p=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI;p.push([Math.cos(a)*.094,-.005+Math.sin(a)*.137,-.012]);}rope(par,M.black,p,.0075);for(const s of[-1,1]){put(par,cyl(.04,.04,.03,24),M.black,s*.095,-.018,-.01,0,0,Math.PI/2);put(par,cyl(.026,.03,.012,24),M.chrome,s*.114,-.018,-.01,0,0,Math.PI/2);}}

// ---------------------------------------------------------------- the body
// where the elbow or knee falls between two joints, bending towards pole
function bend(a,b,l1,l2,pole){const d=b.clone().sub(a),L=Math.min(d.length(),(l1+l2)*.999);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return a.clone().addScaledVector(d,x).addScaledVector(p,h);}
function setHand(o,w,dir,palm,s){const Y=dir.clone().normalize().negate(),X=palm.clone().multiplyScalar(-s);X.addScaledVector(Y,-X.dot(Y)).normalize();const Z=X.clone().cross(Y);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));o.position.copy(w);}
const POSES={
  stand:{hands:[[.262,.83,.05],[-.262,.83,.05]]},
  back:{hands:[[.05,.93,-.19],[-.05,.95,-.18]],pole:[[.8,0,-.5],[-.8,0,-.5]]},
  hips:{hands:[[.195,1.02,.075],[-.195,1.02,.075]],pole:[[1,.1,-.45],[-1,.1,-.45]],dir:[[-.35,-.5,.6],[.35,-.5,.6]]},
  pocket:{hands:[[.215,.93,.07],[-.262,.83,.05]],pole:[[.9,0,-.6],[-.5,0,-.8]]},
  chest:{hands:[[.085,1.185,.255],[-.085,1.185,.255]],pole:[[.7,-.7,0],[-.7,-.7,0]],dir:[[-.55,.35,.5],[.55,.35,.5]],cam:[0,1.215,.275],head:[0,.1]},
  eye:{hands:[[.095,1.53,.185],[-.095,1.53,.175]],pole:[[.5,-1,.1],[-.6,-1,.1]],dir:[[-.35,.45,.6],[.35,.5,.55]],cam:[.01,1.6,.172],head:[0,.34]},
  cine:{hands:[[.07,1.235,.5],[-.1,1.13,.24]],pole:[[.7,-.8,0],[-.8,-.6,-.3]],dir:[[-.5,.2,.8],[.5,.2,.7]],cam:[0,1.27,.28],feet:[[.15,0,.12],[-.14,0,-.1]]},
  boom:{hands:[[.2,1.56,.3],[-.2,1.16,.2]],pole:[[.9,-.5,0],[-.9,-.5,-.2]],dir:[[-.3,.7,.4],[.4,.4,.5]],feet:[[.14,0,.1],[-.15,0,-.08]],head:[0,-.12]},
  lean:{hip:[0,.9,-.1],lean:.66,feet:[[.13,0,.05],[-.14,0,-.16]],hands:[[.2,.93,.47],[-.2,.95,.45]],pole:[[.9,.2,-.5],[-.9,.2,-.5]],dir:[[-.1,-.25,1],[.1,-.25,1]],palm:[0,-1,0],head:[0,.02]},
  kneel:{hip:[0,.5,-.1],lean:.24,feet:[[.13,0,.3],[-.13,.07,-.5]],hands:[[.17,.78,.5],[-.14,.68,.48]],pole:[[.8,-.6,0],[-.8,-.6,0]],dir:[[-.1,0,1],[.1,.1,1]],palm:[0,-1,0],head:[0,.05]},
  crouch:{hip:[0,.4,-.17],lean:.24,feet:[[.17,0,.1],[-.15,.05,-.1]],up:'eye',knee:[[.45,.5,1],[-.45,.5,1]]}};
const HIP=.93,ARM=[.285,.265],LEG=.422;

/** o: who, pose, top, legs, kind ('tunic','shirt','trench','jacket','overall','vest'), short, shirt, tie, shoes, and the props: hat, cam, lanyard, rag ... */
function person(o){
  const M=mats(),g=new T.Group(),P=POSES[o.pose||'stand'],hip=V(...(P.hip||[0,HIP,0])),lean=P.lean||0,Mt=new T.Matrix4().makeTranslation(hip.x,hip.y,hip.z).multiply(new T.Matrix4().makeRotationX(lean));
  const W=(x,y,z)=>V(x,y,z).applyMatrix4(Mt),k=o.kind||'shirt',top=lin(o.top),legs=lin(o.legs??o.top),shirt=lin(o.shirt??0xe3dfd2),tie=lin(o.tie??0x15171b),skin=WHO[o.who].skin,fat=o.fat||1,long=k==='trench'?.47:k==='tunic'?.17:k==='jacket'&&!P.up?.11:0;
  // poses given at standing height are carried along with a body that is crouching or leaning
  let hands=P.hands,pole=P.pole,dir=P.dir,cam=P.cam;if(P.up){const Q=POSES[P.up],mv=p=>A(W(p[0],p[1]-HIP,p[2]));hands=Q.hands.map(mv);cam=mv(Q.cam);pole=Q.pole;dir=Q.dir;}
  const feet=P.feet||[[.115,0,.035],[-.125,0,-.015]];
  // ---- trousers
  const L=[],kn=[];for(const[i,s]of[[0,1],[1,-1]]){const h=V(hip.x+s*.083,hip.y-.015,hip.z),f=V(feet[i][0]-s*.006,feet[i][1]+.085,feet[i][2]-.035),n=bend(h,f,LEG,LEG,P.knee?V(...P.knee[i]):V(s*.12,.12,1));kn.push(n);L.push(limb(A(h),A(n),.094*fat,.07,{k:.03}),limb(A(n),A(f),.07,o.flare?.074:.06,{k:.03}));}
  const seat=ball([hip.x,hip.y+.005,hip.z-.008],[.158*fat,.115,.118*fat]),bun=mirror(ball([hip.x+.075,hip.y-.05,hip.z-.045],[.085,.09,.08]));
  put(g,flesh([seat,...bun,...L],{h:.0135,k:.035,relief:drape(.011,(x,y,z)=>.45+.9*Math.max(bump(Math.hypot(y-kn[0].y,z-kn[0].z),0,.1),bump(y,.14,.07))),paint:([x,y,z])=>{const c=o.dirt&&fbm(x*7+3,y*7,z*7+(o.seed||0),3)>.56?legs.map(v=>v*.55):legs;return shade(c,x,y,z);}}),o.cord?M.cord:M.cloth);
  // ---- shoes
  const sc=lin(o.shoes??0x1a1613),sole=lin(0x2a241e),sg=once('shoe'+(o.shoes??0),()=>flesh([ball([0,.045,-.055],[.042,.05,.052]),limb([0,.045,-.03],[0,.036,.1],.044,.043,{flat:[1,.85,1]}),ball([0,.03,.135],[.046,.032,.052]),limb([0,.009,-.07],[0,.009,.14],.05,.05,{flat:[1,.24,1],k:.004}),limb([0,.06,-.035],[0,.12,-.035],.044,.046)],{h:.0125,k:.03,paint:([x,y,z])=>y<.016?sole:shade(sc,x,y,z)}));
  for(const[i,s]of[[0,1],[1,-1]]){const q=put(g,sg,M.cloth,feet[i][0],feet[i][1],feet[i][2]);q.rotation.y=s*.16;if(feet[i][1]>.03){q.rotation.x=o.pose==='kneel'?1.05:.35;}}
  // ---- what he wears above the belt
  const T0=[ball([0,.38,.004],[.17*fat,.15,.114*fat]),ball([0,.20,.004],[.152*fat,.17,.11*fat]),ball([0,.03,-.004],[.162*fat,.11,.116*fat]),...mirror(ball([.075,.38,.066],[.08,.07,.045]),limb([.05,.482,-.008],[.17,.442,-.008],.05,.06)),limb([0,.45,-.004],[0,.515,0],.076,.06,{k:.04})],bulk=k==='trench'?.016:k==='tunic'||k==='jacket'?.009:0;
  if(bulk)for(const q of T0){if(q.t)q.ra+=bulk,q.rb+=bulk*.6;else q.r=q.r.map(v=>v+bulk);}
  if(long)T0.push(...mirror(limb([.07,.0,-.004],[.08+long*.05,-long-.05,.004],.112*fat+bulk,(.118+long*.07)*fat+bulk,{k:.09})),limb([0,0,-.004],[0,-long-.05,.0],.115*fat+bulk,(.12+long*.08)*fat+bulk,{k:.09}),ball([0,-long-.6,0],[2.4,.6,2.4],{cut:true,k:.008}));
  if(k==='tunic'||k==='trench')T0.push(ball([0,.125,0],[.163*fat+bulk,.024,.121*fat+bulk],{k:.006,col:k==='tunic'?0x17191c:new T.Color(o.top).multiplyScalar(.82).getHex()}));
  T0.push(...mirror(limb([.058,.515,.012],[.022,.532,-.056],.02,.019,{k:.012})));
  const sd=field(T0,.05);
  T0.push(limb([0,.5,.004],[0,.62,.01],.052,.05,{cut:true,k:.006}));
  const open=k==='tunic'?.36:k==='trench'?.33:k==='jacket'?.2:k==='vest'?.02:.43,wide=k==='vest'?.17:k==='shirt'||k==='overall'?.5:.42,belt=k==='shirt'||k==='vest';
  const tg=flesh(T0,{h:.0118,k:.05,relief:drape(.009,(x,y)=>.5+.8*bump(y,.13,.07)+.5*bump(y,.4,.1)),paint:([x,y,z])=>{const a=Math.abs(x);let c=top;const inn=z>.02&&y>open-.01?Math.min(1,Math.max(0,((y-open)*wide+(k==='vest'?.02:0)-a)/.011+.5)):0;
    if(inn>0){const q=(k==='shirt'||k==='overall')?lin(o.under??skin):shirt;c=top.map((v,i)=>v+(q[i]-v)*inn);}
    else if(z>.02&&a<.0032&&y<open&&k!=='trench')c=top.map(v=>v*.45);   // the front seam
    else if(k==='overall'&&Math.abs(y-.1)<.018)c=top.map(v=>v*.72);
    if(belt&&y<.055)c=y>.018?lin(0x3a2416):legs;
    if(k!=='vest'&&z>.05&&a>.045&&a<.115&&Math.abs(y-.395)<.003)c=top.map(v=>v*.5);   // pocket flaps
    if((k==='tunic'||k==='trench')&&z>.05&&a>.06&&a<.15&&Math.abs(y+.02)<.003)c=top.map(v=>v*.5);
    if(o.dirt){const n=fbm(x*8+(o.seed||0),y*8,z*8,3);if(n>.55)c=c.map(v=>v*(1-.55*Math.min(1,(n-.55)*9)));}
    return shade(c,x,y,z);}});tg.applyMatrix4(Mt);put(g,tg,M.cloth);
  const tor=new T.Group();tor.applyMatrix4(Mt);g.add(tor);
  // a strip of cloth or leather laid on the body: pts [x, y, half width], on the front (f = 1) or the back; each edge is dropped on to the surface
  const surf=(x,y,f)=>{let z=.34*f;for(let i=0;i<26;i++){const d=sd(x,y,z);z-=f*d*.85;if(Math.abs(d)<.0008||z*f<-.05)break;}return z;};
  const lay=(pts,col,m,f=1,lift=.007,n=18)=>{const P_=[],C=[],I=[],c=lin(col),cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))),q=cv.getPoints(n),K=4;q.forEach((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(n,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;for(let j=0;j<=K;j++){const u=(j/K*2-1)*p.z,x=p.x-dy/l*u,y=p.y+dx/l*u;P_.push(x,y,surf(x,y,f)+f*(lift-(j===0||j===K?.006:0)));C.push(...shade(c,x*3,y*3,i*.01));if(i<n&&j<K){const e=i*(K+1)+j;I.push(e,e+1,e+K+1,e+1,e+K+2,e+K+1);}}});
    const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P_,3));h.setAttribute('color',new T.Float32BufferAttribute(C,3));h.setIndex(I);h.computeVertexNormals();if(h.attributes.normal.getZ(K*3)*f<0){const X=h.index.array;for(let i=0;i<X.length;i+=3){const t=X[i];X[i]=X[i+1];X[i+1]=t;}h.computeVertexNormals();}return put(tor,h,m||M.cloth);};
  {const c=new T.CylinderGeometry(.0615,.0725,.05,36,1,true),p=c.attributes.position,q=lin(k==='shirt'||k==='overall'?o.top:o.shirt??0xe3dfd2),C=[];for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),f=Math.exp(-((a/.42)**2));p.setY(i,p.getY(i)-(p.getY(i)>0?.03*f:.012*f));C.push(...q.map(v=>v*(p.getY(i)>0?1:.8)));}c.setAttribute('color',new T.Float32BufferAttribute(C,3));c.computeVertexNormals();
    const m=M.collar||(M.collar=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}));put(tor,c,m,0,.525,-.002,.16).scale.z=1.02;}
  const ew=y=>(y-open)*wide+(k==='vest'?.02:0);   // half width of the opening at a height
  if(o.tie!==undefined){lay([[0,.497,.011],[0,.47,.013],[0,open+.04,.021],[0,open-.005,.023]],o.tie);lay([[-.014,.49,.016],[.014,.49,.016]],o.tie,null,1,.012,3);}
  if(k==='tunic'||k==='trench'||k==='jacket'){const w=k==='trench'?.036:.027;for(const s of[-1,1]){lay([[s*.062,.512,.016],[s*(ew(.47)+.014),.47,w*.8],[s*(ew(open+.07)+.022),open+.07,w],[s*.014,open,.01]],o.top);if(k!=='jacket'||o.tie!==undefined)lay([[s*.05,.512,.012],[s*.022,.484,.014]],o.shirt??0xe3dfd2,null,1,.01,4);}}
  else for(const s of[-1,1])lay([[s*.06,.513,.014],[s*.04,.485,.021],[s*.032,.45,.012]],k==='vest'?o.shirt:o.top,null,1,.01,8);
  if(k==='vest')for(const s of[-1,1])lay([[s*.07,.5,.006],[s*ew(.3),.3,.007],[s*ew(.06),.06,.007]],new T.Color(o.top).multiplyScalar(.6).getHex());
  if(k==='tunic'){lay([[-.145,.492,.013],[-.06,.36,.013],[.04,.25,.013],[.135,.14,.013]],0x17191c,M.leather);lay([[-.145,.492,.013],[-.05,.35,.013],[.05,.24,.013],[.135,.14,.013]],0x17191c,M.leather,-1);}
  const zf=y=>.118*fat+bulk-(y>.44?(y-.44)*.5:0)+(y>.3&&y<.44?.006:0)+(y<.05?(.05-y)*.03+.004:0);
  if(k==='tunic'){for(const y of[.34,.26,.18,.05])put(tor,new T.SphereGeometry(.0085,10,8),M.chrome,0,y,zf(y)).scale.z=.5;put(tor,box(.05,.042,.006),M.chrome,0,.125,zf(.1)+.006);for(const s of[-1,1]){put(tor,new T.SphereGeometry(.007,8,6),M.chrome,s*.08,.382,zf(.38)-.006);put(tor,box(.085,.008,.045),M.navy,s*.145,.503,-.008,0,0,-s*.3);put(tor,box(.05,.0035,.046),M.white,s*.16,.5,-.008,0,0,-s*.3);}put(tor,box(.04,.012,.004),M.gold,.085,.425,zf(.42)-.004);
    put(tor,box(.05,.14,.045),M.leather,-.185*fat,.045,.02,0,0,.05);put(tor,box(.054,.05,.05),M.leather,-.186*fat,.1,.02);}
  if(k==='trench')for(const y of[.28,.2,.04,-.08])for(const s of[-1,1])put(tor,cyl(.011,.011,.005,14),M.tan,s*.058,y,zf(y)+.002,Math.PI/2);
  if(k==='shirt')for(const y of[.38,.3,.22,.14])put(tor,cyl(.0055,.0055,.003,10),M.white,0,y,zf(y)-.002,Math.PI/2);
  if(belt)put(tor,box(.04,.032,.006),M.gold,0,.036,zf(.03)+.002);
  if(k==='vest')for(const s of[-1,1])for(const[y,h]of[[.36,.075],[.1,.11]])put(tor,box(.088,h,.022),M.canvas,s*.1,y,zf(y)-.004,0,s*.3);
  // ---- arms and hands
  for(const[i,s]of[[0,1],[1,-1]]){const sh=W(s*.192,.428,-.007),w=V(...hands[i]),e=bend(sh,w,ARM[0],ARM[1],pole?V(...pole[i]):V(s*.35,0,-1)),d=w.clone().sub(e).normalize(),r=k==='trench'?.012:k==='tunic'||k==='jacket'?.006:0,sleeve=lin(o.sleeve??o.top);
    const rl=drape(.01,(x,y,z)=>.4+1.1*bump(Math.hypot(x-e.x,y-e.y,z-e.z),0,.08)),pt=([x,y,z])=>{let c=sleeve;if(o.dirt&&fbm(x*9+4,y*9+(o.seed||0),z*9,3)>.56)c=c.map(v=>v*.6);return shade(c,x,y,z);};
    if(o.short||o.rolled){const t=o.short?.72:1,m=sh.clone().lerp(e,t),q=o.rolled?e.clone().addScaledVector(d,.055):m;put(g,flesh([limb(A(sh),A(m),.06,.056+(o.short?.006:0)),...(o.rolled?[limb(A(e),A(q),.05,.05,{k:.01})]:[])],{h:.011,k:.03,relief:rl,paint:pt}),M.cloth);
      const c=lin(skin);put(g,flesh([...(o.short?[limb(A(sh.clone().lerp(e,.55)),A(e),.043,.04)]:[]),limb(A(e),A(e.clone().lerp(w,.4)),.041,.041),limb(A(e.clone().lerp(w,.35)),A(w),.041,.027)],{h:.011,k:.025,paint:([x,y,z])=>{const f=.93+.14*fbm(x*40,y*40,z*40,2);return c.map(v=>v*f);}}),M.skin);}
    else put(g,flesh([limb(A(sh),A(e),.06+r,.045+r),limb(A(e),A(w.clone().addScaledVector(d,-.008)),.045+r,.036+r)],{h:.0115,k:.03,relief:rl,paint:pt}),M.cloth);
    const hg=once('hand'+s+skin+(P.cam||P.up||o.pose==='boom'?'c':''),()=>handGeo2(s,skin,P.cam||P.up||o.pose==='boom'?1.15:.6,.0075)),h=put(g,hg,M.skin),hd=dir?V(...dir[i]):V(s*-.02,-1,.16);setHand(h,w,hd,P.palm?V(...P.palm):cam&&!o.noCam?V(-s*.9,0,-.25):V(-s,0,-.2),s);h.scale.setScalar(1.04);}
  // ---- the head, on its own so that he can look about
  const hp=W(0,.692,.016),H=new T.Group();H.position.copy(hp);const[yw,pt]=o.look||P.head||[0,0];H.rotation.set(pt+lean*.35,yw,0,'YXZ');g.add(H);const pr=portrait(o.who);pr.scale.setScalar(.01);pr.traverse(q=>{if(q.isMesh)q.castShadow=true;});H.add(pr);if(o.hat)o.hat(H);
  // ---- what he carries
  if(cam&&!o.noCam){const c=(o.cam||slr)();c.position.set(...cam);c.rotation.x=P.up?lean*.35:o.pose==='eye'?.38:0;g.add(c);if(!o.cam||o.cam===tele||o.cam===slr)for(const s of[-1,1]){const a=W(s*.1,.44,.115),b=W(s*.07,.525,-.01),n=W(0,.54,-.075);rope(g,M.black,[[cam[0]+s*.072,cam[1]+.02,cam[2]],A(a.clone().lerp(V(...cam),.35).add(V(s*.03,-.03,.02))),A(a),A(b),A(n)],.0045);}}
  if(o.slung){const c=slr();c.position.copy(W(.0,o.slung,.162));g.add(c);for(const s of[-1,1])rope(tor,M.tan,[[s*.072,o.slung+.02,.16],[s*.09,o.slung+.14,.14],[s*.085,.46,.1],[s*.07,.53,0],[0,.545,-.07]],.006);}
  if(o.pass){for(const s of[-1,1])rope(tor,M.navy,[[s*.008,.27,zf(.27)+.012],[s*.045,.4,zf(.4)+.008],[s*.062,.525,.03]],.003);put(tor,box(.062,.085,.003),M.white,0,.225,zf(.22)+.014);put(tor,box(.05,.018,.004),M.tan,0,.25,zf(.22)+.0145);}
  if(o.bag){put(tor,box(.1,.2,.28),M.canvas,.235,-.03,.03);put(tor,box(.106,.08,.285),M.tan,.235,.05,.03);rope(tor,M.tan,[[.235,.08,.13],[.12,.27,.14],[-.03,.43,.115],[-.1,.52,.02],[-.05,.5,-.09],[.1,.3,-.13],[.235,.08,-.07]],.009);}
  if(o.rag){const r=once('rag',()=>flesh([limb([0,0,0],[.01,-.24,.01],.035,.055,{flat:[.45,1,1]})],{h:.012,relief:drape(.03),paint:([x,y,z])=>shade(lin(0xcfcac0),x,y,z)}));put(tor,r,M.cloth,-.17,.03,.03);}
  if(o.pose==='boom'){const a=V(-.2,1.17,.235),b=V(.2,1.57,.335),d=b.clone().sub(a).normalize(),e=a.clone().addScaledVector(d,-.35),f=b.clone().addScaledVector(d,1.15),q=put(g,cyl(.009,.012,e.distanceTo(f),12),M.black);q.position.copy(e).lerp(f,.5);q.quaternion.setFromUnitVectors(V(0,1,0),d);
    const m=once('mic',()=>{const c=new T.CapsuleGeometry(.05,.19,12,40),p=c.attributes.position;for(let i=0;i<p.count;i++){const n=1+.24*(noise3(p.getX(i)*90,p.getY(i)*90,p.getZ(i)*90)-.5);p.setXYZ(i,p.getX(i)*n,p.getY(i),p.getZ(i)*n);}c.computeVertexNormals();return c;}),mic=put(g,m,M.fur);mic.position.copy(f).add(V(.04,-.01,.05));mic.quaternion.setFromUnitVectors(V(0,1,0),V(.55,-.2,.8).normalize());}
  g.userData={head:H,yaw:yw,pitch:H.rotation.x};return g;}

// ---------------------------------------------------------------- the cast, and where each one stands round the car
const BOOT=0x3a2a1e;
export const CAST={
  gendA:{who:'lmGendA',pose:'back',kind:'tunic',top:0x4a6582,legs:0x202328,shirt:0xa9bccd,tie:0x15171b,hat:kepi},
  gendB:{who:'lmGendB',pose:'stand',kind:'tunic',top:0x4a6582,legs:0x202328,shirt:0xa9bccd,tie:0x15171b,hat:kepi,fat:1.06},
  summer:{who:'lmSummer',pose:'pocket',kind:'shirt',top:0xd4a93a,legs:0xb8a88a,short:1,slung:.27,flare:1,shoes:0x6a5a48},
  trench:{who:'lmTrench',pose:'chest',kind:'trench',top:0x9b8d74,legs:0x4a382c,shirt:0xc9b99c,cord:1,shoes:0x5a3020,pass:1},
  sound:{who:'lmSound',pose:'boom',kind:'shirt',top:0x6e7466,legs:0x383c42,rolled:1,flare:1,under:0x3a4048,hat:phones,bag:1,shoes:BOOT},
  cine:{who:'lmCine',pose:'cine',kind:'vest',top:0x6f6a52,sleeve:0x9a927c,shirt:0x9a927c,legs:0x8a7a5c,rolled:1,cam:cine,shoes:BOOT},
  mech:{who:'lmMech',pose:'hips',kind:'overall',top:0x2a4d8f,rolled:1,under:0x8b8d8c,dirt:1,rag:1,shoes:BOOT},
  mechK:{who:'lmOrangeA',pose:'kneel',kind:'overall',top:0xd4581f,rolled:1,dirt:1,seed:5,rag:1,shoes:0x1a1613},
  mechL:{who:'lmOrangeB',pose:'lean',kind:'overall',top:0x2a4d8f,dirt:1,seed:9,under:0xe3dfd2,shoes:0x1a1613},
  hat:{who:'lmHat',pose:'pocket',kind:'trench',top:0xa39272,legs:0x3b3a38,shirt:0xe3dfd2,tie:0x4a2420,hat:fedora,fat:1.05},
  pressA:{who:'lmPressA',pose:'eye',kind:'jacket',top:0x2c2f36,legs:0x4a4f58,shirt:0x8a8f8e,flare:1,shoes:BOOT},
  pressB:{who:'lmPressB',pose:'crouch',kind:'jacket',top:0x8a7452,legs:0x46505e,shirt:0x50463a,cam:tele,shoes:BOOT},
  pressC:{who:'lmPressC',pose:'eye',kind:'jacket',top:0x5a4632,legs:0x33363a,shirt:0xd8d2c2,tie:0x3a2a24,cam:tele,shoes:0x1a1613}};
// [name, across from the flank or the middle, along, which way he looks, size]. x: 'f' beside the far flank, 'n' beside the near one, 'c' from the middle; z: 'F' from the front axle, 'R' behind the tail
const PLACE=[['mechK','f',.34,'F',.1,1],['mechL','f',.42,'F',-1.0,1],['pressB','f',1.3,'F',.75,1],['pressA','f',1.25,'F',-.2,1.01],['trench','f',1.15,'F',-1.35,1],
  ['cine','c',1.85,'R',.75,1.02],['summer','c',2.5,'R',.3,1.01],['sound','c',1.3,'R',-.35,-1.04],['gendA','c',.72,'R',-.8,1.03],['gendB','c',.12,'R',-.95,1],['hat','c',-.5,'R',-.85,.99],['pressC','c',-1.1,'R',-.5,1],['mech','n',.5,'R',.45,1.01]];   // a negative size turns him left for right

/** The ring of people. place(car) sets them round a car given its frame; tick(t) keeps them alive. steps() builds one person at a time so the page never stalls. */
export function makeCrew(){
  const g=new T.Group(),list=PLACE.map(p=>({n:p[0],p,o:null}));g.visible=false;let car=null;
  const set=q=>{if(!q.o||!car)return;const[,ax,dx,az,dz,s]=q.p,x=ax==='f'?car.hw+dx:ax==='n'?-car.hw-dx:dx,z=az==='F'?car.axle+dz:car.rear+dz,tx=ax==='c'?x*.5:0,tz=az==='F'?car.axle+dz*.55:ax==='c'?car.axle+1.5:0;
    const sn=Math.sin(car.yaw),cs=Math.cos(car.yaw),wx=car.x+x*cs+z*sn,wz=car.z-x*sn+z*cs;q.o.position.set(wx,car.ground(wx,wz),wz);q.h=car.yaw+Math.atan2(tx-x,tz-z);q.o.rotation.y=q.h;q.o.scale.set(s,Math.abs(s),Math.abs(s));};
  return{group:g,list,get ready(){return list.every(q=>q.o);},build(){const q=list.find(v=>!v.o);if(!q)return false;q.o=person(CAST[q.n]);g.add(q.o);set(q);return true;},
    place(c){car=c;list.forEach(set);},
    tick(t){list.forEach((q,i)=>{if(!q.o)return;const u=q.o.userData,busy=CAST[q.n].pose==='eye'||CAST[q.n].pose==='crouch',w=busy?.03:.2;q.o.rotation.z=Math.sin(t*.55+i*1.7)*.006;q.o.rotation.x=Math.sin(t*.8+i*2.3)*.004;
      const a=Math.sin(t*.31+i*2.1)+.5*Math.sin(t*.73+i*4.4);if(busy)return;u.head.rotation.y=u.yaw+a*w;u.head.rotation.x=u.pitch+Math.sin(t*.47+i*3.1)*.04;});}};}
/** Phones get the light heads (about a quarter of the triangles). Call before the first person is built. */
export const lightHeads=()=>{for(const k in CAST)WHO[CAST[k].who].lite=1;};
export const buildPerson=n=>person(CAST[n]);
