// Mercedes-Benz W100 600, 1965–66 short-wheelbase four-door sedan.
// Independent coachwork using the shared Fleetwood section-loft construction, not its body mesh.
// Reference dimensions: 5540 x 1950 x 1485 mm; wheelbase 3200; track 1587/1581.
// https://mbci.mackuz.ovh/dane-techniczne/types-600-and-600-pullman-w-100/600/
// https://bringatrailer.com/listing/1966-mercedes-benz-600-5/
// Initial design stations, not a calibrated photo trace. Keep isolated pending reference and visual QA.
import * as THREE from 'three';
import {V2, PI, DETAIL, phys, makeKit, tyreParts, curve, arc2, loft} from './kit.js';
const F=1.60,R=-1.60,N=2.646,T=-2.646,rad=.365,AF=.425,AR=.455;
// Approximate side landmarks, 1968 SWB photograph, wheel centres (108,339),(463,339), ground 379: https://s1.cdn.autoevolution.com/images/news/gallery/the-w100-mercedes-benz-600-never-to-be-equaled-again_17.jpg
// Rear arch crown is visibly flatter/lower than front; cabin extends further rearward. Not an orthographic calibration.
const W=curve([[-2.68,.885],[-2.48,.935],[-1.60,.975],[-.5,.966],[.9,.966],[1.60,.975],[2.45,.938],[2.68,.89]]);
const B=curve([[-2.68,.46],[-2.45,.35],[-2.05,.27],[-1,.25],[1.05,.25],[2.15,.28],[2.5,.36],[2.68,.43]]);
const D=curve([[-2.68,.875],[-2.38,.91],[-1.55,.965],[-.75,.984],[.72,.987],[1.6,.958],[2.35,.925],[2.68,.90]]);
const H=curve([[-2.68,.89],[-2.3,.925],[-1.5,.98],[-.7,1.0],[.72,1.00],[1.6,.973],[2.35,.965],[2.68,.96]]);
const arch=z=>{const d=(z-F)/AF,e=(z-R)/AR;return Math.max(Math.abs(d)<1?rad+.425*Math.sqrt(1-d*d):0,Math.abs(e)<1?rad+.305*Math.pow(1-Math.pow(Math.abs(e),4),.55):0);};
function section(z){
 const w=W(z), b=Math.max(B(z),arch(z)), deck=D(z), h=H(z);
 const belt=Math.max(b+.055,deck-.19), shoulder=Math.max(belt+.04,deck-.055);
 const p=[w-.058,b],q=[w,belt],s=[w-.012,shoulder],t=[w-.065,deck],u=[w*.74,h-.012],v=[w*.38,h-.003],c=[0,h];
 return [arc2('lower',6,p,[w-.006,b+(belt-b)*.45],q),arc2('flank',6,q,[w+.002,(belt+shoulder)*.5],s),arc2('shoulder',5,s,[w-.018,deck-.008],t),arc2('deck',6,t,[w*.86,(deck+h)*.5],u),arc2('inner',6,u,[w*.56,h-.007],v),arc2('center',5,v,[w*.19,h],c)];
}
export function build(M,{paint:color='graphite'}={}){
 const K=makeKit(M),{add,box,cyl,torus,tube}=K,chr=M.chrome;
 const paint=phys({color:({graphite:0x151719,silver:0xa5a8ab,navy:0x152c42,gray:0x767879})[color]??0x151719,roughness:.21,metalness:.24,clearcoat:1,clearcoatRoughness:.055});
 const glass=M.glass.clone();glass.color.set(0x77918d);glass.opacity=.38;
 const L=(a,b,t)=>a+(b-a)*t,run=(a,b,n)=>Array.from({length:n+1},(_,i)=>L(a,b,i/n));
 const trim=(p,r=.007,m=chr)=>tube(p,r,m,{bend:.018,cap:false});
 const zs=[T,N];for(let z=T;z<N;z+=DETAIL.low?.06:.025)zs.push(z);
 for(const [c,r] of [[F,AF],[R,AR]])for(let i=0;i<=40;i++)zs.push(c-r*Math.cos(i*PI/40));
 const S=loft({section,yb:B,zs,wellX:.62,front:.018,rear:.018,pick:()=> 'paint'});
 // Open up the cabin below the glass, retaining the surrounding shoulder/deck.
 for(const [key,g] of Object.entries(S.geo)){
  if(key==='paint'){const a=g.attributes.position, keep=[];
   for(let i=0;i<a.count;i+=3){let z=0,x=0,y=0;for(let j=0;j<3;j++){z+=a.getZ(i+j)/3;x+=Math.abs(a.getX(i+j))/3;y+=a.getY(i+j)/3;}
    if(z> -1.73&&z<.89&&x<.72&&y>.95)continue;
    for(let j=0;j<3;j++)keep.push(a.getX(i+j),a.getY(i+j),a.getZ(i+j));}
   const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));m.computeVertexNormals();
   // Recover smooth normals from the source triangle vertices in retained order.
   const n=g.attributes.normal,ns=[];for(let i=0;i<a.count;i+=3){let z=0,x=0,y=0;for(let j=0;j<3;j++){z+=a.getZ(i+j)/3;x+=Math.abs(a.getX(i+j))/3;y+=a.getY(i+j)/3;}if(z> -1.73&&z<.89&&x<.72&&y>.95)continue;for(let j=0;j<3;j++)ns.push(n.getX(i+j),n.getY(i+j),n.getZ(i+j));}m.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));add(m,paint);
  }else add(g,key==='under'?M.dark:paint);
 }
 const sheet=(fn,n,m,mat)=>{const p=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push(...fn(i/n,j/m));for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+1,a+n+2,a,a+n+2,a+n+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const mesh=add(g,mat);if(mat===glass){mesh.castShadow=false;mesh.renderOrder=3;}return mesh;};
 const front=(u,v)=>{const x=2*u-1;return [x*L(.84,.70,v),L(.995,1.445,v)+.009*(1-x*x)*v,L(.92,.53,v)-.12*x*x];};
 const rear=(u,v)=>{const x=2*u-1;return [x*L(.84,.70,v),L(.978,1.445,v),L(-1.81,-1.44,v)+.08*x*x];};
 sheet(front,24,10,glass);sheet(rear,24,10,glass);
 for(const fn of [front,rear]){for(const v of [0,1])trim(run(0,1,24).map(u=>fn(u,v)),.012);for(const u of [0,1])trim(run(0,1,12).map(v=>fn(u,v)),.023,paint);}
 sheet((u,v)=>{const a=front(u,1),b=rear(u,1),x=2*u-1;return [L(a[0],b[0],v),L(a[1],b[1],v)+.04*(1-x*x)*Math.sin(PI*v),L(a[2],b[2],v)];},32,30,paint);
 for(const sd of [-1,1]){
  const side=(z,y)=>[sd*L(.84,.70,(y-.99)/.455),y,z];
  const a=v=>L(.80,.41,v),b=v=>L(-1.73,-1.36,v);
  sheet((u,v)=>side(L(a(v),b(v),u),L(.995,1.445,v)),28,12,glass);
  for(const v of [0,1])trim(run(0,1,26).map(u=>side(L(a(v),b(v),u),L(.995,1.445,v))),.011);
  for(const [z0,z1,w] of [[.79,.42,.023],[-.22,-.22,.027],[-1.17,-1.08,.020],[-1.73,-1.36,.047]]){
   sheet((u,v)=>side(L(z0,z1,v)+(u-.5)*w*2,L(.995,1.445,v)),3,8,paint);
   trim(run(0,1,12).map(v=>side(L(z0,z1,v)-w,L(.995,1.445,v))),.004);
  }
  // A narrow painted C-pillar blends back glass to the side glass.
  sheet((u,v)=>{const p=side(b(v),L(.995,1.445,v)),q=rear(sd>0?1:0,v);return p.map((x,i)=>L(x,q[i],u));},8,12,paint);
  for(const [a,b] of [[T+.23,R-AR],[R+AR,F-AF],[F+AF,N-.23]])trim(run(a,b,24).map(z=>[sd*(S.sideX(z,.42)+.006),.42,z]),.012); trim(run(T+.23,N-.23,60).map(z=>[sd*(S.sideX(z,.875)+.006),.875,z]),.007);
  for(const z of [.83,-.16,-1.49])trim(run(.31,.965,14).map(y=>[sd*(S.sideX(z,y)+.003),y,z]),.003,M.dark);
  for(const z of [-.06,-1.26])box(.023,.032,.16,chr,sd*(S.sideX(z,.91)+.018),.91,z,.012);
  for(const [c,r] of [[F,AF],[R,AR]])trim(run(.06,PI-.06,40).map(t=>{const z=c-r*Math.cos(t),y=arch(z);return [sd*(W(z)-.052),y+.012,z];}),.013);
  // Euro vertical headlamp pods, stacked optics and amber lower insert.
  const x=sd*.727;
  box(.226,.36,.085,chr,x,.708,N-.005,.057);
  box(.184,.315,.032,M.lens,x,.708,N+.046,.051);
  for(const y of [.785,.65]){cyl(.068,.068,.014,M.lens,x,y,N+.065,'z',36);}
  box(.147,.045,.016,M.amber,x,.57,N+.065,.01);
  box(.24,.038,.025,chr,sd*.455,.61,N+.024,.009);
  box(.24,.038,.025,chr,sd*.455,.70,N+.024,.009);
  // Low horizontal rear lamps set into the broad flat tail.
  box(.41,.105,.04,chr,sd*.67,.715,T-.018,.017);
  box(.282,.074,.022,M.red,sd*.702,.715,T-.046,.012);
  box(.085,.074,.022,M.amber,sd*.535,.715,T-.046,.01);
  tube([[sd*.84,.99,.83],[sd*.955,1.025,.79]],.011,chr,{bend:.012});
  box(.16,.085,.075,chr,sd*.99,1.035,.78,.035);
  trim([front(sd>0?.55:.45,.03),front(sd>0?.76:.24,.22)].map(p=>[p[0],p[1]+.013,p[2]+.012]),.007,M.black);
 }
 // Signature upright radiator grille, raised upper radiator crown and separate chrome surround.
 box(.65,.53,.085,chr,0,.755,N+.006,.045);
 box(.566,.447,.027,M.dark,0,.739,N+.053,.023);
 // Fine woven grille, rather than an oversized coarse bar pattern. Single merged geometry.
 const gp=[];for(let i=-18;i<=18;i++)gp.push(new THREE.BoxGeometry(.0035,.435,.008).translate(i*.0152,.739,N+.072));
 for(let i=0;i<30;i++)gp.push(new THREE.BoxGeometry(.55,.0035,.008).translate(0,.522+i*.015,N+.077));
 const pos=[];for(const g of gp){const p=g.toNonIndexed().attributes.position.array;for(const x of p)pos.push(x);g.dispose();}const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.computeVertexNormals();add(gg,chr);
 box(.016,.446,.015,chr,0,.739,N+.083,.003);
 const star=(y,z,r)=>{torus(r,.0035,chr,0,y,z,'z',K.root,36);for(let i=0;i<3;i++){const a=PI/2+i*2*PI/3;trim([[0,y,z],[Math.cos(a)*r,y+Math.sin(a)*r,z]],.0035);}};
 star(1.057,N+.006,.035);
 for(const [z,f,y] of [[N,1,.425],[T,-1,.45]]){
  trim([[-.935,y,z-f*.27],[-.925,y,z-f*.045],[-.78,y,z+f*.045],[0,y,z+f*.075],[.78,y,z+f*.045],[.925,y,z-f*.045],[.935,y,z-f*.27]],.049,chr);
  for(const sd of [-1,1])box(.075,.16,.08,chr,sd*.48,y+.035,z+f*.055,.02);
 }
 box(.40,.12,.018,M.dark,0,.61,T-.043,.005);star(.818,T-.025,.044);
 // Simple period cabin; seats, walnut fascia, two instrument binnacles, steering.
 const leather=phys({color:0x65412d,roughness:.65}),wood=phys({color:0x58331b,roughness:.35,clearcoat:.85});
 box(1.60,.045,2.9,M.trim,0,.35,-.25,.012);
 for(const x of [-.43,.43]){box(.64,.17,.56,leather,x,.53,.05,.08);let s=box(.64,.47,.17,leather,x,.78,-.23,.075);s.rotation.x=-.12;}
 box(1.5,.17,.60,leather,0,.53,-1.1,.08);box(1.5,.48,.18,leather,0,.79,-1.42,.07);
 box(1.62,.17,.26,M.trim,0,.91,.77,.06);box(1.58,.115,.025,wood,0,.9,.628,.012);
 for(const x of [.33,.52]){cyl(.068,.068,.025,chr,x,.94,.605,'z',32);cyl(.057,.057,.028,M.dark,x,.94,.59,'z',32);}
 const helm=new THREE.Group();helm.position.set(.44,.92,.48);helm.rotation.x=.4;K.root.add(helm);
 torus(.19,.016,M.black,0,0,0,'z',helm,48);torus(.145,.004,chr,0,0,.012,'z',helm,40);
 box(.29,.035,.022,M.black,0,0,0,.009,helm);cyl(.049,.049,.034,chr,0,0,.013,'z',24,helm);
 // Actual steel wheel form, body-colour centres and polished outer rings.
 const w=new THREE.Group(), tyre=tyreParts([[-.10,.19],[-.11,.24],[-.116,.31],[-.096,.35],[-.075,rad],[.075,rad],[.096,.35],[.116,.31],[.11,.24],[.10,.19]]);
 add(tyre.carcass,M.rubber,0,0,0,w);
 add(new THREE.RingGeometry(.225,.251,DETAIL.low?32:64).rotateY(PI/2),phys({color:0xdedbd0,roughness:.62}),.117,0,0,w);
 add(new THREE.LatheGeometry([[.199,.07],[.197,.117],[.188,.128],[.155,.13],[.142,.141],[.092,.145],[.001,.151]].map(p=>V2(...p)),DETAIL.low?32:64).rotateZ(-PI/2),chr,0,0,0,w);
 cyl(.132,.132,.011,paint,.154,0,0,'x',48,w);
 torus(.134,.007,chr,.16,0,0,'x',w,48);
 for(let i=0;i<3;i++){const a=PI/2+i*2*PI/3;const bar=box(.008,.072,.009,chr,.162,Math.cos(a)*.036,Math.sin(a)*.036,.002,w);bar.rotation.x=a;}
 const wheels=[];for(const sd of [-1,1])for(const z of [F,R]){const c=w.clone();c.position.set(sd*(z===F?.7935:.7905),rad,z);if(sd<0)c.rotation.y=PI;K.root.add(c);wheels.push({node:c,of:w,front:z>0,r:rad});}
 return {root:K.root,wheels,steer:helm,cockpit:{eye:[.44,1.26,.08],look:[.44,1.05,3],fov:72},name:'Mercedes-Benz 600 (W100)',sub:'1965–66 SWB · isolated first coachwork',length:5.54,height:1.485,centre:.73,road:true};
}
