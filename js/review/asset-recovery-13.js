import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {baseMats} from '../offroad/kit.js';
import {build as toy} from '../offroad/toy.js';
import {weatherMaterial} from '../offroad/weathering.js';
// Isolated candidates. Metres. +Z front. No global scene, physics or route mutations.
const mat=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const steel=mat(0x4e5759,.7,.48),rust=mat(0x875037,.95,.18),wood=mat(0x70503a),cut=mat(0xb99566),concrete=mat(0x888980),dark=mat(0x292d30),white=mat(0xc5c3af),glass=mat(0x526875,.23,.2);
const neon=c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:2.1});
const box=(g,m,w,h,d,x,y,z)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
function mesh(g,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;}
function tube(g,m,a,b,r=.08,n=8){const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);const o=mesh(g,new T.CylinderGeometry(r,r,v.length(),n),m,...p.clone().add(q).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
function flatText(g,text,w,h,x,y,z,fg='#e8b56e',bg='#252a29'){const c=document.createElement('canvas');c.width=512;c.height=128;const a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,512,128);a.fillStyle=fg;a.font='bold 76px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText(text,256,64,490);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);}
function compact(root){root.updateMatrixWorld(true);const bins=new Map();root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const geo=o.geometry.clone().applyMatrix4(o.matrixWorld);const a=geo.index?geo.toNonIndexed():geo;if(geo!==a)geo.dispose();for(const k of Object.keys(a.attributes))if(!['position','normal','uv'].includes(k))a.deleteAttribute(k);if(!a.attributes.uv)a.setAttribute('uv',new T.BufferAttribute(new Float32Array(a.attributes.position.count*2),2));if(!bins.has(o.material))bins.set(o.material,[]);bins.get(o.material).push(a);});const result=new T.Group();for(const [m,gs] of bins){const merged=mergeGeometries(gs,false);if(!merged)throw Error('merge failed');mesh(result,merged,m);for(const geo of gs)geo.dispose();}root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});return result;}
export function motel(){const g=new T.Group(),pink=neon(0xff5268),blue=neon(0x37c9d9),amber=neon(0xffb749);for(const x of [-1.1,1.1]){box(g,concrete,.65,.3,.65,x,.15,0);box(g,steel,.18,4.7,.2,x,2.65,0);}box(g,dark,4.3,1.85,.25,0,4.7,0);flatText(g,'MOTEL',3.6,.93,0,4.9,.137);flatText(g,'VACANCY',2.3,.43,0,4.16,.137,'#70dad8');for(const y of [3.81,5.58])tube(g,pink,[-2.03,y,.15],[2.03,y,.15],.035);for(const x of [-2.03,2.03])tube(g,blue,[x,3.81,.15],[x,5.58,.15],.035);for(const [a,b] of [[[-1.3,3.35,.16],[1.3,3.35,.16]],[[1.3,3.35,.16],[.9,3.62,.16]],[[1.3,3.35,.16],[.9,3.08,.16]]])tube(g,amber,a,b,.05);return {root:compact(g),update(t){amber.emissiveIntensity=1.6+.5*Math.sin(t*5);}};}
export function crane(){const g=new T.Group();for(const x of [-5,5])for(const z of [-5,5]){box(g,dark,1.5,.7,1.5,x,.35,z);tube(g,steel,[x,.7,z],[x*.64,20,z],.31,4);for(let h=3;h<18;h+=4)tube(g,rust,[x*(1-h*.018),h,z],[x*(1-(h+4)*.018),h+4,-z],.09,4);}for(const z of [-5,5]){box(g,steel,8,.55,.6,0,20,z);for(const x of [-3.2,3.2])tube(g,steel,[x,20,z],[x,24,13],.24,4);}for(const x of [-3.2,3.2]){box(g,rust,.5,.6,29,x,24,4);for(let z=-9;z<17;z+=3){tube(g,steel,[x,24,z],[x,26,z+1.5],.12,4);tube(g,steel,[x,26,z+1.5],[x,24,z+3],.12,4);}box(g,steel,.4,.35,28,x,26,4);}box(g,white,2.4,2,2,3.1,22,1);box(g,glass,2,.9,.05,3.1,22.4,2.03);box(g,dark,3,.7,2,0,23.5,9);for(const x of [-1,1])tube(g,dark,[x,23.2,9],[x,8,9],.045);box(g,rust,3,.45,2,0,8,9);return {root:compact(g)};}
export function collectorCase(){const g=new T.Group();box(g,dark,1.35,.9,.045,0,.45,0);for(const x of [-.66,.66])box(g,wood,.035,.9,.15,x,.45,.06);for(let i=0;i<=5;i++)box(g,wood,1.32,.025,.17,0,.02+i*.17,.075);for(let i=1;i<4;i++)box(g,wood,.018,.85,.15,-.66+i*.33,.45,.075);return {root:compact(g)};}
export function clearing(){const g=new T.Group();let s=83;const r=()=>((s=s*16807%2147483647)/2147483647);const bark=mat(0x685139),leaf=mat(0x3b6243),soil=mat(0x9a7652);box(g,soil,26,.12,26,0,-.06,0);for(let i=0;i<36;i++){const x=(r()-.5)*24,z=(r()-.5)*24,h=.22+r()*.55,w=.2+r()*.27;const c=mesh(g,new T.CylinderGeometry(w*.8,w,h,9),bark,x,h/2,z);c.rotation.z=(r()-.5)*.12;mesh(g,new T.CircleGeometry(w*.77,12).rotateX(-Math.PI/2),cut,x,h+.007,z);if(i%4===0)tube(g,bark,[x,.25,z],[x+2+r()*2,.19,z+.7],w*.55,8);}for(let i=0;i<15;i++){const x=-12+r()*4,z=(r()-.5)*24,h=3+r()*4;mesh(g,new T.CylinderGeometry(.13,.27,h,8),bark,x,h/2,z);for(let j=0;j<3;j++)mesh(g,new T.ConeGeometry(1.4-j*.22,2.3,9),leaf,x,h*.55+j*.9,z);}return {root:compact(g)};}
export function store(){const g=new T.Group();box(g,concrete,27,.24,18,0,.12,0);box(g,white,26,5.1,17,0,2.8,0);box(g,dark,26.5,.38,17.5,0,5.5,0);box(g,steel,17,.32,3.4,0,3.7,9);for(const x of [-8,-4,0,4,8]){box(g,steel,.16,3.5,.16,x,1.8,10.5);box(g,glass,3.6,2.7,.07,x,1.6,8.53);}flatText(g,'GENERAL MERCANTILE',12,1.1,0,4.6,8.58);return {root:compact(g)};}
export function windup(){const v=toy(baseMats(),{paint:'cast'});const p=new T.Group();p.position.set(.38,.69,-.32);v.root.add(p);const k=mat(0xaa8845,.47,.62),socket=mat(0x534d40,.52,.65);mesh(v.root,new T.CylinderGeometry(.102,.102,.11,20).rotateZ(Math.PI/2),socket,.42,.69,-.32);tube(p,k,[0,0,0],[.41,0,0],.035);for(const y of [-.13,.13]){const a=mesh(p,new T.TorusGeometry(.115,.027,8,20),k,.43,y,0);a.rotation.y=Math.PI/2;}const rest=v.wheels.map(w=>w.node.quaternion.clone()),axis=new T.Vector3(1,0,0),q=new T.Quaternion();let offset=0;return {root:v.root,wheels:v.wheels,rewind(t=0){offset=t;},update(t){const elapsed=Math.max(0,Math.min(t-offset,8)),energy=1-elapsed/8,travel=8*(1-energy*energy);p.rotation.x=-travel*2.1;for(let i=0;i<v.wheels.length;i++){const w=v.wheels[i];q.setFromAxisAngle(axis,travel/w.r);w.node.quaternion.copy(rest[i]).multiply(q);}}};}
export function steelworks(){const g=new T.Group();box(g,concrete,34,.2,28,0,.1,0);box(g,white,20,10,13,-6,5,-5);for(let x=-15;x<4;x+=2)box(g,steel,.07,9.7,.09,x,5,1.54);for(const side of [-1,1])box(g,steel,20.6,.18,7.05,-6,10.85,-5+side*3.32).rotation.x=side*.22;box(g,rust,12,5,10,9,2.6,6);for(const x of [7,12]){mesh(g,new T.CylinderGeometry(.75,1.05,15,16),rust,x,7.5,-8);mesh(g,new T.CylinderGeometry(.9,.9,.28,16),dark,x,15,-8);}mesh(g,new T.CylinderGeometry(2.3,3.2,6,16),steel,10,4,-2);mesh(g,new T.CylinderGeometry(1.1,2.3,3,16),rust,10,8.5,-2);for(const y of [3,5]){tube(g,rust,[0,y,2],[10,y,2],.28,10);tube(g,rust,[10,y,2],[10,y,-2],.28,10);}for(const x of [-13,-11])box(g,steel,.09,.13,27,x,.24,0);for(let z=-13;z<14;z+=.65)box(g,wood,2.5,.1,.24,-12,.17,z);return {root:compact(g)};}

// Distinct provisional candidates, not verified against missing owner photos.
function loftStations(stations,N=32){const P=[],I=[];for(const [z,w,b,t] of stations)for(let j=0;j<=N;j++){const a=j*2*Math.PI/N;P.push(w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.68,(b+t)/2+(t-b)/2*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.68,z);}for(let k=0;k<stations.length-1;k++)for(let j=0;j<N;j++){const a=k*(N+1)+j,b=a+1,c=b+N+1,d=a+N+1;I.push(a,b,d,b,c,d);}for(const [k,rev] of [[0,true],[stations.length-1,false]]){const [z,w,b,t]=stations[k],c=P.length/3;P.push(0,(b+t)/2,z);for(let j=0;j<N;j++){const a=k*(N+1)+j;I.push(c,rev?a+1:a,rev?a:a+1);}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();return geo;}
export function buggy(){const g=new T.Group(),paint=mat(0x846a41,.84,.12),tire=mat(0x35332f),rim=mat(0x8f8575,.65,.55),seat=mat(0x4a3d30),frame=mat(0x544c41,.7,.4);
 mesh(g,loftStations([[-1.65,.03,.51,.53],[-1.57,.54,.4,.73],[-1.32,.63,.34,.85],[-.92,.57,.33,.72],[-.5,.55,.34,.68],[.1,.55,.34,.68],[.55,.57,.35,.78],[.95,.56,.42,.84],[1.28,.45,.48,.76],[1.55,.15,.56,.62],[1.6,.03,.58,.6]]),paint);
 for(const x of [-.26,.26]){box(g,seat,.36,.13,.45,x,.76,-.23);box(g,seat,.36,.47,.13,x,1,-.49).rotation.x=-.17;}
 for(const x of [-.5,.5]){tube(g,frame,[x,.65,-1.03],[x*.83,1.63,-.58],.045);tube(g,frame,[x*.83,1.63,-.58],[x*.83,1.49,.58],.045);tube(g,frame,[x*.83,1.49,.58],[x,.71,.91],.045);tube(g,frame,[x,.65,-1.03],[x*.83,1.49,.58],.035);tube(g,frame,[x,.48,-1.4],[x,.48,1.4],.045);}
 for(const z of [-.58,.58])tube(g,frame,[-.415,z<0?1.63:1.49,z],[.415,z<0?1.63:1.49,z],.045);
 const wheels=[];for(const z of [-1.02,1.0]){const r=z<0?.43:.36,hw=z<0?.19:.14;for(const side of [-1,1]){const x=side*(z<0?.85:.78),p=new T.Group();p.position.set(x,r,z);g.add(p);mesh(p,new T.CylinderGeometry(r,r,hw*2,36).rotateZ(Math.PI/2),tire);mesh(p,new T.CylinderGeometry(r*.53,r*.53,hw*2+.015,24).rotateZ(Math.PI/2),rim);for(let j=0;j<24;j++){const a=j*Math.PI/12;box(p,tire,hw*1.7,.043,.07,0,Math.cos(a)*(r-.008),Math.sin(a)*(r-.008)).rotation.x=a;}tube(g,frame,[x*.54,.5,z],[x,r,z],.045);wheels.push({node:p,front:z>0,r});}}
 box(g,steel,.55,.32,.49,0,.62,-1.43);for(const x of [-.2,.2])for(let k=0;k<4;k++)box(g,dark,.26,.035,.27,x,.51+k*.055,-1.49);
 for(const x of [-.42,.42]){mesh(g,new T.CylinderGeometry(.12,.12,.08,24).rotateX(Math.PI/2),white,x,.87,1.12);tube(g,rust,[x,.45,-1.05],[x,.35,-1.58],.038);}return {root:g,wheels,length:3.4,update(t){for(const w of wheels)w.node.rotation.x=t*.65/w.r;}};
}
export function scullOffice(){const g=new T.Group(),planks=[mat(0x65513c),mat(0x796448),mat(0x927a56),mat(0x514638)],bone=mat(0xd6c7a3,.94),hole=mat(0x29251f);
 for(const x of [-2.25,2.25])for(let i=0;i<12;i++){const z=-1.65+i*.3;if(x>0&&i>=5&&i<=7){box(g,planks[i%4],.12,.69,.29,x,.48,z);box(g,planks[(i+1)%4],.12,.58,.29,x,2.3,z);}else box(g,planks[i%4],.12,2.75,.29,x,1.325,z);}
 for(const z of [-1.8,1.8])for(let i=0;i<15;i++){const x=-2.1+i*.3;if(z>0&&Math.abs(x)<.65)box(g,planks[i%4],.29,.53,.12,x,2.45,z);else box(g,planks[i%4],.29,2.75,.12,x,1.325,z);}
 for(const x of [-2.25,2.25])for(const z of [-1.8,1.8])box(g,wood,.19,2.88,.19,x,1.38,z);
 box(g,wood,4.75,.12,3.95,0,.01,0);for(const side of [-1,1]){box(g,rust,2.67,.11,4.3,side*1.15,3.13,0).rotation.z=-side*.25;for(let i=0;i<12;i++)box(g,steel,.035,.055,4.3,side*(.15+i*.19),3.47-(.15+i*.19)*.255,0).rotation.z=-side*.25;}
 const skull=new T.Group();skull.position.set(0,3.18,2.03);g.add(skull);mesh(skull,new T.SphereGeometry(1,24,16).scale(.48,.42,.26),bone,0,.15,0);mesh(skull,new T.SphereGeometry(1,20,14).scale(.22,.42,.21),bone,0,-.24,.08);
 for(const side of [-1,1]){mesh(skull,new T.SphereGeometry(1,16,10).scale(.135,.12,.045),hole,side*.25,.16,.23);const curve=new T.CatmullRomCurve3([[side*.32,.27,0],[side*.78,.36,0],[side*1.31,.45,.02],[side*1.73,.79,.1],[side*2.02,1.13,.16]].map(p=>new T.Vector3(...p)));const P=[],I=[],N=14,S=24,fr=curve.computeFrenetFrames(S,false);for(let i=0;i<=S;i++){const v=curve.getPointAt(i/S),r=.18*(1-i/S)**.82+.009;for(let j=0;j<=N;j++){const a=j*2*Math.PI/N,p=v.clone().addScaledVector(fr.normals[i],Math.cos(a)*r).addScaledVector(fr.binormals[i],Math.sin(a)*r);P.push(...p.toArray());}}for(let i=0;i<S;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j;I.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();mesh(skull,geo,bone);}
 mesh(skull,new T.SphereGeometry(1,14,10).scale(.07,.15,.036),hole,0,-.22,.281);flatText(g,'SCULL OFFICE',2.45,.38,0,2.52,1.88,'#ded3a3','#473728');return {root:compact(g)};
}


// Utility development: estimated proportions, no recovered original photographs.
const rubber=mat(0x302e29),hub=mat(0x8b8981,.54,.6),black=mat(0x282b29),lamp=mat(0xd9d2a2,.24,.15),redLamp=mat(0xa02b22,.35),orange=mat(0xb76b32,.79,.12);
function utilityWheel(g,x,z,r,width,lug=0){const p=new T.Group();p.position.set(x,r,z);g.add(p);const w=new T.Group();mesh(w,new T.CylinderGeometry(r,r,width,36).rotateZ(Math.PI/2),rubber);mesh(w,new T.CylinderGeometry(r*.59,r*.59,width+.018,28).rotateZ(Math.PI/2),hub);const sign=Math.sign(x);mesh(w,new T.CylinderGeometry(r*.24,r*.24,.075,20).rotateZ(Math.PI/2),steel,sign*(width/2+.04),0,0);for(let i=0;i<8;i++){const a=i*Math.PI/4;mesh(w,new T.CylinderGeometry(r*.035,r*.035,.025,6).rotateZ(Math.PI/2),dark,sign*(width/2+.016),Math.sin(a)*r*.36,Math.cos(a)*r*.36);}if(lug)for(let i=0;i<28;i++){const a=i*Math.PI/14;const b=box(w,rubber,width*.94,.045,r*.16,0,(r-.012)*Math.cos(a),(r-.012)*Math.sin(a));b.rotation.x=a;b.rotation.y=(i%2?1:-1)*.2;}p.add(compact(w));return {node:p,r,front:z>0};}
function wheelSet(g,wb,track,rF,rR,wF,wR,lug=0){const a=[];for(const s of [-1,1]){a.push(utilityWheel(g,s*track/2,wb/2,rF,wF,lug),utilityWheel(g,s*track/2,-wb/2,rR,wR,lug));}return a;}
function wheelCutSide(g,m,x,z0,z1,bottom,top,axles,r,zScale=1){const P=[],I=[];const steps=Math.ceil((z1-z0)/.09);for(let i=0;i<=steps;i++){const z=z0+(z1-z0)*i/steps;let y=bottom;for(const a of axles){const d=(z-a)*zScale;if(Math.abs(d)<r)y=Math.max(y,r+Math.sqrt(r*r-d*d));}P.push(x,Math.min(y,top-.025),z,x,top,z);if(i){const j=i*2;I.push(j-2,j-1,j,j-1,j+1,j);}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();const side=m.clone();side.side=T.DoubleSide;mesh(g,geo,side);}
// #2738: owner reference photo shows the period stacked a/c roundel, red and turquoise
// wing device, separate TRANSIT tab, fleet number and route 43. Drawn as geometry/canvas,
// not a pasted photograph. 1991 Gillig Phantom, 30 ft x 96 in (Pacific Bus Museum).
function phantomRoundel(){
 const c=document.createElement('canvas');c.width=512;c.height=392;const a=c.getContext('2d');
 a.save();a.scale(1.28,1.28);a.translate(-48,-39);
 a.fillStyle='#dadcda';a.beginPath();a.ellipse(264,189,184,135,0,0,Math.PI*2);a.fill();
 a.fillStyle='#a83d3d';a.beginPath();a.ellipse(247,178,68,103,.23,0,Math.PI*2);a.fill();
 a.fillStyle='#4b9790';a.beginPath();a.moveTo(80,172);a.lineTo(354,196);a.lineTo(352,205);a.bezierCurveTo(324,202,304,215,301,244);a.lineTo(136,225);a.quadraticCurveTo(112,217,80,172);a.fill();
 a.lineWidth=2.8;a.strokeStyle='#333536';a.fillStyle='#eeeeea';a.lineJoin='round';
 // Hand-traced outlines from the supplied roundel close-up.
 let glyph=new Path2D('M205 127 Q216 127 218 121 Q222 111 238 110 Q260 110 251 131 L245 147 Q205 141 194 159 Q179 181 196 190 Q212 205 234 187 L228 199 L252 198 L270 142 Q282 108 257 97 Q230 87 211 105 Z M230 155 Q245 151 241 164 Q236 178 222 179 Q211 180 214 170 Q217 160 230 155 Z');a.fill(glyph,'evenodd');a.stroke(glyph);
 glyph=new Path2D('M279 173 L273 192 Q254 181 239 195 Q219 212 223 234 Q227 250 248 239 L260 229 L267 246 Q244 265 219 260 Q194 253 194 229 Q195 207 211 188 Q231 166 256 170 Z');a.fill(glyph);a.stroke(glyph);
 a.fillStyle='#343638';a.beginPath();a.moveTo(254,238);a.lineTo(381,255);a.lineTo(373,283);a.lineTo(248,263);a.fill();
 a.save();a.translate(264,255);a.rotate(.14);a.fillStyle='#f0f0ec';a.font='italic bold 20px sans-serif';a.textBaseline='middle';a.fillText('TRANSIT',0,0,107);a.restore();a.restore();
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
}
function phantomLetter(g,material,w,h,x,y,z,side=0){
 const o=mesh(g,new T.PlaneGeometry(w,h),material,x,y,z);if(side)o.rotation.y=side*Math.PI/2;return o;
}
function phantomText(text,{dot=false}={}){
 const c=document.createElement('canvas');c.width=512;c.height=96;const a=c.getContext('2d');
 if(dot){a.fillStyle='#232727';a.fillRect(0,0,512,96);const mask=document.createElement('canvas');mask.width=512;mask.height=96;const m=mask.getContext('2d');m.font='bold 58px monospace';m.textAlign='center';m.textBaseline='middle';m.fillText(text,256,48,488);const pixels=m.getImageData(0,0,512,96).data;a.fillStyle='#d6c68f';for(let y=3;y<96;y+=4)for(let x=3;x<512;x+=4)if(pixels[(y*512+x)*4+3]>100)a.fillRect(x,y,2.7,2.7);
 }else{a.fillStyle='#25292a';a.font='bold 75px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText(text,256,48);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:tex,transparent:!dot,depthWrite:dot});
}
function phantomStripe(g,m,side,a,b,offset,thickness,axles,zScale){
 // The reference's stripes visibly drop behind the front wheel and continue
 // through the door edge. Clip at the actual circular wheel opening.
 const P=[],I=[],n=Math.ceil((b-a)/.035);
 for(let i=0;i<=n;i++){
  const z=a+(b-a)*i/n,drop=T.MathUtils.clamp((z-1.85)/1.0,0,1)*.25;
  let lo=1.39-drop+offset,hi=lo+thickness;
  for(const axle of axles){const d=(z-axle)*zScale;if(Math.abs(d)<.59)lo=Math.max(lo,.59+Math.sqrt(.59*.59-d*d));}
  lo=Math.min(lo,hi);P.push(side*1.248,lo,z,side*1.248,hi,z);if(i){let j=i*2;I.push(j-2,j-1,j,j-1,j+1,j);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();const copy=m.clone();copy.side=T.DoubleSide;mesh(g,geo,copy);
}
function phantomWindowBorder(g,m,side,x,y,z,w,h,r,sw){
 const path=(q,W,H,R)=>{const a=-W/2,b=-H/2,c=W/2,d=H/2;q.moveTo(a+R,b);q.lineTo(c-R,b);q.quadraticCurveTo(c,b,c,b+R);q.lineTo(c,d-R);q.quadraticCurveTo(c,d,c-R,d);q.lineTo(a+R,d);q.quadraticCurveTo(a,d,a,d-R);q.lineTo(a,b+R);q.quadraticCurveTo(a,b,a+R,b);q.closePath();};
 const shape=new T.Shape();path(shape,w,h,r);const hole=new T.Path();path(hole,w-2*sw,h-2*sw,Math.max(.01,r-sw));shape.holes.push(hole);const node=mesh(g,new T.ShapeGeometry(shape,6),m,x,y,z);node.rotation.y=side*Math.PI/2;
}
function busCandidate(){const root=new T.Group(),g=new T.Group(),ivory=mat(0xe0ded6,.76),teal=mat(0x358e84,.73),red=mat(0xc34e42,.76),al=mat(0x9ea39f,.65,.55),win=new T.MeshStandardMaterial({color:0x77999b,roughness:.24,metalness:.05,transparent:true,opacity:.39,depthWrite:false,side:T.DoubleSide}),seat=mat(0x445c5f),wb=6.1,zScale=9.144/12,xScale=2.4384/2.5,mark=phantomRoundel();
 const panes=new T.Group(),doors=new T.Group();
 // Outer roof and lower coachwork, with actual open window bays between them.
 mesh(g,loftStations([[-5.96,.08,2.72,2.75],[-5.85,1.08,2.67,2.98],[-5.48,1.22,2.68,3.04],[0,1.25,2.69,3.06],[5.45,1.23,2.68,3.04],[5.86,1.07,2.67,2.98],[5.96,.08,2.72,2.75]]),ivory);
 box(g,ivory,2.15,.23,11.65,0,1.16,0);box(g,dark,1.68,.28,8.2,0,.77,0);box(g,dark,2.28,.10,11.35,0,1.32,0);
 for(const side of [-1,1]){
  const x=side*1.24;box(g,ivory,.085,.33,11.7,x,2.692,0);box(g,dark,.02,.048,11.65,side*1.29,2.68,0);wheelCutSide(g,ivory,x,-5.85,5.85,.52,1.53,[-wb/2,wb/2],.59,zScale);
  const doorRanges=side>0?[[ -.68,.68],[4.51,5.79]]:[];
  const strips=[[-5.85,5.85]];if(side>0){strips.splice(0,1,[-5.85,-.68],[.68,4.51],[5.79,5.85]);}
  for(const [a,b] of strips){box(g,ivory,.055,.21,b-a,x,1.635,(a+b)/2);phantomStripe(g,teal,side,a,b,0,.14,[-wb/2,wb/2],zScale);phantomStripe(g,red,side,a,b,-.16,.14,[-wb/2,wb/2],zScale);box(g,al,.05,.075,b-a,x,2.53,(a+b)/2);}
  for(const [a,b] of strips){const n=Math.max(1,Math.round((b-a)/1.96)),d=(b-a)/n;for(let j=0;j<n;j++){const z=a+j*d;box(g,ivory,.081,.84,.102,x,2.145,z+.048);if(d>.13){box(panes,win,.015,.74,d-.12,side*1.249,2.15,z+d/2);phantomWindowBorder(g,dark,side,side*1.278,2.15,z+d/2,d-.075,.80,.12,.048);phantomWindowBorder(g,al,side,side*1.283,2.15,z+d/2,d-.068,.81,.123,.018);box(g,al,.055,.032,d-.155,side*1.278,2.26,z+d/2);}}box(g,ivory,.085,.85,.075,x,2.145,b-.037);}
  for(const [a,b] of doorRanges){box(g,al,.10,1.94,.075,x,1.57,a);box(g,al,.10,1.94,.075,x,1.57,b);for(const edge of [a,b]){const leaf=new T.Group();leaf.position.set(x,0,edge);const dz=(b-a)/2*(edge===a?1:-1);box(leaf,al,.065,1.91,.045,0,1.57,dz);box(leaf,al,.07,1.91,.045,0,1.57,0);box(leaf,ivory,.065,.75,Math.abs(dz),0,1.0,dz/2);const yBand=a>3?1.14:1.39;box(leaf,teal,.067,.14,Math.abs(dz),0,yBand+.07,dz/2);box(leaf,red,.068,.14,Math.abs(dz),0,yBand-.09,dz/2);box(leaf,al,.07,.06,Math.abs(dz),0,2.5,dz/2);box(leaf,win,.02,.98,Math.abs(dz)-.055,side*.02,1.99,dz/2);doors.add(leaf);}}
  for(const z of [-wb/2,wb/2]){const arch=mesh(g,new T.TorusGeometry(.61,.048,8,32,Math.PI),dark,side*1.265,.59,z);arch.rotation.y=Math.PI/2;arch.scale.x=1/zScale;const edge=mesh(g,new T.TorusGeometry(.642,.012,6,32,Math.PI),al,side*1.282,.59,z);edge.rotation.y=Math.PI/2;edge.scale.x=1/zScale;}
  for(let j=0;j<4;j++)box(g,al,.02,.028,1.45,side*1.27,.82+j*.09,-4.58);
  for(const [z0,z1] of [[-5.82,-wb/2-.85],[-wb/2+.85,wb/2-.85],[wb/2+.85,side>0?4.48:5.82]]){if(z1>z0)box(g,dark,.027,.06,z1-z0,side*1.257,.67,(z0+z1)/2);}
  for(const y of [.93,1.06]){mesh(g,new T.CylinderGeometry(.052,.052,.023,24).rotateZ(Math.PI/2),dark,side*1.257,y,4.37);mesh(g,new T.CylinderGeometry(.043,.043,.027,24).rotateZ(Math.PI/2),orange,side*1.269,y,4.37);}
  phantomLetter(g,mark,.39/zScale,.30,side*1.253,1.42,4.04,side);
  phantomLetter(g,phantomText("2738"),.25/zScale,.075,side*1.295,2.60,5.13,side);
  if(side>0)phantomLetter(g,phantomText("43 FOOTHILL BLVD",{dot:true}),1.06/zScale,.13,side*1.290,2.40,3.5525,side);
 }
 // Framed windshield panes and rear glass, no solid wall behind windows.
 for(const side of [-1,1]){const w=box(panes,win,1.03,.92,.018,side*.53,2.22,5.86);w.rotation.y=side*.10;box(g,al,.06,.96,.10,side*1.08,2.22,5.75);box(g,ivory,1.05,.20,.14,side*.52,1.62,5.85);for(const x of [side*.72,side*.99]){box(g,dark,.23,.19,.045,x,1.13,5.94);box(g,lamp,.19,.15,.055,x,1.13,5.967);}box(g,redLamp,.16,.36,.07,side*1.05,1.2,-5.95);tube(g,steel,[side*1.14,2.35,5.52],[side*1.45,2.35,5.69],.035);box(g,dark,.12,.36,.22,side*1.45,2.22,5.7);}
 box(g,al,.06,.98,.09,0,2.22,5.9);box(g,ivory,2.37,.83,.18,0,1.12,5.8);box(g,dark,2.42,.21,.2,0,.68,5.95);box(g,dark,2.42,.21,.2,0,.68,-5.95);box(g,ivory,2.33,.94,.16,0,1.22,-5.85);for(const side of [-1,1])box(g,ivory,.19,.89,.12,side*1.04,2.14,-5.88);box(panes,win,1.87,.76,.018,0,2.16,-5.96);box(g,ivory,2.24,.29,.14,0,2.73,5.91);phantomLetter(g,phantomText('43 FOOTHILL BLVD',{dot:true}),1.54,.19,0,2.73,5.987);phantomLetter(g,mark,.50,.383,0,1.40,5.902);
 for(const side of [-1,1])for(let j=0;j<7;j++){const z=-4.55+j*1.18;if(side>0&&Math.abs(z)<.75)continue;box(g,seat,.59,.12,.49,side*.79,1.41,z);box(g,seat,.59,.51,.10,side*.79,1.69,z-.22);}
 for(const side of [-1,1]){tube(g,al,[side*.70,2.45,-5],[side*.70,2.45,5],.022);for(const z of [-3.6,-.8,2.3,4.1])tube(g,al,[side*.56,1.37,z],[side*.56,2.45,z],.019);}
 box(g,dark,.64,.44,.46,-.70,1.56,4.85);box(g,dark,.76,.18,.32,-.65,1.93,5.45);mesh(g,new T.TorusGeometry(.15,.015,8,24).rotateX(-Math.PI/3),dark,-.65,2.00,5.18);
 const body=new T.Group();body.add(compact(g),panes,doors);body.scale.set(xScale,1,zScale);root.add(body);const wheels=wheelSet(root,wb*zScale,2.02*xScale,.51,.51,.30,.36);
 // Default service-aged finish. Paint wear is isolated to this bus, not shared donor materials.
 const wheelChrome=mat(0xaaa9a4,.38,.72);for(const w of wheels)w.node.traverse(o=>{if(o.isMesh&&o.material===hub)o.material=wheelChrome;});
 const bodyColors=new Set([ivory,teal,red].map(m=>m.color.getHex()));
 const bodyWear={id:'ac-transit-aged-body',amount:.53,patina:true};
 const trimWear={id:'ac-transit-aged-trim',amount:.34,patina:false};
 root.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const m=o.material;if(!m.isMeshStandardMaterial||m.transparent||m===lamp||m===redLamp||m===seat)return;
 if(bodyColors.has(m.color.getHex()))o.material=weatherMaterial(m,bodyWear);
 else if([al,dark,steel,rubber,hub].includes(m))o.material=weatherMaterial(m,trimWear);});
 return {root,wheels,length:9.144,update(t){for(const w of wheels)w.node.rotation.x=t*.5/w.r;}};
}
function truckCab(g,{paint,z=1.05,w=1.04,base=.8,top=2.65}={}){mesh(g,loftStations([[z-1.10,.04,base+.1,base+.12],[z-1.05,w*.94,base,top-.23],[z-.70,w,base,top],[z+.23,w,base,top],[z+.52,w*.97,base,top-.16],[z+.66,w*.87,base,top-.4],[z+.71,.04,base+.15,base+.17]]),paint);
 for(const s of [-1,1]){const o=box(g,glass,w*.93,.70,.035,s*w*.48,top-.57,z+.61);o.rotation.y=s*.055;box(g,glass,.033,.66,.71,s*(w+.015),top-.62,z-.12);box(g,steel,.04,.055,.2,s*(w+.03),top-1.14,z-.13);tube(g,steel,[s*w,top-.7,z+.34],[s*(w+.29),top-.7,z+.54],.028);box(g,dark,.11,.26,.17,s*(w+.29),top-.65,z+.54);}
}
function unimogCandidate(){const root=new T.Group(),g=new T.Group(),paint=mat(0x666b4a,.82,.12),wb=3.25;box(g,dark,1.15,.28,4.5,0,.78,0);// Open cab geometry rather than painted glazing on a closed loft.
 const z=1.08,w=.99,b=.99,top=2.85;const cabGlass=new T.MeshStandardMaterial({color:0x739094,transparent:true,opacity:.38,depthWrite:false,roughness:.22,side:T.DoubleSide});
 mesh(g,loftStations([[z-1.10,.06,b+.08,b+.11],[z-1.05,w*.93,b,b+.66],[z-.7,w,b,b+.76],[z+.23,w,b,b+.76],[z+.63,w*.84,b,b+.63],[z+.71,.06,b+.10,b+.13]]),paint);
 mesh(g,loftStations([[z-1.05,.05,top-.19,top-.17],[z-.95,w*.86,top-.24,top-.07],[z-.58,w*.94,top-.25,top],[z+.13,w*.94,top-.25,top],[z+.49,w*.82,top-.26,top-.08],[z+.55,.05,top-.24,top-.22]]),paint);
 const cg=new T.Group();for(const side of [-1,1]){
  for(const zz of [z-.96,z-.45,z+.43])tube(g,paint,[side*w*.96,b+.73,zz],[side*w*.88,top-.24,zz-.03],.048);
  box(cg,cabGlass,.018,.74,.82,side*w*.92,2.15,z-.01);
  box(g,paint,.06,.07,.92,side*w*.93,1.75,z-.02);box(g,steel,.04,.04,.18,side*w*1.02,1.69,z-.20);
  const front=box(cg,cabGlass,.88,.73,.02,side*.45,2.15,z+.48);front.rotation.y=side*.07;front.rotation.x=-.10;
  box(cg,cabGlass,.76,.68,.018,side*.43,2.17,z-.95);
  tube(g,steel,[side*w,2.2,z+.31],[side*(w+.29),2.2,z+.54],.028);box(g,dark,.11,.26,.17,side*(w+.29),2.2,z+.54);
  box(g,dark,.39,.14,.42,side*.45,1.56,z-.27);box(g,dark,.39,.5,.10,side*.45,1.82,z-.43);
 }
 tube(g,paint,[0,1.78,z+.53],[0,2.61,z+.40],.034);mesh(g,new T.TorusGeometry(.16,.019,8,24).rotateX(-Math.PI/3),dark,-.43,2.04,z+.12);
 root.add(cg);
 mesh(g,loftStations([[1.65,.74,1.05,1.83],[1.98,.82,1.02,1.79],[2.3,.78,1.0,1.73],[2.46,.69,1.05,1.66],[2.49,.04,1.31,1.36]]),paint);box(g,dark,1.18,.48,.07,0,1.39,2.48);for(let j=0;j<7;j++)box(g,steel,1.09,.026,.04,0,1.2+j*.058,2.53);for(const s of [-1,1]){mesh(g,new T.CylinderGeometry(.14,.14,.08,24).rotateX(Math.PI/2),lamp,s*.78,1.3,2.39);for(const z of [-wb/2,wb/2]){const arc=new T.TorusGeometry(.67,.045,8,32,Math.PI);const o=mesh(g,arc,paint,s*.98,.59,z);o.rotation.y=Math.PI/2;}box(g,steel,.16,.17,.65,s*1.04,.91,.29);}
 for(const axle of [-wb/2,wb/2]){tube(g,steel,[-.84,.56,axle],[.84,.56,axle],.10,12);mesh(g,new T.SphereGeometry(.19,16,10).scale(1,.84,1),dark,0,.56,axle);for(const x of [-.55,.55]){tube(g,steel,[x,.59,axle],[x,.91,axle+.19],.045);for(let j=0;j<5;j++)mesh(g,new T.TorusGeometry(.093,.013,5,12).rotateX(Math.PI/2),dark,x,.62+j*.049,axle);}}
 tube(g,steel,[0,.62,-wb/2],[0,.70,wb/2],.052);box(g,steel,2.1,.22,.26,0,.85,2.57);box(g,paint,2.06,.16,2.6,0,1.13,-1.43);for(const x of [-1.02,1.02]){box(g,paint,.095,.59,2.6,x,1.47,-1.43);for(let i=0;i<5;i++)box(g,steel,.035,.57,.035,x*1.01,1.48,-2.57+i*.55);}box(g,paint,2.07,.59,.1,0,1.47,-2.72);box(g,steel,2.1,.18,.20,0,.86,-2.78);tube(g,dark,[.89,1.05,.26],[.89,3.07,.26],.065);root.add(compact(g));const wheels=wheelSet(root,wb,1.84,.56,.56,.32,.32,1);return {root,wheels,length:5.5,update(t){for(const w of wheels)w.node.rotation.x=t*.5/w.r;}};
}
function sweeperCandidate(){const root=new T.Group(),g=new T.Group(),paint=mat(0xc19b48,.75,.10),wb=2.7;box(g,dark,1.2,.25,4.5,0,.54,0);truckCab(g,{paint,z:1.25,w:.89,base:.72,top:2.54});mesh(g,loftStations([[-2.45,.03,1.2,1.25],[-2.33,.77,.85,2.18],[-1.95,.97,.8,2.52],[-.85,.97,.8,2.61],[-.18,.86,.86,2.42],[.0,.74,.91,2.09]]),paint);box(g,steel,1.62,.11,1.72,0,2.56,-1.25);box(g,steel,1.65,.12,.24,0,.78,-2.39);for(const s of [-1,1]){box(g,steel,.035,.65,1.07,s*.98,1.63,-1.10);for(let j=0;j<7;j++)box(g,dark,.04,.045,.95,s*1.005,1.35+j*.072,-1.1);tube(g,dark,[s*.69,.72,-.1],[s*.89,.35,.35],.065);mesh(g,new T.CylinderGeometry(.11,.11,.08,20).rotateX(Math.PI/2),lamp,s*.63,.98,1.97);}
 box(g,dark,1.5,.19,.13,0,.48,1.99);box(g,steel,1.23,.28,.69,0,.20,-.40);mesh(g,new T.CylinderGeometry(.095,.095,.18,20),orange,0,2.7,1.05);root.add(compact(g));const brushes=[];for(const s of [-1,1]){const p=new T.Group();p.position.set(s*.98,.19,.38);root.add(p);const q=new T.Group();mesh(q,new T.CylinderGeometry(.29,.29,.07,32),steel,0,.10,0);for(let i=0;i<40;i++){const a=i*Math.PI/20;tube(q,black,[.18*Math.cos(a),.08,.18*Math.sin(a)],[.42*Math.cos(a),-.13,.42*Math.sin(a)],.025,5);}p.add(compact(q));brushes.push(p);}
 const wheels=wheelSet(root,wb,1.65,.39,.41,.24,.26);return {root,wheels,length:4.65,update(t){brushes[0].rotation.y=t*9;brushes[1].rotation.y=-t*9;for(const w of wheels)w.node.rotation.x=t*.45/w.r;}};
}
function tractorCandidate(big){const root=new T.Group(),g=new T.Group(),wb=big?1.93:1.65,tr=big?1.39:1.24,rf=big?.36:.32,rr=big?.69:.60,paint=mat(big?0xb78b3b:0xc7a24c,.72,.12),trim=mat(0x7d8580,.62,.35);box(g,steel,.43,.39,wb+.75,0,.56,0);const a=wb/2;
 // Distinct estimated hood lengths, widths, axle spacing, rear wheel diameters and fender geometry.
 const w=big?.40:.34,top=big?1.43:1.28;mesh(g,loftStations([[-.05,.07,.67,.74],[.04,w,.67,top-.03],[a*.45,w,.69,top],[a+.18,w*.93,.72,top-.04],[a+.28,w*.78,.75,top-.12],[a+.32,.025,.97,1.0]]),paint);box(g,dark,w*1.46,.43,.035,0,top-.35,a+.30);for(let i=0;i<9;i++)box(g,trim,w*1.39,.018,.035,0,top-.54+i*.044,a+.327);
 for(const s of [-1,1]){box(g,steel,.13,.12,.32,s*.46,.48,-.28);const fender=mesh(g,new T.CylinderGeometry(rr+.09,rr+.09,.25,28,1,true,0,Math.PI*.92).rotateZ(Math.PI/2),paint,s*tr/2,rr,-a);fender.rotation.x=Math.PI*.05;mesh(g,new T.CylinderGeometry(.09,.09,.055,20).rotateX(Math.PI/2),lamp,s*(w+.03),top-.25,a+.18);tube(g,steel,[s*.22,.57,a],[s*tr/2,.44,a],.055);}
 box(g,black,.40,.10,.33,0,1.08,-a+.03);box(g,black,.40,.27,.085,0,1.23,-a-.15);tube(g,steel,[0,.82,-.06],[0,1.49,-.28],.027);const steering=mesh(g,new T.TorusGeometry(.17,.017,8,24),dark,0,1.49,-.28);steering.rotation.x=Math.PI*.36;tube(g,dark,[w*.68,.90,.18],[w*.68,top+.63,.18],.037);box(g,steel,.54,.12,.20,0,.46,-a-.37);flatText(g,big?'2R':'1R',.28,.15,0,top-.08,a+.29,'#e4d5a6','#343730');root.add(compact(g));const wheels=wheelSet(root,wb,tr,rf,rr,big?.19:.16,big?.31:.28,1);return {root,wheels,length:wb+1,update(t){for(const w of wheels)w.node.rotation.x=t*.36/w.r;}};
}

export const candidates=[['motel','01 · Retro motel sign',motel,'Provisional original neon geometry; impact hookup pending'],['crane','02 · Industrial crane',crane,'Reference-inspired truss candidate; placement pending'],['case','03 · Collector case',collectorCase,'Empty display cabinet; exact miniature refs pending'],['clearing','04 · Deforestation patch',clearing,'Instanced-equivalent merged scenery sample; terrain integration pending'],['store','05 · Discount store',store,'Original provisional building; Wilma Chan placement pending'],['windup','07 · Wind-up racer mechanism',windup,'Existing cast-iron racer donor; finite spring-energy preview, original wheel orientation preserved; key location provisional'],['steel','08 · Steelworks',steelworks,'Industrial cluster candidate; smoke and route integration pending'],['bus','10 · Vintage AC Transit candidate',busCandidate,'1991 Gillig Phantom #2738, 30 ft; period roundel and stripe pass from original photos, weathered; exact multi-angle shape and gameplay integration pending'],['unimog','11 · Unimog utility candidate',unimogCandidate,'Open cab, clear glazing, portal-style axle detail; exact variant and photos outstanding'],['sweeper','12 · Street sweeper candidate',sweeperCandidate,'Provisional cab and hopper with animated gutter brushes; original photos outstanding'],['tractor1','13A · Lamborghini 1R candidate',()=>tractorCandidate(false),'Estimated separate 1R proportions; original side/rear views and dimensions pending'],['tractor2','13B · Lamborghini 2R candidate',()=>tractorCandidate(true),'Estimated separate 2R proportions; original side/rear views and dimensions pending']];

