// Dylan's Off Road Track: the rental hut beside the start straight. Dylan, eight years old and fair-haired, sits at a trestle desk and
// asks which vehicle you want. He is built like the crowd (faceted, jointed, sculpted head from people.js), sized for a child of about 1.3 m.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {head, limbGeo, trunkGeo, join} from '../people.js';
import {HALF, TENT_K} from './track.js';

export function makeDesk(scene, T, ground) {
  const V3 = THREE.Vector3, s0 = T.S[((TENT_K % T.N) + T.N) % T.N];
  const off = HALF + 8, cx = s0.x + s0.tz * off, cz = s0.z - s0.tx * off;           // to the left of the straight
  const ry = Math.atan2(-s0.tz, s0.tx);                                              // the open front faces the dirt
  const std = o => new THREE.MeshStandardMaterial({roughness: .9, envMapIntensity: .3, ...o});
  const root = new THREE.Group(); scene.add(root);
  let gy = -1e9; for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3], [0, 0]]) { const x = cx + Math.cos(ry) * a + Math.sin(ry) * b, z = cz - Math.sin(ry) * a + Math.cos(ry) * b; gy = Math.max(gy, ground(x, z)); }
  root.position.set(cx, gy + .05, cz); root.rotation.y = ry;
  const add = (geo, mat, x, y, z, par = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };

  // Open-backed beach rental hut. Repeated timber, leaves and thatch are batched by finish.
  let seed=1526;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const wood=std({color:0x7a5030}),ink=std({color:0x263939}),brass=std({color:0xbd8650,metalness:.68,roughness:.35});
  // Sun-bleached, unpainted timber: horizontal grain, knots and fine dry splits.
  const planks=['#8d7963','#a18e77','#756653','#b2a18a'].map((base,k)=>{
    const cv=document.createElement('canvas');cv.width=1024;cv.height=128;const g=cv.getContext('2d');g.fillStyle=base;g.fillRect(0,0,1024,128);
    let n=471+k*421;const rnd=()=>((n=n*16807%2147483647)/2147483647);
    for(let j=0;j<230;j++){const x=rnd()*1024,y=rnd()*128,len=40+rnd()*900;g.strokeStyle=j%3===0?'rgba(233,220,196,.21)':'rgba(43,32,21,.17)';g.lineWidth=.5+rnd()*2;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+len*.35,y+(rnd()-.5)*8,x+len*.7,y+(rnd()-.5)*5,x+len,y+(rnd()-.5)*3);g.stroke();}
    for(let j=0;j<3;j++){const x=90+rnd()*820,y=24+rnd()*80;for(let i=1;i<=7;i++){g.strokeStyle='rgba(53,39,26,.25)';g.lineWidth=1;g.beginPath();g.ellipse(x,y,i*5.8,i*1.6,.02,0,Math.PI*2);g.stroke();}}
    g.fillStyle='rgba(39,27,19,.21)';g.fillRect(0,0,1024,4);g.fillRect(0,124,1024,4);
    const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;return std({map,roughness:1});
  });
  const green=[0x42803d,0x658034,0x325a33].map(color=>std({color}));
  const palm=[0x9b6b32,0xb28443,0xd2a75c,0x75482c].map(color=>std({color}));
  const glow=std({color:0xffdd8a,emissive:0xffb342,emissiveIntensity:2.4});
  const parts=new Map();
  function place(geo,m,x,y,z,rx=0,ry=0,rz=0){
    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  const boardAt=(m,x,y,z,w,h,d,angle=0)=>place(new THREE.BoxGeometry(w,h,d),m,x,y,z,angle);
  function rod(a,b,r,m){
    const A=new V3(...a),B=new V3(...b),D=B.clone().sub(A);
    const geo=new THREE.CylinderGeometry(r,r,D.length(),7);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),D.normalize()));
    place(geo,m,...A.lerp(B,.5).toArray());
  }
  // Roadside longhorn skull office: rough adobe wings and a sculpted, hollow bone-white entrance.
  const plaster=document.createElement('canvas');plaster.width=512;plaster.height=512;const pg=plaster.getContext('2d');pg.fillStyle='#b8aa91';pg.fillRect(0,0,512,512);
  for(let i=0;i<12000;i++){const k=random(),x=random()*512,y=random()*512;pg.fillStyle=k<.5?'rgba(73,49,35,.13)':'rgba(246,232,205,.16)';pg.fillRect(x,y,.5+random()*5,.5+random()*4);}
  for(let i=0;i<56;i++){const x=random()*512,y=random()*512;pg.strokeStyle=i%3?'rgba(78,63,44,.12)':'rgba(247,234,211,.16)';pg.lineWidth=.7+random()*1.4;pg.beginPath();pg.moveTo(x,y);pg.lineTo(x+random()*18-9,y+random()*13);pg.lineTo(x+random()*28-14,y+15+random()*12);pg.stroke();}
  const pt=new THREE.CanvasTexture(plaster);pt.colorSpace=THREE.SRGBColorSpace;
  const adobe=std({color:0xab8473,map:pt,bumpMap:pt,bumpScale:.065}),bone=std({color:0xf2eee2,map:pt,bumpMap:pt,bumpScale:.045}),horn=std({color:0xcabca2,map:pt,bumpMap:pt,bumpScale:.065}),socket=std({color:0x3a3128}),trim=std({color:0x815343});
  boardAt(wood,0,-.15,0,5.8,.22,3.8);
  for(let i=0;i<19;i++)boardAt(planks[i%4],0,-.025,i*.2-1.8,5.8,.05,.194);
  // Rear opening remains genuine geometry for the desert view from Dylan's desk.
  const timberBoards=[];
  function timber(x,y,z,w,h,d,axis='x',base=0){
   const n=Math.max(1,Math.round(h/.205));for(let i=0;i<n;i++){
    const p={x,y:y-h/2+(i+.5)*h/n,z,w,h:h/n-.009,d,axis,mat:planks[(base+i)%4]};timberBoards.push(p);
    boardAt(p.mat,p.x,p.y,p.z,p.w,p.h,p.d);
   }
  }
  timber(-1.83,1.4,-1.85,2.15,2.8,.19);timber(2.45,1.4,-1.85,.85,2.8,.19);timber(.7,.37,-1.85,2.9,.74,.19);timber(.7,2.5,-1.85,2.9,.6,.19);
  for(const x of [-2.75,2.75]){timber(x,1.42,-.1,.19,2.84,3.75,'z',1);for(const z of [-1.7,0,1.6])boardAt(wood,x,1.4,z,.22,2.8,.18);}
  for(let i=0;i<19;i++){const z=-1.9+i*.205,p={x:0,y:2.88,z,w:5.8,h:.12,d:.196,axis:'x',mat:planks[i%4]};timberBoards.push(p);boardAt(p.mat,p.x,p.y,p.z,p.w,p.h,p.d);}
  for(const x of [-2.45,-.8,.8,2.45])boardAt(wood,x,2.78,-.05,.14,.18,3.9);
  // Building frontage follows the reference's elongated nasal arch, with an open walk-through rather than a black painted door.
  const facade=new THREE.Shape();facade.moveTo(-1.58,0);facade.lineTo(-1.75,1.12);facade.quadraticCurveTo(-2.04,1.62,-1.84,2.22);facade.quadraticCurveTo(-1.54,2.85,-1.64,3.25);facade.quadraticCurveTo(-.75,3.74,0,3.58);facade.quadraticCurveTo(.83,3.76,1.64,3.25);facade.quadraticCurveTo(1.53,2.85,1.84,2.22);facade.quadraticCurveTo(2.04,1.62,1.75,1.12);facade.lineTo(1.58,0);facade.lineTo(.88,0);facade.lineTo(.76,1.28);facade.quadraticCurveTo(.65,2.0,0,2.08);facade.quadraticCurveTo(-.65,2.0,-.76,1.28);facade.lineTo(-.88,0);facade.closePath();
  // Eye cavities pierce the pale sculpted facade.
  for(const side of [-1,1]){const hole=new THREE.Path();hole.absellipse(side*1.28,1.94,.29,.49,0,Math.PI*2,true,side*.27);facade.holes.push(hole);}
  const faceGeo=new THREE.ExtrudeGeometry(facade,{depth:.72,bevelEnabled:true,bevelSize:.23,bevelThickness:.25,bevelSegments:6,curveSegments:24});add(faceGeo,bone,0,.02,1.72);
  // Rounded sculpted brow and cheek ridges give the facade real depth instead of a flat sign.
  const ridge=(points,rx,mat=bone)=>{const curve=new THREE.CatmullRomCurve3(points.map(p=>new V3(...p)));return add(new THREE.TubeGeometry(curve,20,rx,10,false),mat,0,0,0);};
  for(const side of [-1,1]){
    ridge([[side*.70,2.59,2.24],[side*1.04,2.68,2.29],[side*1.38,2.57,2.27],[side*1.65,2.32,2.20]],.115);
    ridge([[side*1.63,1.80,2.20],[side*1.47,1.44,2.27],[side*1.10,.94,2.26],[side*.98,.46,2.21]],.095);
    ridge([[side*.29,3.32,2.24],[side*.40,2.95,2.26],[side*.47,2.56,2.24],[side*.55,2.19,2.23]],.075);
  }
  // Sculpted orbital rims and tapered nasal bones, with the doorway kept clear.
  for(const side of [-1,1]){
    const orbital=new THREE.Mesh(new THREE.TorusGeometry(.39,.105,10,32),bone);
    orbital.scale.set(.91,1.38,1.25);orbital.rotation.z=side*.27;orbital.position.set(side*1.28,1.94,2.48);root.add(orbital);
    ridge([[side*.94,2.72,2.42],[side*.78,2.35,2.63],[side*.89,1.75,2.69],[side*1.04,.88,2.52]],.15);
    const cheek=add(new THREE.SphereGeometry(1,20,14),bone,side*1.52,1.25,2.31);cheek.scale.set(.32,.62,.38);cheek.rotation.z=side*.24;
  }
  // Low adobe foundation with a walkable front threshold and no visible floating deck.
  const footing=std({color:0x9b826a,map:pt,roughness:1});
  for(const side of [-1,1]){const local=new V3(side*2.36,0,1.55),world=root.localToWorld(local.clone());const depth=Math.max(.22,gy-ground(world.x,world.z)+.17);boardAt(footing,side*2.36,-depth*.5,1.55,1.1,depth,.65);}
  boardAt(footing,0,-.08,2.24,1.72,.16,.69);
  const horns=[];
  for(const side of [-1,1]){
    timber(side*2.35,1.22,1.78,1.15,2.44,.19,'x',2);
    // Fully volumetric horns: compound sweep in depth, oval sections, tapered tips and weathered growth bands.
    const curve=new THREE.CatmullRomCurve3([new V3(side*1.45,3.15,2.04),new V3(side*2.8,3.08,1.78),new V3(side*4.03,3.5,1.48),new V3(side*4.75,4.68+(side>0?.46:0),1.78),new V3(side*5.5,5.13+(side>0?.52:0),2.28),new V3(side*6.95,5.18+(side>0?.54:0),2.92)]);
    const F=curve.computeFrenetFrames(64,false),p=[],uv=[],ind=[],colors=[];
    const baseColor=new THREE.Color(0xc9b69a),tipColor=new THREE.Color(0x77634b);
    for(let i=0;i<=64;i++){const t=i/64,c=curve.getPointAt(t),r=.58*Math.pow(1-t,.82)+.008;for(let j=0;j<=24;j++){const a=j/24*Math.PI*2,rr=r*(1+.035*Math.cos(a*5)+.025*Math.sin(i*1.7));const q=c.clone().addScaledVector(F.normals[i],Math.cos(a)*rr).addScaledVector(F.binormals[i],Math.sin(a)*rr*.82);p.push(...q.toArray());uv.push(t*2,j/24);const col=baseColor.clone().lerp(tipColor,Math.pow(t,2.6)*.75).multiplyScalar(.94+.06*Math.cos(i*1.7)+.035*Math.cos(a*5));colors.push(col.r,col.g,col.b);if(i<64&&j<24){const k=i*25+j;ind.push(k,k+25,k+1,k+1,k+25,k+26);}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(ind);g.computeVertexNormals();
    const hornFinish=std({color:0xffffff,vertexColors:true,roughness:.83,bumpMap:pt,bumpScale:.035,side:THREE.DoubleSide});horns.push({mesh:add(g,hornFinish,0,0,0),side});
    const boss=add(new THREE.SphereGeometry(1,20,14),bone,side*1.48,3.15,2.03);boss.scale.set(.66,.59,.53);

  }
  // Ground-hugging sand drifts bank against the walls, leaving the entry and walking route clear.
  const sandMat=std({color:0xb99a70,roughness:1});
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const x=side*(2.82+.15*Math.sin(i*2)),z=-1.65+i*.61;
    const w=root.localToWorld(new V3(x,0,z));const y=ground(w.x,w.z)-root.position.y;
    const drift=add(new THREE.SphereGeometry(1,16,8),sandMat,x,y-.06,z);drift.scale.set(.68,.28+.08*Math.sin(i),.74);
  }
  for(let i=0;i<5;i++){
    const x=-2.4+i*1.2,z=-2.03,w=root.localToWorld(new V3(x,0,z));
    const drift=add(new THREE.SphereGeometry(1,16,8),sandMat,x,ground(w.x,w.z)-root.position.y-.08,z);drift.scale.set(.83,.31,.66);
  }
  // Hairline weathering down the forehead.
  const crack=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(.06,3.51,2.27),new V3(.02,3.22,2.27),new V3(.10,2.95,2.27),new V3(.035,2.72,2.27)]),new THREE.LineBasicMaterial({color:0x9c9382}));root.add(crack);
  const hutSign=document.createElement('canvas');hutSign.width=512;hutSign.height=256;const hx=hutSign.getContext('2d');hx.fillStyle='#ac8270';hx.fillRect(0,0,512,256);hx.fillStyle='#3b2b22';hx.font='bold 46px Georgia';hx.textAlign='center';hx.fillText('DYLAN’S',256,92);hx.fillText('OFF-ROAD',256,164);hx.font='26px Georgia';hx.fillText('ENTRIES',256,217);const ht=new THREE.CanvasTexture(hutSign);ht.colorSpace=THREE.SRGBColorSpace;add(new THREE.PlaneGeometry(1.06,.65),std({map:ht}),2.35,1.64,2.04);
  // The candy is inside clear glass, with separate coloured gummies and curved worms.
  const candy=[0xe33b23,0xfcb424,0x76ad20,0xc91654,0xff8127].map(color=>std({color,roughness:.26}));
  const glass=std({color:0xbfeaff,roughness:.11,transparent:true,opacity:.2,depthWrite:false});
  for(const s of [-1,1]){
    const x=s*.68;
    place(new THREE.CylinderGeometry(.104,.104,.255,26),glass,x,.758,.115);
    for(const y of [.641,.875])place(new THREE.TorusGeometry(.103,.008,6,28),brass,x,y,.115,Math.PI/2);
    place(new THREE.CylinderGeometry(.109,.109,.026,24),brass,x,.896,.115);
    for(let i=0;i<39;i++){
      const a=i*2.4,b=.072*Math.sin(a),z=.115+.072*Math.cos(a),y=.656+i*.0049;
      if(s===1)place(new THREE.TorusGeometry(.024,.009,6,12,3.5),candy[i%5],x+b,y,z,.4,a,-a);
      else for(const [dx,dy,r] of [[0,0,.019],[0,.02,.014],[-.012,.032,.007],[.012,.032,.007]])
        place(new THREE.SphereGeometry(r,6,5),candy[i%5],x+b+dx,y+dy,z);
    }
  }
  for(const [m,geos] of parts){
    add(mergeGeometries(geos),m,0,0,0);
    for(const geo of geos)geo.dispose();
  }

  // the desk: a trestle table with a front board lettered for the entry
  const board = document.createElement('canvas'); board.width = 512; board.height = 128; { const x = board.getContext('2d'); x.fillStyle = '#efe3c0'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#7a2a1e'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 112); x.fillStyle = '#7a2a1e'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 50px "Franklin Gothic Medium","Arial Narrow",Arial,sans-serif'; x.fillText('ENTRIES', 256, 46); x.font = '700 26px "Franklin Gothic Medium","Arial Narrow",Arial,sans-serif'; x.fillText('DYLAN’S OFF ROAD TRACK', 256, 92); }
  const btex = new THREE.CanvasTexture(board); btex.colorSpace = THREE.SRGBColorSpace;
  for(let i=0;i<5;i++)add(new THREE.BoxGeometry(1.9+(i%2)*.018,.055,.154),planks[i%4],0,.6,-.41+i*.16);
  for(const x of [-.82,.82]){
    for(const z of [-.36,.17]){const leg=add(new THREE.BoxGeometry(.075,.59,.075),planks[2],x,.30,z);leg.rotation.x=z<0?.12:-.12;}
    add(new THREE.BoxGeometry(.085,.085,.66),planks[1],x,.21,-.1);
  }
  add(new THREE.BoxGeometry(1.72,.075,.085),planks[0],0,.23,-.1);
  add(new THREE.BoxGeometry(1.9, .5, .03), std({map: btex}), 0, .33, .29);
  // Open trestle sides retain visible joinery instead of solid box panels.
  add(new THREE.BoxGeometry(.36, .005, .26), std({color: 0xf1ead4}), -.5, .63, -.05).rotation.y = .12;             // an entry sheet
  add(new THREE.BoxGeometry(.3, .01, .22), std({color: 0xe7dfc5}), .45, .63, .02).rotation.y = -.2;
  add(new THREE.CylinderGeometry(.04, .035, .09, 10), std({color: 0x3c4a5a}), .78, .67, -.3);                    // a pen cup
  const chair = std({color: 0x5a4a38}); add(new THREE.BoxGeometry(.42, .04, .4), chair, 0, .29, -.76); add(new THREE.BoxGeometry(.42, .5, .03), chair, 0, .55, -.97);
  for (const [x, z] of [[-.18, -.6], [.18, -.6], [-.18, -.93], [.18, -.93]]) add(new THREE.CylinderGeometry(.02, .02, .3, 6), chair, x, .15, z);

  // The original house geometry is retained until impact; horns and banked sand are independent.
  const housePieces=root.children.filter(o=>!horns.some(h=>h.mesh===o)&&o.material!==sandMat);
  // Dylan: the crowd's build at 0.77 of an adult's, seated, fair hair, a red shirt and khaki shorts
  const skin = 0xc4906c, shirt = 0x191a1c, shorts = 0x9c8a62, shoe = 0xe0dccf, sock = 0xe9e5da, wide = .86;
  const T_ = [[.90, .140, .09, .11], [1.0, .165, .105, .11], [1.1, .150, .10, .09], [1.22, .165, .118, .10], [1.36, .195, .128, .112], [1.45, .19, .10, .10], [1.50, .10, .07, .07]].map(([y, w, f, b]) => [y, w * wide * 1.10, f * wide * 1.08, b * wide * 1.08]);
  const list = [trunkGeo(T_, i => i < 1 ? shorts : i === 1 ? 0x3a3026 : shirt)];
  for (const x of [-1, 1]) {
    list.push(limbGeo([[x * .085, .94, 0, .085 * wide], [x * .095, .92, .22, .07], [x * .10, .90, .42, .052]], () => shorts));                                      // thigh, forward
    list.push(limbGeo([[x * .10, .90, .42, .05], [x * .10, .70, .45, .04], [x * .10, .56, .46, .03]], i => i ? sock : skin));                                       // shin down
    list.push(limbGeo([[x * .10, .53, .40, .04, .04], [x * .10, .50, .48, .05, .05], [x * .10, .485, .59, .04, .028]], () => shoe, 7));
    const sh = [x * .2 * wide, 1.40, 0], el = [x * .27, 1.13, .13], wr = [x * .15, 1.29, .50];
    list.push(limbGeo([[...sh, .06], [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2, el[2] / 2, .048], [...el, .036]], () => shirt, 7));
    list.push(limbGeo([[...el, .037], [(el[0] + wr[0]) / 2, (el[1] + wr[1]) / 2, (el[2] + wr[2]) / 2, .031], [...wr, .026]], () => shirt, 7));
    list.push(limbGeo([[...wr, .024], [wr[0] - x * .01, wr[1] - .005, wr[2] + .06, .03, .014], [wr[0] - x * .02, wr[1] - .01, wr[2] + .12, .008, .008]], () => skin, 7));
  }
  list.push(limbGeo([[0, 1.47, 0, .046], [0, 1.58, .005, .04]], () => skin));
  const boy = new THREE.Group(); boy.scale.setScalar(.77); boy.position.set(0, -.373, -.76); root.add(boy);
  const body = new THREE.Mesh(join(list), new THREE.MeshStandardMaterial({vertexColors: true, roughness: .85, flatShading: true})); body.castShadow = true; boy.add(body);
  const hd = head('dylan',true); hd.position.set(0, 1.674, .005); hd.scale.multiplyScalar(1.13); boy.add(hd);

  // Standing host uses the identical sculpted head and child proportions; articulated limbs walk and gesture.
  const host=new THREE.Group();root.add(host);host.scale.setScalar(.77);host.visible=false;
  const sm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});
  function segment(parent,geo){const m=new THREE.Mesh(geo,sm);m.castShadow=true;parent.add(m);return m;}
  segment(host,join([trunkGeo(T_,i=>i<1?shorts:i===1?0x3a3026:shirt),limbGeo([[0,1.47,0,.046],[0,1.58,.005,.04]],()=>skin)]));
  const standingHead=head('dylan',true);standingHead.position.set(0,1.674,.005);standingHead.scale.multiplyScalar(1.13);host.add(standingHead);
  const legs=[],arms=[];
  for(const side of [-1,1]){
    const leg=new THREE.Group();leg.position.set(side*.085,.94,0);host.add(leg);
    segment(leg,limbGeo([[0,0,0,.075],[0,-.23,.015,.065],[0,-.44,.025,.045]],()=>shorts));
    const shin=new THREE.Group();shin.position.set(0,-.44,.025);leg.add(shin);
    segment(shin,join([limbGeo([[0,0,0,.045],[0,-.22,0,.04],[0,-.36,0,.03]],i=>i?sock:skin),limbGeo([[0,-.37,-.04,.045,.04],[0,-.40,.045,.055,.04],[0,-.41,.14,.04,.024]],()=>shoe,7)]));legs.push({leg,shin,side});
    const arm=new THREE.Group();arm.position.set(side*.17,1.40,0);host.add(arm);
    segment(arm,join([limbGeo([[0,0,0,.06],[side*.06,-.18,0,.048],[side*.075,-.29,.025,.036]],()=>shirt,7),limbGeo([[side*.075,-.29,.025,.035],[side*.065,-.44,.035,.026],[side*.055,-.53,.05,.026]],()=>shirt,7),limbGeo([[side*.055,-.53,.05,.025],[side*.055,-.61,.08,.013]],()=>skin,7)]));arms.push({arm,side});
  }
  // Same hoodie in both poses, with a hood folded behind the neck, drawstrings, pocket and a flame-style skate graphic.
  const hoodieMat=std({color:0x191a1c,roughness:1}),seamMat=std({color:0x28292a,roughness:1}),cordMat=std({color:0x3d3c3a});
  const graphic=document.createElement('canvas');graphic.width=512;graphic.height=256;const gc=graphic.getContext('2d');
  gc.clearRect(0,0,512,256);gc.textAlign='center';gc.textBaseline='middle';gc.font='italic 900 86px Impact,Arial Black,sans-serif';
  const fire=gc.createLinearGradient(0,28,0,158);fire.addColorStop(0,'#ffef38');fire.addColorStop(.45,'#ffd52d');fire.addColorStop(1,'#f0441b');
  for(let i=0;i<17;i++){const x=36+i*27,y=74+9*Math.sin(i*2.2),h=28+24*Math.abs(Math.sin(i*3.1));gc.beginPath();gc.moveTo(x-9,y+20);gc.bezierCurveTo(x-18,y-9,x+13,y-h*.55,x+3,y-h);gc.bezierCurveTo(x+26,y-h*.55,x+3,y-2,x+13,y+20);gc.closePath();gc.fillStyle=fire;gc.strokeStyle='#d73314';gc.lineWidth=2;gc.stroke();gc.fill();}
  gc.lineWidth=5;gc.strokeStyle='#e53816';gc.strokeText('THRASHER',256,117,460);gc.fillStyle=fire;gc.fillText('THRASHER',256,117,460);gc.font='italic 700 26px Arial';gc.fillStyle='#f96b25';gc.fillText('M A G A Z I N E',256,182);
  const tex=new THREE.CanvasTexture(graphic);tex.colorSpace=THREE.SRGBColorSpace;
  const decalMat=new THREE.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2});
  function dressHoodie(g){
    const hood=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),hoodieMat);hood.scale.set(.145,.18,.085);hood.position.set(0,1.49,-.105);hood.rotation.x=-.22;g.add(hood);
    const collar=new THREE.Mesh(new THREE.TorusGeometry(.077,.016,8,22),seamMat);collar.rotation.x=Math.PI/2;collar.position.set(0,1.505,0);g.add(collar);
    const art=new THREE.Mesh(new THREE.PlaneGeometry(.34,.17,12,6),decalMat);const p=art.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.003-.052*(Math.abs(x)/.17)**2-.018*Math.max(0,y/.085));}p.needsUpdate=true;art.position.set(0,1.325,.131);g.add(art);
    const pocket=new THREE.Mesh(new THREE.SphereGeometry(1,14,8),hoodieMat);pocket.scale.set(.133,.067,.022);pocket.position.set(0,1.115,.101);g.add(pocket);
    for(const side of [-1,1]){const curve=new THREE.CatmullRomCurve3([new V3(side*.037,1.492,.088),new V3(side*.046,1.45,.117),new V3(side*.038,1.416,.123)]);g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,8,.004,5,false),cordMat));}
  }
  boy.visible=false;dressHoodie(host);
  // Exterior-only introduction. Dylan begins just inside the open skull doorway.
  const route=[new V3(0,0,1.08),new V3(0,0,2.75),new V3(2.0,0,3.8),new V3(4.3,0,3.6),new V3(5.0,0,.6),new V3(5.3,0,-4.8)];
  const routeCurve=new THREE.CatmullRomCurve3(route),wp=new V3(),dp=new V3();
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  // Lightweight windblown sand during the exterior walk; no extra textures or simulation.
  const dustCount=100,dustPositions=new Float32Array(dustCount*3),dustGeo=new THREE.BufferGeometry();
  dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPositions,3));
  const dustCanvas=document.createElement('canvas');dustCanvas.width=dustCanvas.height=32;
  const dc=dustCanvas.getContext('2d'),dg=dc.createRadialGradient(16,16,0,16,16,16);dg.addColorStop(0,'rgba(255,235,198,.65)');dg.addColorStop(1,'rgba(255,235,198,0)');dc.fillStyle=dg;dc.fillRect(0,0,32,32);
  const windDust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xd6b88a,map:new THREE.CanvasTexture(dustCanvas),size:.24,transparent:true,opacity:.55,depthWrite:false}));windDust.frustumCulled=false;windDust.visible=false;root.add(windDust);
  function present(time){
    const walking=time>=8&&time<21;
    boy.visible=false;host.visible=time>=8;
    const u=Math.max(0,Math.min(1,(time-8)/13));routeCurve.getPointAt(u,wp);routeCurve.getTangentAt(u,dp);
    windDust.visible=walking;
    if(walking){for(let i=0;i<dustCount;i++){const u=((i*.618033+time*.38)%1),x=wp.x-4+u*8,z=wp.z+2.8*Math.sin(i*2.39+time*.75)+.45*Math.sin(u*9);const w=root.localToWorld(new V3(x,0,z));dustPositions[i*3]=x;dustPositions[i*3+1]=ground(w.x,w.z)-root.position.y+.08+.65*Math.pow(Math.sin(u*Math.PI),2)*(.3+.7*Math.abs(Math.sin(i*1.7)));dustPositions[i*3+2]=z;}dustGeo.attributes.position.needsUpdate=true;}
    host.position.copy(wp);root.updateMatrixWorld(true);const w=root.localToWorld(wp.clone());host.position.y=ground(w.x,w.z)-root.position.y;if(Math.abs(wp.x)<2.9&&Math.abs(wp.z)<1.9)host.position.y=Math.max(0,host.position.y);
    const phase=(time-8)*5.5,swagger=Math.sin(phase*.5);
    host.rotation.set(walking?.022:0,walking?Math.atan2(dp.x,dp.z)+.045*swagger:.25,walking?.035*swagger:0);
    for(const {leg,shin,side} of legs){const swing=Math.sin(phase)*side,kick=Math.pow(Math.max(0,swing),4),accent=.7+.3*Math.sin(phase*.25+side);leg.rotation.x=walking?-.46*swing-.26*kick*accent:0;leg.rotation.z=walking?side*(.06+.05*kick):0;shin.rotation.x=walking?Math.max(0,-swing)*.66:0;}
    for(const {arm,side} of arms){arm.rotation.x=walking?Math.sin(phase)*side*.21+.06:0;arm.rotation.z=walking?side*(.10+.055*Math.sin(phase*.5+side)):side*(side===1?.85+.1*Math.sin(time*3):.12);}
    standingHead.rotation.y=walking?.09*Math.sin(phase*.3):.27;standingHead.rotation.z=walking?.025*swagger:0;
    host.updateMatrixWorld(true);let correction=Infinity;for(const {shin} of legs){for(const z of [-.04,.07,.14]){const foot=shin.localToWorld(new V3(0,-.43,z));const local=root.worldToLocal(foot.clone());const deck=Math.abs(local.x)<2.9&&Math.abs(local.z)<1.9;const floor=deck?Math.max(root.position.y,ground(foot.x,foot.z)):ground(foot.x,foot.z);correction=Math.min(correction,foot.y-floor);}}if(Number.isFinite(correction))host.position.y-=correction;
  }
  // A separate animated copy for location films. The desk host never moves out of its approved opening.
  function cinematicWalker(){
    const actor=host.clone(true),map=new Map(),bind=(a,b)=>{map.set(a,b);a.children.forEach((q,i)=>bind(q,b.children[i]));};bind(host,actor);actor.visible=false;scene.add(actor);
    function walk(x,z,yaw,time){actor.visible=true;actor.position.set(x,ground(x,z),z);const phase=time*5.5,swagger=Math.sin(phase*.5);actor.rotation.set(.022,yaw+.045*swagger,.035*swagger);
      for(const {leg,shin,side} of legs){const swing=Math.sin(phase)*side,kick=Math.pow(Math.max(0,swing),4);map.get(leg).rotation.set(-.46*swing-.26*kick,0,side*(.06+.05*kick));map.get(shin).rotation.x=Math.max(0,-swing)*.66;}
      for(const {arm,side} of arms){map.get(arm).rotation.set(Math.sin(phase)*side*.21+.06,0,side*(.10+.055*Math.sin(phase*.5+side)));}
      map.get(standingHead).rotation.set(0,.09*Math.sin(phase*.3),.025*swagger);
      actor.updateMatrixWorld(true);let correction=Infinity;for(const {shin} of legs)for(const d of [-.04,.07,.14]){const foot=map.get(shin).localToWorld(new V3(0,-.43,d));correction=Math.min(correction,foot.y-ground(foot.x,foot.z));}if(Number.isFinite(correction))actor.position.y-=correction;
      return actor.position.clone();}
    return {walk,hide(){actor.visible=false;}};
  }
  function hostWorld(){root.updateMatrixWorld(true);return root.localToWorld(host.position.clone());}
  function introductionCamera(camera,time){
    root.updateMatrixWorld(true);
    const a=routeCurve.getPointAt(Math.max(0,Math.min(1,(time-8)/13))),aspect=Math.max(.5,camera.aspect);
    // Fixed panoramic opening, then a deliberate dolly towards the entire paddock.
    const wide=new V3(9,58,122),wideLook=new V3(0,5,-23),office=new V3(2,13,42),officeLook=new V3(0,2.7,-10);
    if(aspect<1){wide.z*=1.35;office.z*=1.25;}
    let eye,look,fov;
    if(time<2.8){eye=wide.clone();look=wideLook.clone();fov=62;}
    else if(time<6.2){const k=ease((time-2.8)/3.4);eye=wide.clone().lerp(office,k);look=wideLook.clone().lerp(officeLook,k);fov=62-6*k;}
    else if(time<9.5){eye=office.clone();look=officeLook.clone();fov=56;}
    else{const k=ease((time-9.5)/2.6),close=a.clone().add(new V3(11,2.1,22));eye=office.clone().lerp(close,k);look=officeLook.clone().lerp(a.clone().add(new V3(.15,.88,0)),k);fov=56-48*k;}
    const ep=root.localToWorld(eye);ep.y=Math.max(ep.y,ground(ep.x,ep.z)+1.5);
    camera.position.copy(ep);camera.up.set(0,1,0);camera.lookAt(root.localToWorld(look));camera.fov=fov;camera.updateProjectionMatrix();
  }

  // from the front of the desk, a little to one side and at the height of a standing adult's chest
  const eyeAt = new V3(.31, 1.16, 2.32), lookAt = new V3(0, .93, -.72);
  function cameraAt(camera, t) {
    root.updateMatrixWorld(true);
    // Keep Dylan above the vehicle strip on landscape phones.
    lookAt.set(1.8,1.5,0);
    eyeAt.set(4.2,3.5,10.5 + Math.max(0,1-camera.aspect)*4);
    camera.position.copy(root.localToWorld(eyeAt.clone().add(new V3(Math.sin(t * .3) * .12, 0, 0)))); camera.up.set(0, 1, 0); camera.lookAt(root.localToWorld(lookAt.clone())); camera.fov = 64; camera.updateProjectionMatrix();
  }
  let broken=false,reaction=0;
  const splinterGeo=new THREE.BoxGeometry(1,1,1);
  function smash(P,car,fling){
    if(broken||Math.hypot(P.vx,P.vz)<.65||Math.abs(P.y-root.position.y)>3)return false;
    const q=root.worldToLocal(new V3(P.x,P.y,P.z)),a=P.h-root.rotation.y,
      w=car.collisionWidth||1.3,l=car.collisionHalf||2;
    const wx=Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*l,wz=Math.abs(Math.sin(a))*w+Math.abs(Math.cos(a))*l;
    if(Math.abs(q.x)>2.9+wx||Math.abs(q.z)>2.5+wz)return false;
    broken=true;reaction=3.8;root.updateMatrixWorld(true);
    const parts=[];
    for(const o of housePieces)o.visible=false;
    // Reuse the actual board locations and finishes: split long boards into pieces with exposed timber ends.
    for(let i=0;i<timberBoards.length;i++){
      const p=timberBoards[i],along=p.axis==='z'?p.d:p.w,n=along>2.4?2:1;
      for(let k=0;k<n;k++){
       const s=along/n,offset=(k-(n-1)/2)*s,geo=splinterGeo,m=new THREE.Mesh(geo,p.mat);
       m.scale.set(p.axis==='z'?p.w:s*.92,p.h,p.axis==='z'?s*.92:p.d);
       m.position.copy(root.localToWorld(new V3(p.x+(p.axis==='x'?offset:0),p.y,p.z+(p.axis==='z'?offset:0))));
       m.quaternion.copy(root.quaternion);m.castShadow=m.receiveShadow=true;parts.push({obj:m,r:.13,flat:false});
      }
    }
    // Painted skull frontage is a timber-backed scenic shell, not masonry.
    for(let i=0;i<27;i++){
      const x=(random()-.5)*3.4,y=.25+random()*3.1,z=2.1,m=new THREE.Mesh(splinterGeo,i%3?bone:planks[i%4]);
      m.scale.set(.18+random()*.44,.12+random()*.33,.045+random()*.07);
      m.position.copy(root.localToWorld(new V3(x,y,z)));m.rotation.set(random()*.5,root.rotation.y,random()*.4);m.castShadow=true;parts.push({obj:m,r:.12,flat:false});
    }
    for(const h of horns){
      const m=h.mesh.clone();m.geometry=h.mesh.geometry.clone();
      // Recenter the horn about its local bounding-box centre for the debris spin.
      m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(new V3());m.geometry.translate(-c.x,-c.y,-c.z);m.position.copy(root.localToWorld(c));m.quaternion.copy(root.quaternion);
      m.castShadow=m.receiveShadow=true;h.mesh.visible=false;parts.push({obj:m,r:.50,flat:false,disposeGeometry:true});
    }
    fling(parts,P.vx,P.vz,.75);
    return true;
  }
  function reactionTick(dt,P){
    if(reaction<=0)return 0;reaction=Math.max(0,reaction-dt);
    const local=root.worldToLocal(new V3(P.x,P.y,P.z));
    host.visible=true;host.rotation.y=Math.atan2(local.x-host.position.x,local.z-host.position.z);
    standingHead.rotation.y=Math.sin((3.8-reaction)*17)*.48;
    standingHead.rotation.z=Math.sin((3.8-reaction)*12)*.10;
    for(const {arm,side} of arms){arm.rotation.x=-.35;arm.rotation.z=side*.56;}
    return reaction;
  }
  function resetDamage(){broken=false;reaction=0;housePieces.forEach(o=>o.visible=true);horns.forEach(h=>{h.mesh.visible=true;h.mesh.position.y=0;});}
  const busy = () => { boy.visible=false; };   // he looks round at you, and about
  return {cameraAt, introductionCamera,present,hostWorld,cinematicWalker,smash,reactionTick,resetDamage,get reaction(){return reaction;},hostHeading:()=>root.rotation.y+host.rotation.y,update:busy,position:root.position,displayPoint:()=>root.localToWorld(new V3(5.5,0,-.6)),yaw:ry};
}
