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
  // Weathered open-front desert registration shack, with an unobstructed exit beside the desk.
  boardAt(wood,0,-.15,0,5.8,.22,3.8);
  for(let i=0;i<19;i++)boardAt(planks[i%4],0,-.025,i*.2-1.8,5.8,.05,.194);
  for(const side of [-1,1]){
    boardAt(wood,side*2.65,.48,-1.6,.14,1,.14);
    boardAt(wood,side*2.65,.48,1.6,.14,1,.14);
    rod([side*2.65,.8,-1.6],[side*2.65,.8,1.6],.035,wood);
  }
  for(let i=0;i<24;i++){const x=(random()-.5)*5.5,z=(random()-.5)*3.6;boardAt(wood,x,.004,z,.15+random()*.35,.008,.018);}
  const roofMat=std({color:0xa18a6c,metalness:.25,roughness:.88});
  for(const x of [-2.65,2.65])for(const z of [-1.65,1.65])boardAt(wood,x,1.35,z,.16,2.7,.16);
  for(let j=0;j<15;j++){
    const y=.13+j*.166;
    // Actual missing lengths of board, not a painted window: daylight and desert visible beyond.
    if(j>=4&&j<=12){
      const l=.05+.09*Math.sin(j*2.3),rr=1.86+.13*Math.cos(j*1.7),left=-2.70,right=2.70;
      boardAt(planks[j%4],(left+l)*.5,y,-1.72,l-left,.156,.095);
      boardAt(planks[(j+1)%4],(rr+right)*.5,y-.004,-1.72,right-rr,.156,.095);
    }else boardAt(planks[j%4],0,y,-1.72,5.4,.156,.095);
    for(const x of [-2.69,2.69])boardAt(planks[(j+1)%4],x,y,-.83,.095,.156,1.65);
  }
  for(let j=0;j<25;j++){const x=(j-12)*.244;boardAt(roofMat,x,2.68+.04*Math.cos(j*2.4),-.05,.248,.075,4.25,-.065);}
  for(const x of [-2.6,0,2.6])rod([x,2.59,-1.84],[x,2.59,1.84],.06,wood);
  boardAt(wood,0,2.37,1.7,5.55,.19,.15);
  const hutSign=document.createElement('canvas');hutSign.width=512;hutSign.height=128;const hx=hutSign.getContext('2d');hx.fillStyle='#e9d5ac';hx.fillRect(0,0,512,128);hx.strokeStyle='#763b25';hx.lineWidth=6;hx.strokeRect(7,7,498,114);hx.fillStyle='#763b25';hx.font='bold 45px Arial';hx.textAlign='center';hx.fillText('DYLAN’S SHACK',256,82);const ht=new THREE.CanvasTexture(hutSign);ht.colorSpace=THREE.SRGBColorSpace;add(new THREE.PlaneGeometry(2.8,.70),std({map:ht}),0,2.36,1.79);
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
  add(new THREE.BoxGeometry(1.9, .05, .8), wood, 0, .6, -.1);
  add(new THREE.BoxGeometry(1.9, .5, .03), std({map: btex}), 0, .33, .29);
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.05, .58, .7), wood, sx * .9, .3, -.1);
  add(new THREE.BoxGeometry(.36, .005, .26), std({color: 0xf1ead4}), -.5, .63, -.05).rotation.y = .12;             // an entry sheet
  add(new THREE.BoxGeometry(.3, .01, .22), std({color: 0xe7dfc5}), .45, .63, .02).rotation.y = -.2;
  add(new THREE.CylinderGeometry(.04, .035, .09, 10), std({color: 0x3c4a5a}), .78, .67, -.3);                    // a pen cup
  const chair = std({color: 0x5a4a38}); add(new THREE.BoxGeometry(.42, .04, .4), chair, 0, .29, -.76); add(new THREE.BoxGeometry(.42, .5, .03), chair, 0, .55, -.97);
  for (const [x, z] of [[-.18, -.6], [.18, -.6], [-.18, -.93], [.18, -.93]]) add(new THREE.CylinderGeometry(.02, .02, .3, 6), chair, x, .15, z);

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
  dressHoodie(boy);dressHoodie(host);
  const route=[new V3(.82,0,-.8),new V3(1.65,0,.42),new V3(3.2,0,2.3),new V3(5.1,0,1.1),new V3(7.9,0,-3.4),new V3(11.8,0,-9.2)];
  const routeCurve=new THREE.CatmullRomCurve3(route),wp=new V3(),dp=new V3();
  function present(time){
    const seated=time<2.1,walking=time>=2.1&&time<8.6;
    boy.visible=seated;host.visible=!seated;
    if(seated){hd.rotation.y=Math.sin(time*1.5)*.13;return;}
    const u=Math.max(0,Math.min(1,(time-2.1)/6.5));routeCurve.getPointAt(u,wp);routeCurve.getTangentAt(u,dp);
    host.position.copy(wp);root.updateMatrixWorld(true);const w=root.localToWorld(wp.clone());host.position.y=ground(w.x,w.z)-root.position.y; if(Math.abs(wp.x)<2.9&&Math.abs(wp.z)<1.9)host.position.y=Math.max(0,host.position.y);
    host.rotation.y=walking?Math.atan2(dp.x,dp.z):.25;
    const phase=(time-2.1)*10;
    for(const {leg,shin,side} of legs){leg.rotation.x=walking?Math.sin(phase)*side*.55:0;shin.rotation.x=walking?Math.max(0,Math.sin(phase)*side)*.65:0;}
    for(const {arm,side} of arms){arm.rotation.x=walking?-Math.sin(phase)*side*.35:0;arm.rotation.z=walking?side*.07:side*(side===1?1.05+.14*Math.sin(time*3):.12);}
    standingHead.rotation.y=walking?.08*Math.sin(phase*.2):.27;
    // Plant the lowest shoe on the local walking surface, including downhill terrain.
    host.updateMatrixWorld(true);let correction=Infinity;for(const {shin} of legs){const foot=shin.localToWorld(new V3(0,-.415,.07));const local=root.worldToLocal(foot.clone());const deck=Math.abs(local.x)<2.9&&Math.abs(local.z)<1.9;const floor=deck?Math.max(root.position.y,ground(foot.x,foot.z)):ground(foot.x,foot.z);correction=Math.min(correction,foot.y-floor);}if(Number.isFinite(correction))host.position.y-=correction;
  }
  function hostWorld(){root.updateMatrixWorld(true);return root.localToWorld(host.position.clone());}
  function introductionCamera(camera,time){
    root.updateMatrixWorld(true);
    const u=Math.max(0,Math.min(1,(time-2.1)/6.5)),a=routeCurve.getPointAt(u);
    let eye,look;if(time<2.1){eye=new V3(.22,1.34,1.53);look=new V3(0,.99,-.76);}
    else{eye=a.clone().add(new V3(2.6,1.9,4.6));look=a.clone().add(new V3(0,.85,0));}
    camera.position.copy(root.localToWorld(eye));camera.up.set(0,1,0);camera.lookAt(root.localToWorld(look));camera.fov=56;camera.updateProjectionMatrix();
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
  const busy = t => { hd.rotation.y = Math.sin(t * .5) * .28 * (Math.sin(t * .17) > -.3 ? 1 : .2) + .12; hd.rotation.x = Math.sin(t * .8) * .02; };   // he looks round at you, and about
  return {cameraAt, introductionCamera,present,hostWorld,hostHeading:()=>root.rotation.y+host.rotation.y,update:busy,position:root.position,displayPoint:()=>root.localToWorld(new V3(5.5,0,-.6)),yaw:ry};
}
