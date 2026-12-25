// Lamborghini Countach LPI 800-4, 2022. Preview-only candidate. Metres, +Z forward.
import * as THREE from 'three';
import {PI,V2,DETAIL,phys,canvasTex,makeKit,curve,arc2,loft,tyreParts,inPoly} from './kit.js';
export const TARGET={length:4.870,width:2.099,height:1.139,wheelbase:2.700,frontTrack:1.784,rearTrack:1.709,frontTyre:[.255,.3305,.254],rearTyre:[.355,.35545,.2667]};
const ZF=1.35,ZR=-1.35,N=2.315,T=-2.515,SB=1.30,ST=.46,DB=-.71,DF=.88;
const W=curve([[T,.935],[-2.3,.994],[-1.8,1.047],[-1.35,1.0495],[-.85,1.028],[-.35,.97],[.25,.96],[.9,1.015],[1.35,1.039],[1.75,1.02],[2.12,.975],[N,.89]]);
const OWNER_LOWER_NOSE=[[2.123,0.17],[1.941,0.245],[1.789,0.344]],OWNER_FRONT_ARCH=[[1.771,0.382],[1.715,0.484],[1.509,0.665],[1.246,0.692],[1.104,0.589],[1.014,0.474]];
const YB=curve([[T,.285],[-2.18,.19],[-1.85,.128],[-.8,.115],[.8,.115],[1.65,.125],...OWNER_LOWER_NOSE,[N,.16]]);
const BELT=curve([[T,.73],[-2.0,.765],[-1.35,.785],[-.8,.78],[-.2,.731],[.5,.69],[1.05,.704],[1.35,.739],[1.65,.697],[2.0,.48],[N,.35]]);
const DECK0=curve([[T,.765],[-2.0,.81],[-1.35,.847],[-.8,.835],[-.25,.79],[.55,.70],[1.09,.695],[1.35,.731],[1.48,.72],[1.65,.647],[1.85,.545],[2.1,.425],[N,.35]]);
// Side-photo alignment: move the greenhouse crown forward and retain the long, shallow rear taper. Published axle separation and body length remain locked. Reference projection/overhang discrepancy is unresolved.
const H0=curve([[T,.79],[-2.1,.895],[-1.6,.975],[-1.15,1.025],[-.78,1.069],[-.42,1.104],[-.16,1.127],[.18,1.139],[ST,1.126],[.74,1.046],[1.02,.925],[SB,.807],[1.48,.752],[1.65,.673],[1.85,.56],[2.10,.432],[N,.35]]);
// Exact signed owner absolute targets; leading tip lies in cap domain and remains pending.
const OWNER_UPPER_FRONT=[[2.119,0.519],[1.944,0.598],[1.766,0.664],[1.593,0.719],[1.39,0.771],[1.228,0.803],[1.002,0.874],[0.797,0.943],[0.647,0.983],[0.48,1.019],[0.362,1.04],[0.173,1.057],[-0.074,1.066],[-0.272,1.059],[-0.472,1.044],[-0.698,1.023],[-0.902,0.999]];
const H=curve([[T,.79],[-2.1,.895],[-1.6,.975],...OWNER_UPPER_FRONT,[N,.362]]);
const DECK=z=>Math.min(DECK0(z),H(z));
const CW=curve([[T,.32],[-1.7,.38],[-1.15,.50],[-.78,.64],[-.4,.735],[.18,.745],[ST,.735],[.82,.705],[SB,.65],[1.48,.57],[N,.49]]);
// Rear opening: signed targets from earlier explicitly bounded pass. Preserve later unedited controls as non-approvals.
// Separate arch from floor and retain a 3 mm radial clearance to the nominal tyre.
const OWNER_REAR_ARCH=[[-0.88,0.345],[-0.929,0.462],[-1.213,0.709],[-1.497,0.707],[-1.677,0.498]];
const REAR_ARCH=curve([[-1.86,YB(-1.86)],...OWNER_REAR_ARCH,[-.84,YB(-.84)]]);
const rearTyreTop=z=>{const q=Math.abs(z-ZR);return q<.35545+.003?.35545+Math.sqrt((.35545+.003)**2-q*q):0;};
const FRONT_ARCH=curve([[.93,YB(.93)],...OWNER_FRONT_ARCH,[1.789,YB(1.789)]]);
const frontTyreTop=z=>{const q=Math.abs(z-ZF),r=.3305;return q<r+.003?r+Math.sqrt((r+.003)**2-q*q):0;};
const arch=z=>{if(z>=-1.86&&z<=-.84)return Math.max(REAR_ARCH(z),rearTyreTop(z));return Math.max(z>=.93&&z<=1.789?FRONT_ARCH(z):0,frontTyreTop(z));};
const lerp=(a,b,t)=>a+(b-a)*t,run=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));
const intake=[[-.87,.72],[-.97,.68],[-.83,.43],[-.69,.405],[.49,.58],[-.62,.715]];
// The NACA intake is a continuous, section-aligned depression. Its triangular floor
// and return walls share the same longitudinal stations as the surrounding body.
const IL=curve([[-.95,.59],[-.915,.465],[-.78,.412],[-.55,.435],[.44,.578],[.50,.581]]),IH=curve([[-.95,.59],[-.915,.69],[-.78,.728],[-.55,.708],[.44,.585],[.50,.581]]);
function section(z){const w=W(z),bottom=Math.max(YB(z),arch(z)),belt=Math.max(BELT(z),bottom+.045),d=DECK(z),h=Math.max(H(z),d),cw=Math.min(CW(z),w-.14);const a=[w-.058,bottom],c=[w-.025,belt],e=[cw,d],f=[cw*.78,lerp(d,h,.92)],g=[0,h];const mid=(p,q,dx=0,dy=0)=>[(p[0]+q[0])/2+dx,(p[1]+q[1])/2+dy];const outer=y=>lerp(a[0],c[0],(y-bottom)/(belt-bottom))+.045*Math.sin(PI*(y-bottom)/(belt-bottom));let active=z>-.95&&z<.50;let l=active?Math.max(bottom+.008,Math.min(belt-.019,IL(z))):lerp(bottom,belt,.34),u=active?Math.min(belt-.006,Math.max(l+.003,IH(z))):lerp(bottom,belt,.67);let dep=active?.105*Math.min(1,(z+.95)/.07,(.50-z)/.23):0;if(u-l<.022)dep*=Math.max(0,(u-l)/.022);const lo=[outer(l),l],li=[outer(l+.003)-dep,l+.003],ui=[outer(u-.003)-dep,u-.003],up=[outer(u),u];return [arc2('lower',7,a,mid(a,lo,.008),lo),arc2('ductLow',3,lo,mid(lo,li),li),arc2('ductFloor',7,li,mid(li,ui,.002),ui),arc2('ductHigh',3,ui,mid(ui,up),up),arc2('shoulder',6,up,mid(up,c,.006),c),arc2('ledge',9,c,mid(c,e,0,-.003),e),arc2('side',12,e,mid(e,f,.008,.003),f),arc2('roof',12,f,mid(f,g,0,.009*Math.min(1,(h-d)/.16)),g)];}
function makeSkin(){let zs=[...OWNER_UPPER_FRONT.map(p=>p[0]),...OWNER_REAR_ARCH.map(p=>p[0]),...OWNER_LOWER_NOSE.map(p=>p[0]),...OWNER_FRONT_ARCH.map(p=>p[0]),.93,1.789,-1.86,-.84,T,N,DB,DF,ST,SB,-.80,-.18,-2.10,-.95,-.915,-.78,-.55,.44,.50];for(let z=T;z<N;z+=DETAIL.low?.035:.018)zs.push(z);for(const [c,a] of [[ZF,.363],[ZR,.388]])for(let i=0;i<=38;i++)zs.push(c-a*Math.cos(i*PI/38));return loft({section,yb:YB,zs,wellX:.60,front:.025,rear:.015,pick:(id,z,y,x)=>{let moving=z<DF&&z>DB; if(id==='roof'&&z>ST&&z<SB)return 'screen';if(id==='side'&&z>ST&&z<SB&&z>=DF)return 'screen';if(id==='side'&&z<DF&&z>-.80&&y>DECK(z)+.021)return moving?'doorGlass':'quarter';if(z>-.95&&z<.50&&id==='ductFloor')return moving?'ductDoor':'ductFixed';if(z>-.95&&z<.50&&(id==='ductLow'||id==='ductHigh'))return moving?'ductWallDoor':'ductWallFixed';if(moving&&id!=='roof')return 'doorPaint';if(z<-.95&&z>-2.10&&x<.32&&(id==='side'||id==='roof'))return 'engine';return 'paint';}});}
// Construct small shaped component meshes, not box-built body panels.
function mesh(P,I,uv){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));g.setIndex(I);g.computeVertexNormals();return g;}
function patch(fn,n=12,k=5){const p=[],i=[],uv=[];for(let j=0;j<=k;j++)for(let l=0;l<=n;l++){p.push(fn(l/n,j/k));uv.push([l/n,j/k]);if(j<k&&l<n){let a=j*(n+1)+l;i.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}}return mesh(p,i,uv);}
function poly(p){const i=[];for(let a=1;a<p.length-1;a++)i.push(0,a,a+1);return mesh(p,i);}
function half(g,sd,move=0){const p=g.attributes.position,n=g.attributes.normal,ix=g.index?.array||Array.from({length:p.count},(_,i)=>i),out=[],norm=[];for(let i=0;i<ix.length;i+=3){const ids=[ix[i],ix[i+1],ix[i+2]];if(sd*ids.reduce((s,j)=>s+p.getX(j),0)<0)continue;for(const j of ids){out.push(p.getX(j)-sd*move,p.getY(j),p.getZ(j));if(n)norm.push(n.getX(j),n.getY(j),n.getZ(j));}}const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(out,3));if(n)r.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));else r.computeVertexNormals();return r;}
function tex(title){return canvasTex(512,256,(g,w,h)=>{g.fillStyle='#0b1014';g.fillRect(0,0,w,h);g.fillStyle='#f0f2f4';g.font='bold 34px Arial';g.textAlign='center';g.fillText(title,w/2,44);g.font='bold 76px Arial';g.fillText(title==='STRADA'?'0':'COUNTACH',w/2,140);g.font='22px Arial';g.fillText(title==='STRADA'?'km/h     N     V12':'MEDIA   VEHICLE   CLIMATE',w/2,206);g.strokeStyle='#ac2929';g.lineWidth=6;g.strokeRect(18,68,w-36,94);});}
function wheel(M,K,r,w,R){const g=new THREE.Group(),h=w/2,face=h-.017,alloy=phys({color:0x24262a,metalness:.77,roughness:.23,clearcoat:.6}),edge=phys({color:0x777a7e,metalness:.85,roughness:.24}),ceramic=phys({color:0x535456,metalness:.35,roughness:.64});const profile=[[-h*.8,R],[-h*.98,R+.012],[-h,r-.033],[-h*.96,r-.014],[-h*.79,r-.003],[-h*.42,r],[h*.42,r],[h*.79,r-.003],[h*.96,r-.014],[h,r-.033],[h*.98,R+.012],[h*.8,R]];const T=tyreParts(profile);K.add(T.carcass,M.rubber,0,0,0,g);
const lathe=(pts,m)=>K.add(new THREE.LatheGeometry(pts.map(p=>V2(...p)),72).rotateZ(-PI/2),m,0,0,0,g);lathe([[R,-h*.8],[R,face-.01],[R+.006,face],[R-.006,face+.004],[R-.015,face-.013],[R-.022,-h*.65]],alloy);K.torus(R-.009,.003,edge,face,0,0,'x',g,72);K.cyl(R*.84,R*.84,.026,ceramic,face-.065,0,0,'x',64,g);for(let j=0;j<30;j++){const a=j*2*PI/30;for(const rr of [.66,.78])K.cyl(.003,.003,.002,M.dark,face-.05,R*rr*Math.cos(a),R*rr*Math.sin(a),'x',6,g);}
// Five paired, angular telephone-dial openings with machined edges.
for(let j=0;j<5;j++){const a=j*2*PI/5;const at=(rr,b,x)=>[x,rr*Math.cos(a+b),rr*Math.sin(a+b)];const p=[at(.049,-.27,face),at(R*.55,-.27,face-.01),at(R*.94,-.34,face-.002),at(R*.97,-.22,face),at(R*.81,.0,face),at(R*.97,.22,face),at(R*.94,.34,face-.002),at(R*.55,.27,face-.01),at(.049,.27,face)];K.add(mesh(p,[0,1,4,1,2,3,1,3,4,0,4,8,4,7,8,4,5,6,4,6,7]),alloy,0,0,0,g);for(const b of [-1,1])K.tube([at(.061,b*.16,face+.002),at(R*.55,b*.18,face+.002),at(R*.94,b*.34,face+.002)],.003,edge,{par:g,cap:false,bend:.009});}K.cyl(.059,.059,.027,alloy,face-.006,0,0,'x',48,g);K.cyl(.027,.027,.009,M.black,face+.011,0,0,'x',32,g);K.torus(.024,.002,phys({color:0xb7a26a,metalness:.7}),face+.017,0,0,'x',g,40);for(let j=0;j<5;j++){let a=j*2*PI/5;K.cyl(.007,.007,.009,M.alloy,face+.012,.041*Math.cos(a),.041*Math.sin(a),'x',10,g);}return g;}
export function build(M,{paint='white'}={}){const K=makeKit(M),{add,box,cyl,torus,tube}=K,S=makeSkin();const palette={white:0xf9f8f5,matte_white:0xf9f8f5,matte_graphite:0x42464b,matte_silver:0xadb1b5,matte_red:0x9b292b};const matte=paint!=='white';const body=phys({color:palette[paint]??palette.white,metalness:matte?.10:.14,roughness:matte?.68:.40,clearcoat:matte?.14:.55,clearcoatRoughness:matte?.62:.30,envMapIntensity:matte?.65:.88});const carbon=phys({color:0x17191d,metalness:.25,roughness:.32,clearcoat:.7}),black=phys({color:0x090b0d,roughness:.43}),glass=M.glass=phys({color:0x23333d,metalness:.10,roughness:.08,clearcoat:1,transparent:true,opacity:.48,depthWrite:false}),red=phys({color:0x961d21,roughness:.72}),leather=phys({color:0x18191b,roughness:.79}),led=phys({color:0xeafaff,emissive:0xdcefff,emissiveIntensity:.75,roughness:.2}),tailLED=phys({color:0xe51620,emissive:0xe6171b,emissiveIntensity:1.2,roughness:.2});
const doors=[1,-1].map(sd=>{let pivot=new THREE.Group(),content=new THREE.Group();pivot.position.set(sd*.78,.63,DF);content.position.set(-sd*.78,-.63,-DF);pivot.add(content);K.root.add(pivot);return {sd,pivot,content};});const setDoors=(l=0,r=l)=>doors.forEach((d,i)=>d.pivot.rotation.x=Math.max(0,Math.min(1,i?r:l))*1.28);
const gl=(g,par)=>{if(!g||!g.attributes.position.count)return;const a=add(g,glass,0,0,0,par);a.castShadow=false;a.renderOrder=2;};
for(const [key,g] of Object.entries(S.geo)){if(key==='doorPaint'||key==='doorGlass'||key==='ductDoor'||key==='ductWallDoor'){for(const d of doors){const h=half(g,d.sd);if(key==='doorGlass')gl(h,d.content);else add(h,key==='ductDoor'||key==='ductWallDoor'?black:body,0,0,0,d.content);}}else if(key==='screen'||key==='quarter'||key==='engine')gl(g);else if(key==='ductFixed'||key==='ductWallFixed'){add(g,black);}else add(g,key==='under'?carbon:body);}
const line=(p,r=.003,m=black,par)=>tube(p,r,m,{par,cap:false,bend:.008});const side=(sd,z,y,o=0)=>[sd*(S.sideX(z,y)+o),y,z];const top=(x,z,o=0)=>[x,S.topY(z,x)+o,z];
const surface=(fn,m,par,n=16,k=6)=>add(patch(fn,n,k),m,0,0,0,par);
// Front fascia derived from the actual loft's terminal cross-section, rather than
// unconstrained planar pieces. Use the same ring that loft() closes at N.
// This fixes unsupported fascia vertices; exact styling still needs photo QA.
const endRing=[[0,YB(N)],[.60,YB(N)],...section(N).flatMap(row=>row.pts)];
const endMin=YB(N),endMax=Math.max(...endRing.map(p=>p[1]));
const frontWidth=y=>{let w=0;for(let i=1;i<endRing.length;i++){const a=endRing[i-1],b=endRing[i];if(a[1]===b[1]){if(Math.abs(y-a[1])<1e-8)w=Math.max(w,a[0],b[0]);continue;}if((a[1]-y)*(b[1]-y)<=0)w=Math.max(w,lerp(a[0],b[0],(y-a[1])/(b[1]-a[1])));}return w;};
const noseSurface=(x,y,o=.003)=>{const yy=Math.max(endMin+.004,Math.min(endMax-.004,y)),w=Math.max(0,frontWidth(yy)-.005),xx=Math.max(-w,Math.min(w,x));return [xx,yy,S.noseZ(xx,yy)+o];};
const fascia=(u,v)=>noseSurface(lerp(-.85,.85,u),lerp(.235,.302,v),.003);surface(fascia,black,undefined,52,5);
for(const sd of [-1,1]){
 const vent=(u,v,o=.006)=>noseSurface(sd*lerp(lerp(.58,.64,v),lerp(.89,.86,v),u),lerp(.17,.25,v),o);
 surface((u,v)=>vent(u,v),black,undefined,20,8);
 const p=[...run(0,1,12).map(u=>vent(u,0,.008)),...run(0,1,8).map(v=>vent(1,v,.008)),...run(1,0,12).map(u=>vent(u,1,.008)),...run(1,0,8).map(v=>vent(0,v,.008))];line(p.concat([p[0]]),.004,carbon);
}
// Splitter remains a separate mechanical surface but its planform tapers
// to the actual end-ring width instead of projecting beyond the nose corners.
surface((u,v)=>{const x=lerp(-1,1,u)*Math.min(.89,frontWidth(endMin+.012)),z=N-.21+.235*v;return [x,.118+.012*Math.abs(x),z-.08*Math.pow(Math.abs(x)/.89,3)];},carbon,undefined,36,6);
surface((u,v)=>noseSurface(lerp(-.52,.52,u),lerp(.158,.229,v),.005),black,undefined,28,5);
for(let j=0;j<3;j++){const y=.17+j*.019;line(run(-.47,.47,16).map(x=>noseSurface(x,y,.008)),.003,M.iron);}
// angular lens pockets, LED bar and internal projector arrays on front deck.
for(const sd of [-1,1]){const lamp=(u,v,o=.006)=>{const x=sd*lerp(.55,.88,u),z=lerp(1.91,2.03,v)-.08*u;return top(x,z,o);};surface((u,v)=>lamp(u,v),black,undefined,22,8);surface((u,v)=>lamp(.055+.89*u,.71+.18*v,.011),led,undefined,22,3);for(let j=0;j<5;j++){surface((u,v)=>lamp(.09+j*.16+.10*u,.15+.39*v,.012),phys({color:0x9ba7ae,metalness:.65,roughness:.13}),undefined,4,3);}line(run(0,1,20).map(u=>lamp(u,0,.009)),.003,carbon);
line(run(1.18,2.03,30).map(z=>top(sd*(.49+.03*(z-1.13)),z,.002)),.0017,black);
// windshield seals, roofline and four shoulder gills
line(run(ST,SB,32).map(z=>top(sd*(CW(z)*.97),z,.004)),.006,carbon);
line(run(ST,DF,28).map(z=>top(sd*CW(z)*.79,z,.004)),.012,body,doors[sd===1?0:1].content);
line(run(DB+.02,ST,24).map(z=>top(sd*CW(z)*.79,z,.004)),.007,carbon,doors[sd===1?0:1].content);
for(let j=0;j<4;j++){let z=-.79-j*.085;surface((u,v)=>{const zz=z-.035*u-.018*v,x=sd*lerp(.64,.83,v);return top(x,zz,.005);},black,undefined,5,10);}
const d=doors[sd===1?0:1].content;line(run(DB+.007,DF-.007,28).map(z=>side(sd,z,.27,.002)),.003,black,d);line(run(.29,.64,14).map(y=>side(sd,DF-.006,y,.003)),.0028,black,d);line(run(.29,.74,18).map(y=>side(sd,DB+.007,y,.003)),.0028,black,d);
// rocker blade and carbon wheel-arch trim
surface((u,v)=>{let z=lerp(-.91,.92,u);return side(sd,z,lerp(.126,.206,v),.006);},carbon,undefined,48,4);
line(run(.97,1.771,96).map(z=>side(sd,z,Math.max(YB(z),arch(z))+.005,.002)),.0035,carbon);line(run(-1.84,-.86,96).map(z=>side(sd,z,Math.max(YB(z),arch(z))+.005,.002)),.0035,carbon);
// door mirror, flush handle, inner panel and aperture gasket
const mx=sd*.91;box(.14,.065,.16,carbon,mx,.755,.79,.025,d);line([[sd*.78,.69,.84],[mx,.745,.8]],.012,carbon,d);surface((u,v)=>[mx+lerp(-.053,.053,u),lerp(.736,.779,v),.704],M.chrome,d,5,4);
box(.014,.021,.12,carbon,sd*(S.sideX(-.48,.73)+.006),.73,-.48,.006,d);
surface((u,v)=>{const z=lerp(DB+.03,DF-.04,u),y=lerp(.30,.63,v);return side(sd,z,y,-.07);},leather,d,22,8);surface((u,v)=>{const z=lerp(-.57,.68,u),y=lerp(.39,.52,v);return side(sd,z,y,-.078);},red,d,18,4);line([side(sd,-.1,.53,-.085),side(sd,.45,.55,-.085)],.012,carbon,d);
line([side(sd,DB,.64,-.06),side(sd,DB,.25,-.06),side(sd,DF,.25,-.06),side(sd,DF,.64,-.06)],.014,black);
// red calipers fixed to the chassis, behind wheel spokes
for(const [z,x,r] of [[ZF,.892,.3305],[ZR,.8545,.35545]])box(.055,.135,.075,red,sd*(x+.054),r+.06,z-.135,.019);
}
for(const z of [ST,SB])line(run(-CW(z)*.97,CW(z)*.97,42).map(x=>top(x,z,.005)),.008,carbon);line([top(-.39,1.085,.012),top(.12,.99,.012),top(.45,.89,.012)],.006,carbon);
surface((u,v)=>{const z=lerp(-.58,.10,v),x=lerp(-.22,.22,u)*(1-.08*v);return top(x,z,.0025);},glass,undefined,20,28);
// recessed engine glass and black louvered cover, visible intake banks.
for(const sd of [-1,1]){box(.24,.12,.80,carbon,sd*.18,.72,-1.55,.03);for(let i=0;i<6;i++)cyl(.038,.038,.065,M.alloy,sd*.18,.735,-1.12-i*.12,'y',18);}
for(let j=0;j<7;j++){const z=-1.04-j*.144;surface((u,v)=>{const x=lerp(-.325,.325,u),zz=z-.056*v;return top(x,zz,.008+.019*v);},carbon,undefined,20,4);}
// tail panel, six thin hexagonal light rings, recessed black exhaust recess and four outlets.
const rear=(x,y,o=.008)=>[x,y,S.tailZ(x,y)-o];surface((u,v)=>rear(lerp(-.93,.93,u),lerp(.57,.724,v)),black,undefined,48,8);
for(const sd of [-1,1])for(let j=0;j<3;j++){const x=sd*(.47+j*.165),y=.65;const ring=run(0,2*PI,6).map(a=>rear(x+.064*Math.cos(a),y+.036*Math.sin(a),.018));line(ring,.009,tailLED);}
// Black lower trapezoid and angular side vents, following the actual cap surface.
const tailTrap=(u,v)=>rear(lerp(-1,1,u)*lerp(.56,.36,v),lerp(.30,.565,v),.009);surface(tailTrap,carbon,undefined,32,10);
for(const sd of [-1,1]){const p=[[.54,.37],[.90,.37],[.89,.48],[.65,.50]].map(([x,y])=>rear(sd*x,y,.009));add(poly(p),black);for(let j=0;j<4;j++){const y=.385+j*.022;line([rear(sd*.65,y,.014),rear(sd*.875,y,.014)],.003,M.iron);}}
// Four hollow, metallic exhaust outlets, tips outside the lower black panel.
for(const sd of [-1,1])for(let j=0;j<2;j++){const x=sd*(.115+j*.139),y=.342,z=S.tailZ(x,y)-.015;const pipe=(u,v)=>{const a=u*2*PI,r=.055-.008*v;return [x+r*Math.cos(a),y+r*Math.sin(a),z+.035*v];};surface(pipe,M.iron,undefined,40,5);torus(.055,.005,M.iron,x,y,z,'z',K.root,48);cyl(.046,.046,.004,M.dark,x,y,z+.035,'z',36);}
surface((u,v)=>{const x=lerp(-.94,.94,u)*lerp(1,.86,v);return [x,lerp(.115,.29,v),lerp(-2.04,T-.004,v)];},carbon,undefined,30,10);for(const x of [-.68,-.44,-.20,.20,.44,.68])add(poly([[x,.115,-2.02],[x,.125,T-.006],[x,.276,T-.006],[x,.16,-2.14]]),carbon);
for(let j=0;j<6;j++){const y=.425+j*.019;line([rear(-.30,y,.013),rear(.30,y,.013)],.0025,M.iron);}
// Badges and nameplates: procedural canvas textures.
const label=(text,w=512)=>canvasTex(w,96,(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle='#d6d3c9';g.textAlign='center';g.font='italic bold 57px Arial';g.fillText(text,W/2,65);});
const decal=(t)=>phys({map:label(t),transparent:true,roughness:.48,depthWrite:false});surface((u,v)=>rear(lerp(-.31,.31,u),lerp(.625,.68,v),.020),decal('Lamborghini'),undefined,16,3);surface((u,v)=>rear(lerp(-.21,.21,u),lerp(.445,.53,v),.021),decal('countach'),undefined,12,3);surface((u,v)=>top(lerp(-.034,.034,u),lerp(2.05,2.13,v),.006),phys({color:0x151616,metalness:.3}),undefined,4,4);
// Cabin tub, sculpted red/black seats, actual display textures and steering controls.
box(1.42,.03,1.68,carbon,0,.17,.02,.018);box(1.4,.54,.06,leather,0,.44,-.69,.023);box(.20,.25,1.22,carbon,0,.31,.03,.035);
for(const sd of [-1,1]){const x=sd*.38;box(.42,.11,.46,red,x,.265,-.05,.045);for(const s of [-1,1])box(.073,.13,.43,leather,x+s*.19,.31,-.05,.032);const seat=new THREE.Group();seat.position.set(x,.29,-.29);seat.rotation.x=-.20;K.root.add(seat);box(.42,.55,.095,red,0,.25,0,.05,seat);for(const s of [-1,1])box(.065,.43,.14,leather,s*.185,.24,.018,.028,seat);box(.25,.17,.10,red,0,.58,-.015,.044,seat);for(let j=0;j<4;j++)line([[-.13,.10+j*.095,.051],[.13,.10+j*.095,.051]],.0016,leather,seat);}
box(1.36,.12,.37,leather,0,.585,.79,.044);box(1.23,.045,.25,red,0,.56,.58,.015);box(.37,.105,.15,carbon,.38,.67,.68,.03);const scr=phys({map:tex('STRADA'),roughness:.24,emissive:0x333333});add(new THREE.PlaneGeometry(.33,.079).rotateY(PI),scr,.38,.675,.598);box(.20,.23,.055,carbon,0,.49,.53,.016);add(new THREE.PlaneGeometry(.168,.205).rotateY(PI),phys({map:tex('INFOTAINMENT'),roughness:.26}),0,.49,.499);
for(const x of [-.57,-.17,.17,.57]){box(.12,.038,.025,carbon,x,.601,.59,.006);for(let i=0;i<3;i++)box(.108,.003,.004,M.iron,x,.589+i*.01,.575,.001);}
const steer=new THREE.Group();steer.position.set(.38,.555,.36);steer.rotation.x=.20;K.root.add(steer);torus(.158,.017,leather,0,0,0,'z',steer,64);for(const a of [0,PI,PI*1.5]){const g=new THREE.Group();g.rotation.z=a;steer.add(g);box(.11,.043,.025,carbon,.09,0,0,.009,g);}cyl(.061,.057,.032,leather,0,0,-.008,'z',40,steer);cyl(.022,.022,.004,phys({color:0xc3a36b,metalness:.6}),0,0,-.028,'z',20,steer);for(const sd of [-1,1])box(.025,.105,.012,M.alloy,sd*.13,.015,.034,.005,steer);box(.06,.035,.11,carbon,0,.455,.20,.012);box(.034,.015,.04,red,0,.48,.22,.004);
for(const x of [.31,.43])box(.052,.105,.018,M.alloy,x,.26,.91,.005).rotation.x=-.35;
const wheels=[];for(const [z,x,t,front] of [[ZF,.892,TARGET.frontTyre,true],[ZR,.8545,TARGET.rearTyre,false]]){const of=wheel(M,K,t[1],t[0],t[2]);for(const sd of [1,-1]){const node=of.clone();node.position.set(sd*x,t[1],z);if(sd<0)node.rotation.y=PI;K.root.add(node);wheels.push({node,of,front,r:t[1]});}}
return {root:K.root,wheels,steer,doors,setDoors,cockpit:{eye:[.38,.955,-.21],look:[.38,.72,4],fov:73},name:'Lamborghini Countach LPI 800-4',sub:'2022 · '+paint+' / red and black · roof alignment candidate',length:TARGET.length,height:TARGET.height,centre:.56,road:true};}
