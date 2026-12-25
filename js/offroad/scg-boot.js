// SCG Boot R05: exact standalone pilot geometry adapted to the game builder interface.
// Isolated candidate only. No roster, production, physics or fidelity approval implied.
import * as T from 'three';
import {makeKit,phys,tyreParts,DETAIL,curve,arc2,loft} from './kit.js';
export function build(M,{paint='red'}={}){
 const full=!DETAIL.low,K=makeKit(M),root=K.root;
const red=phys({color:0xb91d19,metalness:.22,roughness:.29,clearcoat:.8,clearcoatRoughness:.18}), black=phys({color:0x262a2d,roughness:.58}), steel=phys({color:0x53595b,metalness:.7,roughness:.38}), rubber=phys({color:0x292826,roughness:.91,map:M.rubber.map}), rim=phys({color:0x24282c,metalness:.5,roughness:.44}), glass=phys({color:0x7a9da9,transparent:true,opacity:.26,depthWrite:false,roughness:.075,side:T.DoubleSide,clearcoat:1}), lamp=phys({color:0xdadfe0,metalness:.1,roughness:.22}), tail=phys({color:0x990e0c,roughness:.25});
const wb=2.946,zf=wb/2,zr=-wb/2,R=.4699,track=1.815,half=track/2,outer=1.0665;
const box=(w,h,d,m,x,y,z,r=.02,p)=>K.box(w,h,d,m,x,y,z,r,p);
const tube=(pts,r,m)=>K.tube(pts,r,m,{bend:.045});
function slab(points,thick,x,m){const sh=new T.Shape();points.forEach(([z,y],i)=>i?sh.lineTo(-z,y):sh.moveTo(-z,y));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:thick,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,steps:1});g.rotateY(Math.PI/2);g.translate(x-thick/2,0,0);return K.add(g,m);}
function quad(a,b,c,d,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();return K.add(g,m);}
box(1.18,.15,3.35,black,0,.43,0,.035);
// Cross-sections via the same shared loft used by 917K/T.50/Morris.
// Provisional red two-door road Boot, manufacturer 2020 NHTSA side photo; axle positions retained.
const w=curve([[-1.23,.63],[-1.08,.72],[-.72,.773],[-.25,.785],[.35,.775],[.74,.744],[1.02,.65],[1.4,.54],[1.68,.44],[1.89,.40]]),bot=curve([[-1.23,.67],[-1.05,.58],[-.72,.43],[-.40,.40],[.35,.41],[.70,.45],[1.02,.58],[1.68,.59],[1.89,.64]]),crest=curve([[-1.23,1.04],[-.9,1.05],[.35,1.06],[.74,1.085],[1.02,1.08],[1.4,.98],[1.68,.82],[1.89,.73]]);
const section=z=>{let x=w(z),b=bot(z),h=crest(z),n=full?16:8;return [arc2('sill',n,[x*.78,b],[x*.99,b+.015],[x,b+.12]),arc2('side',n,[x,b+.12],[x*1.01,b+(h-b)*.58],[x*.95,h-.065]),arc2('shoulder',n,[x*.95,h-.065],[x*.89,h-.012],[x*.73,h-.005]),arc2('deck',n,[x*.73,h-.005],[x*.37,h+.004],[0,h])];};
const body=loft({section,yb:bot,zs:[...Array.from({length:full?113:57},(_,i)=>-1.23+3.12*i/(full?112:56)),-1.08,.74,-.72,-.25,.35,1.02,1.4,1.68],wellX:.35,front:.025,rear:.020,pick:(id,z,y,x)=>id==='deck'&&z<.74&&z>-1.08?'opening':'paint'});for(const [id,g] of Object.entries(body.geo)){if(id==='opening')g.dispose();else K.add(g,id==='under'?black:red);}
// Smooth sectional hood, the short central red cowl falls into a dark nose between independent wings.
// R05: Manx-style shared longitudinal sections, tangent-continuous crown, explicit endpoints.
function skin(stations,mat){
 const v=[],idx=[],N=full?32:20,keys=stations.map(p=>p[0]),start=keys[0],end=keys.at(-1);
 const rings=[...new Set([...keys,...Array.from({length:full?65:33},(_,i)=>start+(end-start)*i/(full?64:32))].map(z=>+z.toFixed(6)))].sort((a,b)=>a-b);
 const width=curve(stations.map(p=>[p[0],p[1]])),edge=curve(stations.map(p=>[p[0],p[2]])),top=curve(stations.map(p=>[p[0],p[3]]));
 for(const z of rings)for(let i=0;i<=N;i++){const u=i/N*2-1;v.push(u*width(z),edge(z)+(top(z)-edge(z))*Math.pow(1-u*u,2),z);}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return K.add(g,mat);
}
// Start the black nose at the red shell's forward termination. Match its upper cross-section
// rather than burying a second panel under the bonnet.
skin([[1.89,.40,.645,.73],[2.03,.43,.53,.63],[2.20,.40,.45,.52]],black);
box(1.25,.39,.89,black,0,.80,-1.49,.055);
for(const s of [-1,1]){
// Door skin shares the continuous body surface. Fine perimeter seam follows its section.
const sx=(z,y)=>s*(body.sideX(z,y)+.003);const doorPoints=[[.52,1.035],[.49,.84],[.47,.62],[.45,.46],[.25,.435],[-.15,.435],[-.51,.46],[-.63,.51],[-.65,.72],[-.60,.91],[-.55,1.035]];tube(doorPoints.map(([z,y])=>[sx(z,y),y,z]),.004,black);box(.023,.092,.07,black,sx(-.49,.965),.965,-.49,.009);
tube([[s*.75,.46,-.91],[s*.80,.40,-.60],[s*.80,.40,.55],[s*.73,.48,.91]],.031,black);
for(const z of [zf,zr]){
// R05: continuous molded fender, using the Manx lesson that every arch surface
// shares axle-registered rings and exact seams. Keep Boot-specific asymmetric shape.
const front=z===zf,n=full?64:40,across=full?18:12;
const tireClear=R+.047;
const point=(a,u,inside=false)=>{
 const x=.675+(outer-.675)*u,c=Math.cos(a),h=Math.sin(a);
 const shape=front&&c>0?1+.09*c*c:1;
 // Smooth outward crown, with a modest rolled edge; minimum underside radius exceeds tyre radius.
 const r=tireClear+.013+.045*Math.sin(Math.PI*u)**2+.012*(1-u)+(inside?0:.019);
 return [s*x,R+r*h,z+r*c*shape];
};
const verts=[],ix=[],stride=across+1,layer=(n+1)*stride;
for(const inner of [false,true])for(let i=0;i<=n;i++){const a=-.08+(Math.PI+.16)*i/n;for(let j=0;j<=across;j++)verts.push(...point(a,j/across,inner));}
const q=(a,b,c,d,flip=false)=>{if((s<0)!==flip)ix.push(a,c,b,a,d,c);else ix.push(a,b,c,a,c,d);};
for(let i=0;i<n;i++)for(let j=0;j<across;j++){let a=i*stride+j,b=a+1,c=a+stride+1,d=a+stride;q(a,b,c,d);q(a+layer,b+layer,c+layer,d+layer,true);}
for(let i=0;i<n;i++){let a=i*stride,b=a+stride;q(a,b,b+layer,a+layer);a+=across;b+=across;q(a,a+layer,b+layer,b);}
for(let j=0;j<across;j++){let a=j,b=j+1;q(a,a+layer,b+layer,b);a+=n*stride;b+=n*stride;q(a,b,b+layer,a+layer);}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(ix);g.computeVertexNormals();K.add(g,black);
// Inner bridge follows the crown and joins the existing coachwork where their envelopes overlap.
// Retain exposed suspension ahead of and behind the tub.
const joinV=[],joinI=[];for(let i=0;i<=n;i++){
 const a=-.08+(Math.PI+.16)*i/n,p=point(a,0),zz=p[2],yy=p[1];
 const side=zz>=-1.23&&zz<=1.89?Math.min(.675,Math.max(.36,body.sideX(zz,Math.min(crest(zz)-.012,Math.max(bot(zz)+.025,yy))))):.60;
 joinV.push(...p,s*side,yy-.026,zz);
 if(i<n){const k=i*2;if(s>0)joinI.push(k,k+2,k+1,k+1,k+2,k+3);else joinI.push(k,k+1,k+2,k+1,k+3,k+2);}
}
const bridge=new T.BufferGeometry();bridge.setAttribute('position',new T.Float32BufferAttribute(joinV,3));bridge.setIndex(joinI);bridge.computeVertexNormals();K.add(bridge,black);
for(const end of [-1,1])tube([[s*.72,.48,z+end*.54],[s*.94,.48,z+end*.58],[s*1.04,.49,z+end*.53]],.018,steel);
}
tube([[s*.69,1.085,.74],[s*.63,1.62,.365],[s*.63,1.62,-.90],[s*.70,1.055,-1.19]],.033,black);
tube([[s*.63,1.62,-.90],[s*.68,1.17,-1.72],[s*.68,.91,-1.92]],.038,black);
tube([[s*.70,1.16,.58],[s*.82,1.16,.58]],.017,steel);box(.15,.085,.10,black,s*.86,1.16,.58,.024);
box(.09,.046,.082,phys({color:0xd78b16,roughness:.35}),s*.96,.72,1.99,.01);
for(const z of [zf,zr]){tube([[s*.32,.53,z-.17],[s*.68,.48,z],[s*.39,.70,z+.18]],.027,steel);// Dual-shock assembly: coil-over plus adjacent bypass; visible under the wing.
for(const dz of [-.10,.10]){const a=new T.Vector3(s*.48,.89,z+dz),b=new T.Vector3(s*.76,.51,z+dz),d=b.clone().sub(a),len=d.length(),mid=a.clone().add(b).multiplyScalar(.5);const sh=K.cyl(.031,.031,len,steel,mid.x,mid.y,mid.z,'y',16);sh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());if(dz<0){const pts=[],axis=d.clone().normalize(),u=new T.Vector3(0,0,1),v=axis.clone().cross(u).normalize();for(let i=0;i<=96;i++){const t=i/96,ang=t*Math.PI*16,p=a.clone().addScaledVector(d,.12+.76*t).addScaledVector(u,.049*Math.cos(ang)).addScaledVector(v,.049*Math.sin(ang));pts.push(p.toArray());}tube(pts,.009,steel);}}}
}
quad([-.63,1.62,.365],[.63,1.62,.365],[.69,1.085,.74],[-.69,1.085,.74],glass);
const pillar=phys({color:0x24282b,roughness:.54,side:T.DoubleSide});
for(const sd of [-1,1]){const p=(x,y,z)=>[sd*x,y,z];quad(p(.63,1.62,.365),p(.63,1.62,-.47),p(.69,1.065,-.55),p(.69,1.085,.74),glass);quad(p(.63,1.62,-.47),p(.63,1.62,-.90),p(.70,1.055,-1.19),p(.69,1.065,-.55),pillar);tube([p(.63,1.62,-.47),p(.69,1.065,-.55)],.022,black);for(let j=0;j<3;j++)K.cyl(.020,.020,.006,steel,sd*.676,1.21+j*.095,-.79,'x',12);}
const rw=curve([[-.93,.60],[-.75,.665],[.12,.665],[.39,.63]]),rh=curve([[-.93,1.635],[-.60,1.652],[.12,1.657],[.39,1.635]]);
const roof=loft({section:z=>{const w=rw(z),h=rh(z);return [arc2('rim',8,[w-.025,h-.055],[w,h-.04],[w-.006,h-.019]),arc2('roof',16,[w-.006,h-.019],[w*.62,h+.006],[0,h])]},yb:z=>rh(z)-.055,zs:Array.from({length:35},(_,i)=>-.93+1.32*i/34),wellX:.30,front:.009,rear:.009,pick:()=> 'roof'});for(const g of Object.values(roof.geo))K.add(g,black);
// Compact black roof intake visible on the manufacturer red two-door, not a full-width light bar.
box(.41,.13,.26,black,0,1.69,-.72,.05);
box(1.33,.13,.22,red,0,1.11,.85,.025);
for(const x of [-.51,-.32,.32,.51]){K.cyl(.077,.077,.058,black,x,1.13,.96,'z',24);K.cyl(.063,.063,.015,lamp,x,1.13,1.00,'z',24);}
box(.81,.24,.10,black,0,.68,2.02,.055);
for(let i=0;i<3;i++){const y=.60+i*.06,w=.68-i*.04;box(w,.019,.04,steel,0,y,2.075,.005);}
tube([[-.36,.58,2.09],[-.39,.69,2.07],[-.31,.79,2.01],[.31,.79,2.01],[.39,.69,2.07],[.36,.58,2.09]],.017,steel);
skin([[1.92,.41,.40,.43],[2.12,.40,.40,.44],[2.26,.34,.48,.49]],steel);
tube([[-.94,.56,1.99],[-.91,.58,2.23],[0,.59,2.27],[.91,.58,2.23],[.94,.56,1.99]],.039,steel);
tube([[-.89,.58,-1.98],[-.83,.61,-2.25],[.83,.61,-2.25],[.89,.58,-1.98]],.045,black);
for(const s of [-1,1]){box(.21,.075,.085,tail,s*.78,.87,-1.99,.02);box(.055,.05,.09,lamp,s*.72,.86,-2.015,.01);tube([[s*.64,.58,-1.98],[s*.66,.91,-2.02],[s*.56,1.03,-1.8]],.033,steel);}
for(const s of [-1,1]){tube([[s*.43,.76,-1.23],[s*.52,1.13,-1.43],[s*.64,1.24,-1.67]],.047,steel);K.cyl(.075,.075,.56,steel,s*.65,1.24,-1.94,'z',28);K.torus(.063,.009,steel,s*.65,1.24,-2.23,'z',root,28);K.cyl(.053,.053,.008,black,s*.65,1.24,-2.226,'z',24);}
tube([[-.60,1.01,-1.95],[-.38,1.01,-1.65],[0,1.12,-1.40],[.38,1.01,-1.65],[.60,1.01,-1.95]],.032,black);
for(const x of [-.32,.32]){box(.36,.13,.42,black,x,.91,-.05,.055);const b=box(.36,.48,.13,black,x,1.17,-.26,.055);b.rotation.x=-.12;}
box(1.12,.12,.29,black,0,1.09,.61,.03);
K.torus(.125,.017,black,-.32,1.25,.48,'z');K.cyl(.048,.048,.025,black,-.32,1.25,.48,'z',20);
for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const p=box(.015,.095,.016,steel,-.32+.05*Math.sin(a),1.25+.05*Math.cos(a),.48,.004);p.rotation.z=-a;}
for(const x of [-.32,.32]){for(let i=0;i<5;i++)box(.30,.017,.018,black,x,1.08+i*.061,-.175,.006);tube([[x-.11,1.42,-.22],[x+.11,1.13,-.16],[x+.11,.95,.10]],.018,steel);}
box(.24,.13,.045,black,-.31,1.17,.53,.015);for(let i=0;i<3;i++){K.cyl(.026,.026,.012,steel,-.38+i*.065,1.18,.50,'z',16);}
box(.10,.08,.36,black,0,.97,.08,.012);tube([[0,1.0,.12],[.02,1.13,.09]],.013,steel);
const tire=tyreParts([[-.10,.23],[-.15,.27],[-.158,.37],[-.134,.43],[-.08,.45],[0,.4519],[.08,.45],[.134,.43],[.158,.37],[.15,.27],[.10,.23]]);
const blocks=[];for(let i=0;i<40;i++){let a=2*Math.PI*i/40;for(let s=0;s<2;s++){let b=a+s*.07,lo=.32+s*.18,hi=lo+.18;blocks.push(tire.block([[b,lo],[b+.095,lo+.025],[b+.12,hi],[b+.035,hi-.025]],.018,{nu:2,nv:2}));}}
const tread=tire.merge(blocks);
function wheel(x,y,z){const g=new T.Group();g.position.set(x,y,z);K.add(tire.carcass,rubber,0,0,0,g);K.add(tread,rubber,0,0,0,g);K.cyl(.216,.216,.22,rim,0,0,0,'x',40,g);for(const s of [-1,1]){K.torus(.205,.012,steel,s*.137,0,0,'x',g,48);K.cyl(.177,.177,.010,black,s*.138,0,0,'x',32,g);for(let j=0;j<8;j++){const a=j*Math.PI/4;const sp=K.box(.020,.112,.040,rim,s*.148,.118*Math.cos(a),.118*Math.sin(a),.008,g);sp.rotation.x=a;}}for(const s of [-1,1]){K.cyl(.11,.11,.025,steel,s*.123,0,0,'x',24,g);for(let i=0;i<6;i++){let a=i*Math.PI/3;K.cyl(.019,.019,.014,steel,s*.145,Math.cos(a)*.14,Math.sin(a)*.14,'x',10,g);}}return g;}
const wheelTemplate=wheel(0,0,0),wheels=[];
for(const z of [zf,zr])for(const s of [-1,1]){
 const node=wheelTemplate.clone();node.position.set(s*half,R,z);root.add(node);
 wheels.push({node,of:wheelTemplate,front:z===zf,r:R});
}
const spare=wheelTemplate.clone();spare.position.set(0,1.37,-1.45);spare.rotation.set(-.46,0,Math.PI/2);root.add(spare);

 return {root,wheels,name:'SCG BOOT',sub:'R05 · two-door · provisional',length:4.622,height:1.8,centre:.9,cockpit:{eye:[-.32,1.43,-.08],fov:76}};
}
