// Jokermobile — first geometry candidate from five owner-supplied TV stills.
// Estimated dimensions only. Rear and cockpit details not fully documented.
// PREVIEW ONLY: no driving integration or verified fidelity rating.
import * as THREE from 'three';
import {makeKit, phys, canvasTex, tyreParts, DETAIL, V2, PI} from './kit.js';
export const referenceSpec = Object.freeze({length:4.18,width:1.94,height:1.93,wheelbase:2.83,frontTrack:1.56,rearTrack:1.55,frontTyreRadius:.34,rearTyreRadius:.39,dimensions:'estimated from images, not measured'});
export function build(M) {
  const K=makeKit(M), {root,add,box,cyl,torus,tube,plate,lamp,label}=K;
  const gold=phys({color:0xb39340,metalness:.65,roughness:.29,clearcoat:.8}), teal=phys({color:0x087d83,metalness:.45,roughness:.28,clearcoat:.9}), red=phys({color:0xbf2528,metalness:.35,roughness:.22,clearcoat:1}), orange=phys({color:0xe86726,metalness:.3,roughness:.3,clearcoat:.7}), blue=phys({color:0x084bc1,metalness:.35,roughness:.23,clearcoat:.8}), dark=M.dark, chrome=M.chrome;
  const vinyl=(c)=>phys({color:c,roughness:.36,clearcoat:.5,clearcoatRoughness:.2});
  const rv=vinyl(0xc52529),gv=vinyl(0x008c84), fur=phys({color:0xd21826,roughness:1});
  const glass=phys({color:0xdce8ed,transparent:true,opacity:.18,roughness:.08,metalness:.1,depthWrite:false});
  const ell=(x,y,z,a,b,c,m,par=root)=>add(new THREE.SphereGeometry(1,DETAIL.low?12:24,DETAIL.low?8:16).scale(a,b,c),m,x,y,z,par);
  const surf=(nu,nv,fn,m,par=root)=>{const p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){p.push(...fn(i/nu,j/nv));uv.push(i/nu,j/nv);if(i<nu&&j<nv){const k=i*(nv+1)+j;ix.push(k,k+1,k+nv+1,k+1,k+nv+2,k+nv+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return add(g,m,0,0,0,par);};
  const front=1.38,rear=-1.45,rf=.34,rr=.39;
  // Separate exposed ladder chassis, axle, leaf spring and tubular front bumper.
  for(const s of [-1,1]){
    tube([[s*.38,.27,-1.77],[s*.40,.28,.5],[s*.32,.31,1.65]],.043,M.iron,{bend:.12});
    tube([[s*.40,.32,1.15],[s*.60,.33,1.38],[s*.78,.34,1.38]],.027,chrome);
    tube([[s*.12,.25,1.46],[s*.41,.28,1.46],[s*.71,.36,1.46]],.015,chrome);
  }
  cyl(.045,.045,1.55,chrome,0,.34,front,'x');
  cyl(.06,.06,1.55,M.iron,0,.39,rear,'x');
  tube([[-.83,.35,1.38],[-.83,.25,1.78],[-.57,.24,1.89],[.57,.24,1.89],[.83,.25,1.78],[.83,.35,1.38]],.031,chrome,{bend:.18});
  tube([[-.54,.29,1.73],[-.28,.24,1.80],[0,.22,1.82],[.28,.24,1.80],[.54,.29,1.73]],.018,chrome);
  // Curved open cockpit tub, not a solid box. The body tapers to the rear.
  const half=z=>.56+.11*Math.sin(PI*Math.max(0,Math.min(1,(z+1.67)/2.05)));
  const top=z=>.98+.055*Math.cos((z+.75)*1.8), bottom=z=>.40+.035*Math.cos(z*1.3);
  for(const s of [-1,1])surf(48,18,(u,v)=>{const z=-1.68+2.02*u;return [s*(half(z)-.065+.065*Math.sin(v*PI*.91)),bottom(z)+(top(z)-bottom(z))*v,z]},gold);
  surf(24,22,(u,v)=>{const x=(2*v-1)*.56;return [x,.40+.58*u,-1.68-.07*Math.sin(PI*u)*(1-(x/.56)**2)]},gold);
  surf(20,22,(u,v)=>{const z=-1.65+1.96*u;return [(2*v-1)*(half(z)-.08),.47,z]},M.trim);
  // Visible teal door panels, gold rear quarter, piping and small handles.
  const doorWidth=.82;
  for(const s of [-1,1]){
    const x=s*.675;
    surf(12,10,(u,v)=>[x+s*.009*Math.sin(PI*v),.49+.43*v,.28-doorWidth*u],teal);
    tube([[x,.49,.28],[x,.92,.28],[x,.92,-.54],[x,.49,-.54],[x,.49,.28]],.012,gold,{bend:.045});
    tube([[x+s*.014,.79,-.44],[x+s*.055,.79,-.44],[x+s*.055,.79,-.30],[x+s*.014,.79,-.30]],.011,chrome,{bend:.025});
  }
  // Red shag surround, base and instanced strands. No alpha billboard fur.
  const furPath=[[-.61,1.01,.28],[-.66,1.04,-.25],[-.65,1.04,-.95],[-.52,1.04,-1.60],[0,1.04,-1.70],[.52,1.04,-1.60],[.65,1.04,-.95],[.66,1.04,-.25],[.61,1.01,.28]];
  tube(furPath,.069,fur,{bend:.13});
  const curve=new THREE.CatmullRomCurve3(furPath.map(p=>new THREE.Vector3(...p)));
  const count=DETAIL.low?420:1700, strands=new THREE.InstancedMesh(new THREE.ConeGeometry(.008,.075,4),fur,count), tmp=new THREE.Object3D();
  let seed=482;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let i=0;i<count;i++){let t=rand(),p=curve.getPoint(t), tangent=curve.getTangent(t), out=new THREE.Vector3(-tangent.z,0,tangent.x);if(out.dot(p)<0)out.negate();const a=rand()*PI,normal=out.multiplyScalar(Math.cos(a)).add(new THREE.Vector3(0,Math.sin(a),0)).normalize();tmp.position.copy(p).addScaledVector(normal,.052);tmp.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);tmp.scale.setScalar(.65+rand()*.75);tmp.updateMatrix();strands.setMatrixAt(i,tmp.matrix);}strands.castShadow=true;root.add(strands);
  // Portrait medallions: procedural painted illustration; exact artwork still needs matching.
  const portrait=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#dc2829';g.beginPath();g.arc(128,128,124,0,2*PI);g.fill();g.fillStyle='#807942';g.beginPath();g.ellipse(128,101,57,73,0,0,2*PI);g.fill();g.fillStyle='#ece6d9';g.beginPath();g.ellipse(128,132,45,61,0,0,2*PI);g.fill();g.fillStyle='#30313e';for(const x of [110,145]){g.beginPath();g.ellipse(x,124,6,10,0,0,2*PI);g.fill();}g.strokeStyle='#a51c31';g.lineWidth=9;g.beginPath();g.arc(128,146,23,.15,PI-.15);g.stroke();});
  const decalMat=phys({map:portrait,transparent:true,roughness:.45,depthWrite:false});
  const med=(r,x,y,z,rot=0)=>{const o=add(new THREE.CircleGeometry(r,40),decalMat,x,y,z);o.rotation.y=rot;};
  // Narrow, tall tapered red / green seatbacks.
  for(const s of [-1,1]){
    const x=s*.30,m=s<0?rv:gv;
    box(.45,.17,.49,m,x,.64,-.43,.075);
    surf(22,32,(u,v)=>{const a=v*2*PI,w=.23*(1-.38*u)+.018*Math.sin(PI*u);return[x+w*Math.cos(a),.72+1.19*u,-.90-.15*u+.076*Math.sin(a)]},m);
    ell(x,1.91,-1.05,.145,.045,.075,m);
    box(.32,.43,.055,m,x,1.29,-.815,.026);
    med(.096,x,1.72,-.969);
    med(.087,s*.697,.72,-.14,s*PI/2);
  }
  // Low split screen, chrome stanchions, central mirror, red steering wheel.
  for(const s of [-1,1]){
    const a=[s*.015,1.01,.34],b=[s*.60,1.01,.34],c=[s*.58,1.29,.30],d=[s*.015,1.29,.30];
    plate([a,b,c,d],.008,glass,{r:.015,bev:0,inside:[0,1,-.1]});
    tube([a,b,c,d,a],.009,chrome,{bend:.02});
  }
  tube([[0,1.02,.33],[0,1.37,.32]],.014,chrome);ell(0,1.41,.32,.055,.053,.021,chrome);
  const steer=new THREE.Group();steer.position.set(.30,1.14,.10);steer.rotation.x=-.35;root.add(steer);
  torus(.159,.019,rv,0,0,0,'z',steer);
  cyl(.043,.043,.033,chrome,0,0,0,'z',24,steer);
  for(let i=0;i<3;i++){let a=i*2*PI/3;tube([[0,0,0],[Math.cos(a)*.145,Math.sin(a)*.145,0]],.009,chrome,{par:steer});}
  box(1.10,.12,.18,red,0,.98,.29,.03);
  for(let i=0;i<3;i++){cyl(.042,.042,.018,chrome,.17+i*.10,.997,.19,'z');cyl(.034,.034,.020,dark,.17+i*.10,.997,.177,'z');}
  // Exposed engine, twin four-port scoops and ribbed valve covers.
  box(.48,.42,.76,M.iron,0,.57,.87,.06);
  for(const s of [-1,1]){
    const c=box(.25,.17,.74,chrome,s*.28,.76,.86,.035);c.rotation.z=-s*.37;
    for(let i=0;i<8;i++)box(.23,.017,.023,M.alloy,s*.28,.85,.54+i*.087,.005);
    for(let i=0;i<4;i++){
      const z=.54+.17*i;
      tube([[s*.30,.64,z],[s*.48,.61,z],[s*.65,.39,z-.08],[s*.72,.30,z-.24]],.032,chrome,{bend:.08});
      tube([[s*.24,.83,z],[s*.15,.91,z-.07],[0,.79,z-.11]],.009,M.trim,{bend:.05});
    }
    tube([[s*.72,.30,.75],[s*.75,.30,.32],[s*.75,.30,-1.43]],.055,chrome,{bend:.12});
    cyl(.044,.044,.01,dark,s*.75,.30,-1.445,'z');
  }
  box(.82,.075,.69,gold,0,.92,.93,.036);
  for(const s of [-1,1]){
    box(.36,.13,.34,chrome,s*.22,1.055,.93,.052);
    for(let j=0;j<4;j++){const x=s*.22+(j-1.5)*.082;cyl(.036,.036,.012,dark,x,1.055,1.104,'z',24);torus(.035,.006,chrome,x,1.055,1.113);}
  }
  // Tall peaked grille and visible vertical bars.
  const grille=[[-.28,.39,1.64],[.28,.39,1.64],[.28,.88,1.64],[0,.98,1.64],[-.28,.88,1.64]];
  plate(grille,.046,dark,{r:.025,inside:[0,.6,1.1]});
  tube([...grille,grille[0]],.022,chrome,{bend:.028});
  for(let j=-7;j<=7;j++){const x=j*.034;let y=.97-Math.abs(x)*.30;tube([[x,.41,1.667],[x,y-.03,1.667]],.009,chrome);}
  for(const s of [-1,1]){
    lamp(.155,s*.48,.63,1.62);
    tube([[s*.48,.47,1.62],[s*.48,.55,1.62]],.024,chrome);
  }
  // Blue-green sculptural face emblem: first pass, not a validated likeness.
  const skin=vinyl(0x74c1d9),hair=vinyl(0x388b79),mouth=vinyl(0xce214d),collar=vinyl(0x753c8d),white=vinyl(0xf5e7e3);
  ell(0,.61,1.73,.108,.157,.052,skin);
  ell(0,.74,1.73,.112,.063,.049,hair);
  for(let j=0;j<7;j++)ell((j-3)*.026,.755+.018*Math.cos(j),1.75,.021,.045,.025,hair);
  for(const s of [-1,1]){ell(s*.043,.64,1.777,.027,.013,.009,white);ell(s*.043,.64,1.787,.009,.010,.005,dark);}
  ell(0,.608,1.788,.019,.025,.018,skin);
  tube([[-.061,.575,1.775],[-.03,.550,1.785],[.03,.550,1.785],[.061,.575,1.775]],.011,mouth,{bend:.03});
  ell(0,.465,1.73,.15,.055,.06,collar);
  // Blue driver's-side / red passenger-side decorative lanterns.
  for(const s of [-1,1]){
    const x=s*.68,z=.30,m=s>0?blue:red;
    cyl(.022,.042,.075,m,x,.75,z);
    cyl(.080,.055,.13,m,x,.86,z,'y',6);
    cyl(.086,.030,.058,m,x,.954,z,'y',6);
    ell(x,.995,z,.023,.025,.023,m);
    for(let i=0;i<6;i++){const a=i*PI/3;box(.019,.087,.019,glass,x+.065*Math.cos(a),.865,z+.065*Math.sin(a),.005);}
  }
  // Cycle fenders are curved surfaces, mounted over exposed tyres.
  for(const s of [-1,1])for(const [z,r,wx,w] of [[front,rf,.78,.16],[rear,rr,.775,.34]]){
    const x=s*wx,arc=z===front?1.60:1.72,R=r+.07;
    surf(24,10,(u,v)=>{const a=(u-.5)*arc;return [x+(v-.5)*(w+.065),r+R*Math.cos(a)+.018*Math.sin(PI*v),z+R*Math.sin(a)]},red);
    for(const side of [-1,1]){
      const pts=Array.from({length:13},(_,i)=>{const a=(i/12-.5)*arc;return[x+side*(w+.065)*.5,r+R*Math.cos(a),z+R*Math.sin(a)]});
      tube(pts,.009,gold,{bend:.025});
    }
    if(z===front)tube([[s*.66,.38,z-.08],[x,.60,z-.10],[x,.76,z-.10]],.023,orange,{bend:.10});
  }
  // Profile tyres and polished deep rims. Axle convention matches shared game.
  const wheels=[];
  for(const s of [-1,1])for(const [z,r,x,w] of [[front,rf,.78,.079],[rear,rr,.775,.165]]){
    const group=new THREE.Group(),bead=r*.62,profile=[[-w*.72,bead],[-w,bead+.055],[-w*.96,r-.045],[-w*.70,r-.012],[0,r],[w*.7,r-.012],[w*.96,r-.045],[w,bead+.055],[w*.72,bead]];
    add(tyreParts(profile).carcass,M.rubber,0,0,0,group);
    for(const t of [-.48,0,.48])torus(r-.009,.004,M.trim,w*t,0,0,'x',group,48);
    const lip=w*.86;
    cyl(bead,bead,w*1.64,M.alloy,0,0,0,'x',48,group);
    torus(bead-.009,.016,chrome,lip,0,0,'x',group,48);
    torus(bead-.009,.016,chrome,-lip,0,0,'x',group,48);
    cyl(bead*.78,bead*.78,.016,M.iron,lip+.002,0,0,'x',40,group);
    for(let i=0;i<5;i++){const a=i*2*PI/5;const sp=box(.026,.047,bead*.68,chrome,lip+.012,Math.sin(a)*bead*.38,Math.cos(a)*bead*.38,.009,group);sp.rotation.x=-a;}
    cyl(.062,.062,.035,chrome,lip+.023,0,0,'x',32,group);
    group.position.set(s*x,r,z);if(s<0)group.rotation.y=PI;root.add(group);wheels.push({node:group,of:group,front:z===front,r});
  }
  return {root,wheels,steer,name:'JOKERMOBILE — reference candidate',sub:'Preview only · dimensions estimated · fidelity unverified',length:4.18,height:1.95,centre:.9,cockpit:{eye:[.30,1.33,-.40],fov:76}};
}
