// The owner, Debbie and Rafe as built from the approved mock-ups of 2026-12-14: planar sculptor's heads and jointed, faceted bodies,
// in place of the smooth and ball-and-tube figures. Heads are written in centimetres with the eyes at y = 0, the face towards +z.
import * as THREE from 'three';
import {portrait} from './world/portraits.js';
import {skinMat,fbm,flesh,ball,limb,mirror,noise3,field} from './world/flesh.js';

const R=[
/*0 crown   */[[0,11.3,2.5],[2,11.2,2.4],[3.6,10.8,2],[4.8,10.3,1.3],[5.4,10,.4],[5.6,10,-1],[5.6,10,-2.6],[4.8,10.2,-4.6],[2.8,10.5,-6],[0,10.6,-6.4]],
/*1 hairline*/[[0,8.2,7.9],[2.4,8.1,7.6],[4.3,7.9,6.6],[5.6,7.7,4.8],[6.5,7.4,2.8],[7.2,7.2,.4],[7.4,7.2,-2.4],[6.4,7.4,-6],[3.8,7.6,-8.4],[0,7.7,-9.2]],
/*2 forehead*/[[0,4.6,9],[2.4,4.7,8.8],[4.4,4.6,7.8],[5.7,4.4,5.7],[6.4,4.3,3.6],[7.6,4,.3],[7.9,3.8,-2.8],[6.9,3.8,-7],[4,3.8,-9.5],[0,3.8,-10.3]],
/*3 brow top*/[[0,2.3,9.2],[1.7,2.3,9.6],[3.9,2.6,9],[5.6,2.1,7],[6.2,1.9,4.2],[7.5,1.6,.3],[7.9,1.3,-2.8],[6.9,1.2,-7],[4,1.2,-9.6],[0,1.2,-10.4]],
/*4 brow low*/[[0,1.3,9],[1.5,1.2,8.6],[3.4,1.6,9],[5.3,1.1,7.5],[6.1,.9,4.4],[7.4,.7,.4],[7.8,.3,-2.8],[6.7,.1,-6.8],[3.9,0,-9.2],[0,0,-10]],
/*5 upper lid*/[[0,.5,9.1],[1.6,.05,7.9],[3.2,.65,8.5],[4.8,.15,7.4],[6,0,4.8],[7.3,-.3,.6],[7.6,-.8,-2.6],[6.3,-1.1,-6.2],[3.7,-1.3,-8.4],[0,-1.3,-9.1]],
/*6 lower lid*/[[0,-.6,9.4],[1.6,-.2,7.9],[3.2,-.65,8.4],[4.8,-.15,7.4],[6.2,-.7,4.8],[7.2,-1.1,.6],[7.2,-1.8,-2.5],[5.8,-2.3,-5.6],[3.4,-2.5,-7.3],[0,-2.5,-7.9]],
/*7 under eye*/[[0,-2.1,10.4],[1,-2,8.6],[3.2,-1.9,7.9],[5.5,-1.7,7.3],[6.7,-1.9,4.6],[7,-2.1,.6],[6.7,-2.8,-2.3],[5.2,-3.3,-5],[3,-3.5,-6.3],[0,-3.5,-6.8]],
/*8 nose tip */[[0,-3.6,11.7],[1.15,-3.4,10],[3,-3.6,7.8],[5.2,-3.5,6.6],[6.4,-3.4,4.2],[6.6,-3.8,.6],[6.1,-4.2,-2],[4.6,-4.4,-4.3],[2.7,-4.5,-5.5],[0,-4.5,-5.9]],
/*9 nose base*/[[0,-4.4,9.9],[1.75,-4.2,8.9],[2.9,-4.6,7.9],[4.5,-5,6.6],[5.9,-4.9,4],[6.3,-5,.7],[5.7,-5.2,-1.8],[4.3,-5.3,-3.9],[2.5,-5.4,-5],[0,-5.4,-5.4]],
/*10 upper lip*/[[0,-5.8,9.7],[1.1,-5.7,9.5],[2.6,-6.4,8],[4.1,-6.4,6.6],[5.6,-6.2,3.9],[6,-6.2,.8],[5.4,-6,-1.6],[4.1,-6,-3.6],[2.4,-6,-4.7],[0,-6,-5.1]],
/*11 mouth    */[[0,-6.55,9.1],[1.2,-6.5,8.9],[2.6,-6.6,8],[4,-7.3,6.4],[5.5,-7.2,3.7],[5.8,-7.1,.9],[5.2,-6.8,-1.5],[3.9,-6.7,-3.4],[2.3,-6.6,-4.5],[0,-6.6,-4.9]],
/*12 lower lip*/[[0,-7.6,9.4],[1.25,-7.5,9],[2.7,-6.9,7.9],[3.9,-8.3,6.3],[5.3,-8,3.4],[5.6,-7.8,1],[4.9,-7.4,-1.4],[3.7,-7.3,-3.2],[2.2,-7.2,-4.3],[0,-7.2,-4.7]],
/*13 chin dip */[[0,-8.8,8.6],[1.5,-8.7,8.3],[2.9,-8.6,7.4],[3.9,-9.2,6],[5,-8.7,3.2],[5.4,-8.3,1],[4.7,-7.9,-1.3],[3.6,-7.8,-3.1],[2.1,-7.7,-4.2],[0,-7.7,-4.6]],
/*14 chin     */[[0,-10.7,9.4],[1.9,-10.6,8.8],[3.1,-10.2,7.2],[4.1,-9.9,5.5],[4.9,-9.2,3],[5.2,-8.7,1],[4.6,-8.3,-1.2],[3.5,-8.2,-3],[2,-8.1,-4.1],[0,-8.1,-4.5]],
/*15 underside*/[[0,-11.6,7.8],[1.7,-11.5,7.3],[2.9,-10.9,6],[3.8,-10.3,4.6],[4.5,-9.6,2.8],[4.8,-9.1,1],[4.3,-8.7,-1.1],[3.3,-8.6,-2.9],[1.9,-8.5,-3.9],[0,-8.5,-4.3]],
/*16 throat   */[[0,-10.9,3],[1.3,-10.8,3],[2.3,-10.6,2.6],[3.2,-10.3,2],[3.8,-9.9,1],[4.1,-9.6,0],[3.7,-9.2,-1.6],[2.9,-9,-3],[1.7,-8.9,-3.8],[0,-8.9,-4.1]]];
const SKIN=0xc4906c,LIP=0xa5655a,GREY=0x8d8781,BROW=0x3a2a20,WHITE=0xd9d2c6,CLAY=0xe6e2da,TEETH=0xf2ecdc;
const PEOPLE={
 driver:{label:'DRIVER',tall:.93,soft:1,locks:1,brow:0x7d6252,lip:0xb87a64,seam:0x94604c,hair:0x33251c,shirt:0xf1ede2,jaw:1,width:1,nose:1,neck:1,glasses:'clear'},
 gendarme:{label:'GENDARME',hair:0x302720,brow:0x413126,lip:0xa76958,jaw:1.08,width:1.02,nose:1.10,neck:1.07,soft:.9,locks:1},
 photographer:{label:'PRESS',hair:0x6d4c32,brow:0x624630,lip:0xad7460,jaw:.90,width:.96,nose:.84,neck:.96,soft:.95,locks:1,glasses:'clear'},
 rafe:{label:'RAFE',salt:[0x4e3c2e,0x5c4d40,0x736960,0x938a80],hair:0x5a3f2a,shirt:0x242528,jaw:1.09,width:1.04,nose:1.05,neck:1.14,smile:1,beard:1},
 dylan:{label:'DYLAN',hair:0xd9b768,brow:0xa7873f,lip:0xb87a64,shirt:0xb3261c,jaw:.86,width:.9,nose:.5,neck:.85,smile:1},
 debbie:{label:'DEBBIE',hair:0x7a3418,shirt:0x18171a,jaw:.96,width:.99,nose:.62,neck:.9,smile:1,glasses:'dark',long:1,lip:0xb04a48}};
let who='driver',P=PEOPLE.driver;
function shape(i,j,p){let[x,y,z]=p;x*=P.width*(i>=10?P.jaw:1);
  if(i>=7&&i<=9&&j<=1){z-=(1-P.nose)*(j===0&&i===8?2.2:.5);if(j===1)x*=.7+.3*P.nose;}
  if(who==='dylan'){y*=.86;if(i>=8&&i<=10&&j<=1)z-=.5;if(i<=4)y+=.3;x*=1.1;}   // a child's face: big forehead, small nose and jaw
  if(who==='debbie'){if((i===3||i===4)&&j<=3)z-=.3;if(i===1&&j<=2)y+=.2;if(i>=14&&j<=2)y+=.35;if((i===10||i===12)&&j<=1)z+=.25;}
  if(P.smile){if(i===11&&j===2){y+=.75;}if(i===11&&j===1)y+=.3;if(i===10&&j<=1)y+=.15;if(i===12&&j<=1){y-=.45;z-=.15;}if(i===9&&(j===3||j===2))z+=.35;}
  if(P.beard){if(i>=13&&j<=3){y-=(i>=14?.9:.35);z+=.55;}else if(i>=11&&j>=2&&j<=5){x*=1.04;z+=.2;}}
  if(who==='debbie'){if(i>=5&&i<=12)x*=1.12;else if(i>=13)x*=1.1;else if(i>=2)x*=1.04;if(i>=13)y+=.9;if(i>=14)z-=.3;if(i>=8&&i<=11&&(j===2||j===3))z+=.3;}
  if(who==='driver'){if(i===11&&j===2)y+=.35;if(i===10&&j<=2)y-=.3;if(i===12&&j<=2)y+=.75;if(i===13&&j<=2)y+=.8;if(i===3&&j>0&&j<=2)y-=.3;if(i>=7&&i<=13&&j>=2&&j<=6){x*=1.05;}y*=P.tall;x*=1.07;}
  return[x,y,z];}
function paint(i,j){
  const H=P.hair,skin=SKIN;
  if(P.smile&&i===11&&j<=1)return TEETH;
  if(P.seam&&i===11&&j<=1)return P.seam;
  if((i===10&&j<=1)||(i===12&&j===0&&!P.beard)||(i===12&&j<=1))return P.lip||LIP;
  if(P.beard){if(i>=9&&i<=14&&j<=5&&!(i===9&&j>=2)){return(i>=12&&j<=2)?0xb9b4ac:(i>=13&&j<=4)?0x8a8079:0x4a3628;}if(i>=8&&i<=10&&j===5)return 0x4a3628;}
  if(i===3&&j>0&&j<=2)return who==='debbie'?0x7a4a30:P.brow||BROW;
  if(i===5&&(j===1||j===2)&&P.glasses!=='dark')return WHITE;
  if(who==='dylan'){if(i<=1&&(i<1||j>=4))return H; if(i===2&&j>=5)return H; if((i===3||i===4)&&j>=6)return H; if(i>=5&&i<=7&&j>=7)return H; return skin;}   // a boy of eight: fair hair all round, no grey
  if(who==='rafe'){if(i===0)return j<=1||j>=4?H:skin; if(i===1)return j>=4?H:skin; if((i>=2&&i<=4)&&j>=6)return H; if(i>=5&&i<=7&&j>=7)return H; return skin;}
  if(who==='debbie'){if(i===0)return H; if(i===1&&j>=2)return H; if(i>=2&&i<=4&&j>=5)return H; if(i>=5&&i<=10&&j>=7)return H; return skin;}
  if(i<=1&&(i<1||j>=4))return H; if(i===2&&j>=6)return H; if(i===2&&j===5)return GREY;
  if((i===3||i===4)&&j>=6)return j===6?GREY:H; if(i>=5&&i<=7&&j>=7)return H;
  return skin;}
function build(id,shades=false){who=id;P=shades?{...PEOPLE[who],glasses:'dark'}:PEOPLE[who];const painted=true,bare=true;
  const g=new THREE.Group(),pos=[],col=[],C=new THREE.Color();
  const hash=p=>{const v=Math.sin(p[0]*12.9898+p[1]*78.233+p[2]*37.719)*43758.5453;return v-Math.floor(v);};
  const tri=(a,b,c,h,fine,d=0)=>{const beard=who==='rafe'&&(h===0x4a3628||h===0x8a8079||h===0xb9b4ac);if(painted&&d<2&&P.salt&&(h===P.hair||h===GREY||beard)){const md=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],ab=md(a,b),bc=md(b,c),ca=md(c,a);
      for(const t of[[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]]){const r=hash(md(t[0],md(t[1],t[2])));let k=Math.floor(r*4);if(h===GREY||h===0xb9b4ac)k=2+(k&1);else if(h===0x4a3628)k=r<.78?(k&1):2;else if(h===0x8a8079)k=1+(k%3);if(d<1)tri(t[0],t[1],t[2],h,false,1);else tri(t[0],t[1],t[2],P.salt[k],true,2);}return;}
    C.setHex(painted?h:CLAY);for(const p of[a,b,c]){pos.push(...p);col.push(C.r,C.g,C.b);}};
  const D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),quad=(a,b,c,d,h)=>{if(D(a,c)<D(b,d)){tri(a,d,c,h);tri(a,c,b,h);}else{tri(a,d,b,h);tri(b,d,c,h);}};   // a b along the upper row, d c below
  const m=p=>[-p[0],p[1],p[2]];
  const top=[0,11.8,-1.8],isHair=(i,j)=>i<0||(i<R.length-1&&j>=0&&j<9&&paint(i,j)===P.hair);
  const V=R.map((row,i)=>row.map((p,j)=>{let q=shape(i,j,p);if(painted&&!P.long&&!P.locks){const all=[[i-1,j-1],[i-1,j],[i,j-1],[i,j]].every(([a,b])=>a<0||b<0||b>8||isHair(a,b));if(all)q=[q[0]*1.06,q[1]+.4+Math.max(0,q[2])*.05,(q[2]+1.5)*1.05-1.5];}return q;}));
  for(let j=0;j<9;j++){const a=V[0][j],b=V[0][j+1],h=who==='rafe'&&j>1&&j<4?SKIN:P.hair;tri(top,a,b,h);tri(top,m(b),m(a),h);}
  for(let i=0;i<R.length-1;i++)for(let j=0;j<9;j++){const h=paint(i,j),a=V[i][j],b=V[i][j+1],c=V[i+1][j+1],d=V[i+1][j];quad(a,b,c,d,h);quad(m(b),m(a),m(d),m(c),h);}
  // neck and shoulders, faceted
  const ring=(y,rx,rz,z)=>Array.from({length:10},(_,k)=>{const t=k/10*Math.PI*2+Math.PI/10;return[Math.sin(t)*rx,y,z+Math.cos(t)*rz];});
  const nk=P.neck,N=[ring(-6.5,4.6*nk,4.4*nk,-.8),ring(-11,4.8*nk,4.9*nk,-.6),ring(-15,5.2*nk,5.3*nk,-.4),ring(-17.5,8,6.5,-.8),ring(-20,13,7.5,-1),ring(-25,14,8,-1)];
  for(let i=0;i<1;i++)for(let k=0;k<10;k++)quad(N[i][k],N[i][(k+1)%10],N[i+1][(k+1)%10],N[i+1][k],i>=2?P.shirt:SKIN);
  // ears
  for(const s of[1,-1]){
    const o=[[.6,-1.2],[1.1,-2.4],[.9,-4.6],[-.2,-6],[-1.7,-6.3],[-2.6,-4.6],[-2.2,-2.4],[-1,-4.9]];
    const outline=[[.2,.6],[-1.7,.9],[-2.9,-.4],[-2.6,-2.8],[-1.4,-4.8],[-.2,-4.9],[.4,-3],[.7,-1]];
    const O=outline.map(([z,y])=>[s*(7.9-(z>0?.7:0)),y,z-.9]),B=outline.map(([z,y])=>[s*6.6,y*.9-.1,z*.7-.5]),I=[s*7.25,-1.8,-1.7];
    for(let k=0;k<8;k++){const a=O[k],b=O[(k+1)%8];
      if(s>0){tri(I,a,b,SKIN);quad(a,B[k],B[(k+1)%8],b,SKIN);}else{tri(I,b,a,SKIN);quad(b,B[(k+1)%8],B[k],a,SKIN);}}
  }
  if(P.locks){const o=groom(pos,col);pos.length=col.length=0;for(const v of o.pos)pos.push(v);for(const v of o.col)col.push(v);g.add(o.hair);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  if(P.soft){const q=geo.attributes.position,nr=geo.attributes.normal,sum={},key=k=>q.getX(k).toFixed(2)+','+q.getY(k).toFixed(2)+','+q.getZ(k).toFixed(2);for(let k=0;k<q.count;k++){const a=sum[key(k)]||(sum[key(k)]=new THREE.Vector3());a.x+=nr.getX(k);a.y+=nr.getY(k);a.z+=nr.getZ(k);}
    const v=new THREE.Vector3(),w=new THREE.Vector3();for(let k=0;k<q.count;k++){v.set(nr.getX(k),nr.getY(k),nr.getZ(k));w.copy(sum[key(k)]).normalize();v.lerp(w,P.soft).normalize();nr.setXYZ(k,v.x,v.y,v.z);}}
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:painted?.62:.75,flatShading:!P.soft,side:THREE.DoubleSide}));mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
  const std=(c,r=.5)=>new THREE.MeshStandardMaterial({color:c,roughness:r,flatShading:true});
  const poly=(pts,c,r=.5,m=0)=>{const q=[];for(let k=1;k<pts.length-1;k++)q.push(...pts[0],...pts[k],...pts[k+1]);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(q,3));G.computeVertexNormals();const o=new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:THREE.DoubleSide,flatShading:true}));o.castShadow=true;g.add(o);return o;};
  if(painted&&P.long){
    // long wavy hair: faceted locks falling from the crown, round the sides and back
    const N=18,Y=[9.6,6,2,-2,-6,-10,-14,-18.5],RX=[6.2,8.4,9,8.9,9.2,9.8,10.2,8.8],RZ=[6.6,9,10,9,8.2,7.6,7,5.5];
    const pt=(i,k)=>{const t0=(i===0?48:i===1?62:i===2?80:i<5?98:84)*Math.PI/180,t=t0+(Math.PI*2-2*t0)*k/N,w=i<1?0:Math.sin(i*1.9+k*1.7)*.65+(k%2)*.45;return[Math.sin(t)*(RX[i]+w),Y[i]+(i>5?(k%3)*.9:0),Math.cos(t)*(RZ[i]+w)-1.2];};
    for(let i=0;i<Y.length-1;i++)for(let k=0;k<N;k++){const c=[0x7a3418,0x8d4220,0x6a2c14][(k+(i>>1))%3];poly([pt(i,k),pt(i+1,k),pt(i+1,k+1)],c);poly([pt(i,k),pt(i+1,k+1),pt(i,k+1)],c);}
    for(let k=0;k<N;k++)poly([[0,11.9,-1.8],pt(0,k),pt(0,k+1)],0x7a3418);
    for(const s of[1,-1]){const o=new THREE.Mesh(new THREE.TorusGeometry(1.7,.22,6,14),std(0xd9a93e,.25));o.material.metalness=.85;o.position.set(s*7.9,-7,-.4);o.rotation.y=s*1.15;g.add(o);}
    const Z=6.9;
    if(!bare)for(const[c,q]of[[0x1f9a5a,[[-7.5,-15.2],[-3.4,-14.6],[-2.4,-18],[-6.8,-19]]],[0x2a62c8,[[-6.6,-16],[-4.2,-15.4],[-3.8,-17.4],[-5.8,-18]]],[0xd23a2a,[[-5.9,-16.3],[-4.6,-16],[-4.9,-17.3]]],[0xe0b02c,[[2.4,-17.6],[7.8,-16.4],[8,-18.2],[3,-19.4]]]])poly(q.map(([x,y],n)=>[x,y,Z-Math.abs(x)*.12+(c===0x1f9a5a?0:c===0x2a62c8?.15:.3)]),c);
  }
  if(painted&&P.glasses){
    for(const s of[1,-1]){const iris=new THREE.Mesh(new THREE.CircleGeometry(.52,10),std(0x3b2618,.3));iris.position.set(s*3.15,0,P.locks?faceZ(pos,s*3.15,0)+.06:8.72);iris.rotation.y=s*.12;if(P.glasses==='clear')g.add(iris);
      const bar=(a,b,r,c)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),std(c,.35));o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(o);return o;};
      // tortoiseshell frames
      const F=[[1.1,.9],[2,1.45],[4.6,1.45],[5.5,.6],[5,-1.2],[3.4,-1.75],[1.7,-1.3]].map(([x,y])=>[s*x,y,11-Math.max(0,x-3.5)*.5]);
      if(P.glasses==='dark')poly(F,0x0c0c0f,.12,.4);F.forEach((p,k)=>bar(p,F[(k+1)%F.length],P.locks?.3:.2,P.glasses==='dark'?0x14100e:0x3a2012));
      bar(F[3],[s*7.9,.4,4],.16,0x3a2012);bar([s*7.9,.4,4],[s*8.5,.6,-1.4],.16,0x3a2012);
      if(s>0)bar([-1.1,.9,11],[1.1,.9,11],.17,0x3a2012);}
  }
  if(painted&&!P.glasses)for(const s of[1,-1]){const iris=new THREE.Mesh(new THREE.CircleGeometry(.48,10),std(0x3b2618,.3));iris.position.set(s*3.3,0,P.locks?faceZ(pos,s*3.3,0)+.06:8.75);iris.rotation.y=s*.12;g.add(iris);}
  return g;
}

// ---------------------------------------------------------------- owner 2026-12-14: softer features and a real head of hair on the driver (it read as a shaved head with stubble)
// round a faceted mesh off: weld it, then split every triangle in four and ease the points towards their neighbours (Loop subdivision)
function soften(faces,V){
  const E=new Map(),key=(a,b)=>a<b?a+'_'+b:b+'_'+a,nb=V.map(()=>new Set()),edge=V.map(()=>[]);
  for(const[a,b,c]of faces)for(const[p,q,o]of[[a,b,c],[b,c,a],[c,a,b]]){const k=key(p,q);let e=E.get(k);if(!e)E.set(k,e={p,q,o:[]});e.o.push(o);nb[p].add(q);nb[q].add(p);}
  for(const e of E.values())if(e.o.length===1){edge[e.p].push(e.q);edge[e.q].push(e.p);}
  const out=V.map((v,i)=>{if(edge[i].length===2){const[a,b]=edge[i];return v.clone().multiplyScalar(.75).addScaledVector(V[a],.125).addScaledVector(V[b],.125);}
    const n=nb[i].size;if(edge[i].length||n<3)return v.clone();const beta=n===3?3/16:3/(8*n),r=v.clone().multiplyScalar(1-n*beta);for(const q of nb[i])r.addScaledVector(V[q],beta);return r;});
  for(const e of E.values()){e.id=out.length;out.push(e.o.length===2?V[e.p].clone().add(V[e.q]).multiplyScalar(.375).addScaledVector(V[e.o[0]],.125).addScaledVector(V[e.o[1]],.125):V[e.p].clone().add(V[e.q]).multiplyScalar(.5));}
  const F=[];for(const[a,b,c,h]of faces){const ab=E.get(key(a,b)).id,bc=E.get(key(b,c)).id,ca=E.get(key(c,a)).id;F.push([a,ab,ca,h],[ab,b,bc,h],[ca,bc,c,h],[ab,bc,ca,h]);}
  return[F,out];}
const CROWN=new THREE.Vector3(0,1.5,-1.8);
// where the hair starts, by the angle round the head from the face (degrees) → height (cm)
const LINE=[[0,7.5],[25,7.4],[40,6.9],[52,6.1],[60,3.8],[68,-1.2],[76,-1.5],[83,1.1],[96,1.3],[112,.4],[125,-2.4],[150,-4],[180,-4.4]];
const around=p=>Math.atan2(Math.abs(p.x),p.z-CROWN.z)*180/Math.PI;
function above(p){const a=around(p);let k=1;while(k<LINE.length-1&&LINE[k][0]<a)k++;const[a0,y0]=LINE[k-1],[a1,y1]=LINE[k];return p.y-(y0+(y1-y0)*Math.min(1,Math.max(0,(a-a0)/(a1-a0))));}
const ease=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
const silver=p=>Math.max(1-ease(5,8,p.y),0)*ease(40,60,around(p));   // grey at the temples, sides and back; darker on top
function groom(pos,col){
  const ids=new Map();let V=[],F=[];const C=new THREE.Color();
  const id=k=>{const n=pos[k].toFixed(3)+','+pos[k+1].toFixed(3)+','+pos[k+2].toFixed(3);let i=ids.get(n);if(i===undefined){ids.set(n,i=V.length);V.push(new THREE.Vector3(pos[k],pos[k+1],pos[k+2]));}return i;};
  for(let k=0;k<pos.length;k+=9){const a=id(k),b=id(k+3),c=id(k+6);if(a!==b&&b!==c&&c!==a)F.push([a,b,c,C.setRGB(col[k],col[k+1],col[k+2]).getHex()]);}
  [F,V]=soften(F,V);[F,V]=soften(F,V);
  // the scalp: coloured along a smooth hairline and given some depth
  const hairHex=P.hair,isEar=p=>Math.abs(p.x)>6.3&&p.y<1.1&&around(p)>78&&around(p)<120,mid=new THREE.Vector3(),base=new THREE.Color(who==='driver'?0x3a3029:P.hair),grey=new THREE.Color(0x6e6862);
  for(const f of F){mid.copy(V[f[0]]).add(V[f[1]]).add(V[f[2]]).divideScalar(3);if(above(mid)>0&&!isEar(mid)&&mid.y>-6)f[3]=C.copy(base).lerp(grey,silver(mid)).getHex();else if(f[3]===hairHex||f[3]===GREY)f[3]=SKIN;}
  const N=V.map(()=>new THREE.Vector3()),u=new THREE.Vector3(),v=new THREE.Vector3();
  for(const[a,b,c]of F){u.subVectors(V[b],V[a]);v.subVectors(V[c],V[a]);u.cross(v);N[a].add(u);N[b].add(u);N[c].add(u);}
  V.forEach((p,i)=>{const d=above(p);if(d<=0||isEar(p)||p.y<-6)return;N[i].normalize();if(N[i].dot(u.subVectors(p,CROWN))<0)N[i].negate();p.addScaledVector(N[i],ease(0,2.6,d)*(.25+.75*ease(4,10,p.y)+.45*ease(7,9,p.y)*(1-ease(20,60,around(p)))));});
  const op=[],oc=[];for(const[a,b,c,h]of F){C.setHex(h);for(const i of[a,b,c]){op.push(V[i].x,V[i].y,V[i].z);oc.push(C.r,C.g,C.b);}}
  // strands combed over it: how far the scalp is from the middle of the head, in every direction (binned from the points themselves, which is instant; casting rays at it took seconds)
  const NA=48,NE=20,E0=-.7,dir=new THREE.Vector3(),dirAt=(az,el)=>dir.set(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az));
  const rad=Array.from({length:NE+1},()=>new Array(NA).fill(0)),bin=(x,y,z)=>{dir.set(x,y,z).sub(CROWN);const r=dir.length(),el=Math.asin(dir.y/r),i=Math.round((el-E0)/(Math.PI/2-E0)*NE);if(i<0)return;const k=(Math.round(Math.atan2(dir.x,dir.z)/(Math.PI*2)*NA)+NA)%NA;rad[i][k]=Math.max(rad[i][k],r);};
  for(let k=0;k<op.length;k+=9){bin(op[k],op[k+1],op[k+2]);bin(op[k+3],op[k+4],op[k+5]);bin(op[k+6],op[k+7],op[k+8]);bin((op[k]+op[k+3]+op[k+6])/3,(op[k+1]+op[k+4]+op[k+7])/3,(op[k+2]+op[k+5]+op[k+8])/3);}
  for(const row of rad)for(let pass=0;pass<NA;pass++){let open=0;row.forEach((r,k)=>{if(!r){row[k]=Math.max(row[(k+1)%NA],row[(k+NA-1)%NA]);open++;}});if(!open)break;}
  for(let i=NE-1;i>=0;i--)rad[i].forEach((r,k)=>{if(!r)rad[i][k]=rad[i+1][k];});rad[NE].fill(Math.max(...rad[NE])||9);
  const onScalp=(p,lift)=>{dir.subVectors(p,CROWN).normalize();const az=(Math.atan2(dir.x,dir.z)/(Math.PI*2)+1)%1*NA,el=Math.min(NE-.001,Math.max(0,(Math.asin(dir.y)-E0)/(Math.PI/2-E0)*NE)),a=Math.floor(az),e=Math.floor(el),fa=az-a,fe=el-e,
    r=(rad[e][a%NA]*(1-fa)+rad[e][(a+1)%NA]*fa)*(1-fe)+(rad[e+1][a%NA]*(1-fa)+rad[e+1][(a+1)%NA]*fa)*fe;return p.copy(CROWN).addScaledVector(dir,r+lift);};
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const sp=[],sc=[],DARK=[0x3b2f26,0x4a3c30,0x2f261f,0x5a4d42,0x7a736c],LIGHT=[0x8d8781,0xa39d95,0x6d6863,0xb6b0a8,0x5c5650];
  const flow=new THREE.Vector3(),n=new THREE.Vector3(),side=new THREE.Vector3(),tan=new THREE.Vector3();
  for(let el=E0;el<1.55;el+=.115){const count=Math.max(1,Math.round(Math.cos(el)*48));for(let k=0;k<count;k++){
    const p=onScalp(dirAt((k+rnd())/count*Math.PI*2,el+(rnd()-.5)*.09).clone().multiplyScalar(10).add(CROWN),.02);
    if(above(p)<.05||isEar(p)||p.y<-5)continue;
    const top=ease(4.5,7.5,p.y),tint=(rnd()<silver(p)*.9+.08?LIGHT:DARK)[Math.floor(rnd()*5)],pts=[p.clone()],STEPS=5,len=(.62+.5*top)*(.8+rnd()*.45),q=p.clone();
    for(let s=1;s<=STEPS;s++){const back=ease(-4,-8,q.z);flow.set(.6*top+(rnd()-.5)*.22,(-.3*(1-top)-.9*back)+(rnd()-.5)*.16,-1+.8*back).normalize();
      n.subVectors(q,CROWN).normalize();flow.addScaledVector(n,-flow.dot(n)).normalize();q.addScaledVector(flow,len);onScalp(q,.04+Math.sin(Math.PI*s/(STEPS+1))*(.18+.5*top));if(above(q)<-.5||isEar(q))break;pts.push(q.clone());}
    if(pts.length<3)continue;
    const w0=.3+rnd()*.16,rings=pts.map((c,s)=>{const t=s/(pts.length-1),w=w0*(1-.85*t*t)*(s?1:.55),h=w*.45;tan.subVectors(pts[Math.min(s+1,pts.length-1)],pts[Math.max(s-1,0)]).normalize();n.subVectors(c,CROWN).normalize();side.crossVectors(tan,n).normalize();
      return[c.clone().addScaledVector(side,w),c.clone().addScaledVector(n,h),c.clone().addScaledVector(side,-w),c.clone().addScaledVector(n,-h*.4)];});
    C.setHex(tint);for(let s=0;s<rings.length-1;s++)for(let j=0;j<4;j++){const a=rings[s][j],b=rings[s][(j+1)%4],c=rings[s+1][(j+1)%4],d=rings[s+1][j];for(const t of[a,b,c,a,c,d]){sp.push(t.x,t.y,t.z);sc.push(C.r,C.g,C.b);}}}}
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));hg.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));hg.computeVertexNormals();
  const hair=new THREE.Mesh(hg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide}));hair.castShadow=true;
  return{pos:op,col:oc,hair};}
// how far forward the face is at a point, for seating the eyes on it
function faceZ(pos,x,y){const m=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)),new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),h=new THREE.Raycaster(new THREE.Vector3(x,y,40),new THREE.Vector3(0,0,-1)).intersectObject(m)[0];m.geometry.dispose();return h?40-h.distance:8.7;}

// a head in metres that drops onto the game's figures: its middle where the old round heads had theirs
const HEADS={};
// 2026-12-26: the heads are the sculpted ones of js/world/portraits.js; the faceted build() above is kept for reference
export function head(id,shades=false){const g=new THREE.Group(),h=portrait(id,shades);
  // Enlarge the three family portraits around the base of the skull.
  // Leave the driver's eye position and the crowd at their original scale.
  const size=['dylan','debbie','rafe'].includes(id)?1.15:1;
  h.scale.setScalar(.01*size);
  h.position.set(0,.012+.085*(size-1),-.005);
  h.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.add(h);return g;}

// ---------------------------------------------------------------- bodies: loops of points joined by flat panels
export const cloth=(color,roughness=.82)=>new THREE.MeshStandardMaterial({color,roughness});
let CLOTH=null,SKINM=null;const skinM=()=>SKINM||(SKINM=skinMat({kind:'skin',size:900,bump:.12,tone:.07,rough:.58}));
const clothMat=()=>CLOTH||(CLOTH=skinMat({kind:'cloth',size:260,bump:.35,tone:.16,rough:.86}));
// 2026-12-26: rounded instead of faceted. The sections given are eased into close-set rings with shared normals, and cloth falls in soft folds
const cr=(a,b,c,d,t)=>{const u=t*t,w=u*t;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*u+(3*b-a-3*c+d)*w);};
const mono=(a,b,c,d,t)=>Math.min(Math.max(b,c)*1.03+1e-4,Math.max(Math.min(b,c)*.97-1e-4,cr(a,b,c,d,t)));
function skinned(sec,ring,colour,cols){   // sec: list of sections (arrays of numbers); ring(values,k/N)->[x,y,z]; colour(row, column of the old panels)
  const S=4,N=28,rows=[],key=[];for(let i=0;i<sec.length-1;i++)for(let q=0;q<S;q++){const t=q/S,a=sec[Math.max(0,i-1)],b=sec[i],c=sec[i+1],d=sec[Math.min(sec.length-1,i+2)];rows.push(b.map((v,k)=>k<3&&sec.path?cr(a[k],v,c[k],d[k],t):mono(a[k],v,c[k],d[k],t)));key.push(i+t);}
  rows.push(sec[sec.length-1]);key.push(sec.length-1);
  const P=[],I=[],C=new THREE.Color(),col=[];rows.forEach((v,i)=>{for(let k=0;k<=N;k++){const p=ring(v,k/N*Math.PI*2,i,rows),f=1+.035*(fbm(p[0]*13,p[1]*9+3,p[2]*13,2)-.5);P.push(p[0]*f,p[1],p[2]*f);C.setHex(colour(Math.min(sec.length-2,Math.floor(key[i]+1e-6)),Math.floor(k%N/N*cols)));col.push(C.r,C.g,C.b);}});
  for(let i=0;i<rows.length-1;i++)for(let k=0;k<N;k++){const a=i*(N+1)+k,b=a+N+1;I.push(a,a+1,b,a+1,b+1,b);}
  for(const e of[0,rows.length-1]){const m=P.length/3,c=[0,0,0];for(let k=0;k<N;k++)for(let q=0;q<3;q++)c[q]+=P[(e*(N+1)+k)*3+q]/N;P.push(...c);col.push(...col.slice(e*(N+1)*3,e*(N+1)*3+3));for(let k=0;k<N;k++){const a=e*(N+1)+k;e?I.push(a,a+1,m):I.push(a+1,a,m);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(I);g.computeVertexNormals();
  {const n=g.attributes.normal;for(let i=0;i<rows.length;i++){const a=i*(N+1),b=a+N,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l);}}
  return g.toNonIndexed();}
// a limb along a path of [x,y,z,half width,half depth?], closed at both ends; rows run from the first point
export function limbGeo(path,colour=()=>0xffffff,n=9){
  const sec=path.map(p=>[p[0],p[1],p[2],p[3],p[4]??p[3]]);sec.path=1;const a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),ref=new THREE.Vector3();
  return skinned(sec,(q,t,i,rows)=>{a.fromArray(rows[Math.max(0,i-1)]);b.fromArray(rows[Math.min(rows.length-1,i+1)]);d.subVectors(b,a).normalize();Math.abs(d.z)>.9?ref.set(0,1,0):ref.set(0,0,1);u.crossVectors(d,ref).normalize();v.crossVectors(u,d).normalize();t+=Math.PI/n;const c=Math.cos(t),s=-Math.sin(t);return[q[0]+u.x*c*q[3]+v.x*s*q[4],q[1]+u.y*c*q[3]+v.y*s*q[4],q[2]+u.z*c*q[3]+v.z*s*q[4]];},(i,k)=>colour(i,k),n);}
// a trunk from cross-sections [height, half width, depth in front, depth behind], bottom to top; column 0 is just left of the front middle, the last just right of it
export function trunkGeo(T,colour=()=>0xffffff){
  return skinned(T.map(q=>[0,q[0],0,q[1],q[2],q[3]]).map(q=>q),(q,t)=>{const c=Math.cos(t),s=Math.sin(t);return[Math.sign(s)*Math.abs(s)**.86*q[3],q[1],Math.sign(c)*Math.abs(c)**.9*(c>0?q[4]:q[5])];},(i,k)=>colour(i,k),14);}
export function join(list){const out={position:[],normal:[],color:[]};for(const g of list)for(const k in out)out[k].push(...g.attributes[k].array);const g=new THREE.BufferGeometry();for(const k in out)g.setAttribute(k,new THREE.Float32BufferAttribute(out[k],3));return g;}
export const mesh=(geo,parent,roughness=.82)=>{const o=new THREE.Mesh(geo,clothMat());o.castShadow=true;parent.add(o);return o;};
// a hand hanging from the wrist at the origin, palm towards the body (s: -1 the figure's right, 1 its left): four jointed fingers and a thumb
export function handGeoFlat(s,skin=0xc4906c,size=1){
  const q=(x,y,z,r,d)=>[s*x*size,y*size,z*size,r*size,d===undefined?undefined:d*size],col=()=>skin,list=[limbGeo([q(0,0,0,.022,.028),q(0,-.045,0,.017,.04),q(0,-.085,0,.014,.043)],col,8)];
  for(let f=0;f<4;f++){const z=-.03+f*.02,len=[.8,.97,1,.82][f];list.push(limbGeo([q(0,-.08,z,.0105),q(-.004,-.08-.038*len,z*1.04,.0092),q(-.012,-.08-.072*len,z*1.06,.007)],col,6));}
  list.push(limbGeo([q(-.004,-.025,.03,.016),q(-.01,-.06,.055,.012),q(-.014,-.092,.064,.008)],col,6));return join(list);}

// ---------------------------------------------------------------- the driver's suited body, in the same frame and pose as before: feet on y = 0, his left arm down with the helmet
const DT=[[.80,.130,.078,.088],[.86,.168,.095,.122],[.93,.164,.100,.116],[1.00,.150,.103,.094],[1.08,.147,.110,.089],[1.18,.156,.110,.100],[1.27,.172,.117,.109],[1.335,.186,.110,.108],[1.385,.176,.088,.096],[1.42,.136,.068,.078],[1.452,.070,.052,.060]];
export function driverGeo(colourAt){   // colourAt(x,y): the cloth colour at a height and side
  const P=[ball([0,1.31,.004],[.168,.15,.112]),ball([0,1.13,.004],[.147,.17,.104]),ball([0,.95,-.006],[.155,.12,.108]),...mirror(ball([.075,1.31,.07],[.08,.07,.045]),ball([.085,.9,-.05],[.08,.09,.075]),limb([.05,1.41,-.008],[.165,1.375,-.008],.05,.055),limb([.165,1.375,-.008],[.2,1.31,-.008],.056,.052),limb([.083,.92,-.004],[.092,.7,.0],.092,.074),limb([.092,.7,0],[.099,.49,.008],.074,.056),limb([.099,.49,.004],[.106,.32,-.014],.054,.056),limb([.106,.32,-.014],[.111,.1,-.012],.055,.044)),
    limb([0,1.38,-.004],[0,1.45,0],.075,.056,{k:.04}),limb([.2,1.33,-.007],[.236,1.12,-.028],.052,.041),limb([.236,1.12,-.028],[.252,1.03,-.022],.041,.043),limb([.252,1.03,-.022],[.27,.84,.014],.043,.0285)];
  return flesh(P,{h:.0125,k:.05,relief:drape(.006,(x,y)=>.5+.7*bump(y,1.05,.07)+.7*bump(y,.86,.06)+.8*bump(y,.47,.07)+.7*bump(y,.14,.05)+.6*(Math.abs(x)>.19?bump(y,1.08,.06):0)),paint:([x,y,z])=>{const c=lin(colourAt(x,y));return shade(c,x,y,z);}});}
// a length of arm one metre long for stretching between two joints (-0.5 at the first)
export function armGeo(r0,r1){return limbGeo([[0,-.5,0,r0],[0,-.18,0,(r0+r1)/2*1.08],[0,.5,0,r1]]);}

// ---------------------------------------------------------------- Rafe, in the game's outfit: dark short-sleeved shirt with a pale button strip, khaki cargo shorts, socks, dark shoes
// b: his body group; legs and arms: the groups that swing (hips at y 1.02, shoulders at 1.57)
// 2026-12-26: sculpted, clothed bodies. drape: creases that gather where cloth bends (waist, elbows, knees), as height in metres
const drape=(amt,at=()=>1)=>(x,y,z)=>{const n=1-Math.abs(2*noise3(x*7+z*3+2,y*19+x*7,z*7+5)-1),m=1-Math.abs(2*noise3(x*15+9,y*33-x*11,z*15)-1);return .5*amt*(n*n*1.7+.4*m*m-.8)*at(x,y,z);};
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];},shade=(c,x,y,z)=>{const f=.9+.2*fbm(x*22,y*22,z*22,2);return c.map(v=>v*f);},bump=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
const wear=(g,par,m)=>{const o=new THREE.Mesh(g,m||clothMat());o.castShadow=true;o.receiveShadow=true;par.add(o);return o;};
const memo={},once=(k,f)=>memo[k]||(memo[k]=f());
function shoeGeo(col,sole,high=0,h=.0095){const c=lin(col),w=lin(sole);return flesh([ball([0,.045,-.055],[.042,.05,.052]),limb([0,.045,-.03],[0,.036,.1],.044,.043,{flat:[1,.85,1]}),ball([0,.03,.135],[.046,.032,.052]),ball([0,.075,.0],[.037,.032,.06]),limb([0,.009,-.07],[0,.009,.14],.05,.05,{flat:[1,.24,1],k:.004,ck:.002,col:sole}),...(high?[limb([0,.07,-.045],[0,.07+high,-.045],.044,.046)]:[])],
  {h,k:.03,paint:([x,y,z])=>z>.02&&z<.1&&y>.05&&Math.abs(x)<.018&&Math.sin(z*260)>.2?w:shade(c,x,y,z)});}
// a relaxed hand hanging from the wrist at the origin: palm, four curled fingers, a thumb. s: +1 for the left side
export function handGeo2(s,skin=0xc4906c,curl=.5,h=.0056){const P=[limb([0,.02,0],[0,-.02,0],.025,.026,{flat:[.8,1,1.05]}),ball([0,-.052,0],[.017,.045,.038])],c=lin(skin),n=lin(0xe8c0a8);
  for(let f=0;f<4;f++){const z=-.03+f*.0195,L=[.052,.062,.066,.058][f],q=curl*(1+.1*(3-f)),a=[0,-.087+Math.abs(f-1.6)*.004,z],b=[-s*Math.sin(q*.5)*L*.5,a[1]-Math.cos(q*.5)*L*.55,z*1.02],d=[b[0]-s*Math.sin(q*1.5)*L*.42,b[1]-Math.cos(q*1.5)*L*.42,z*1.02];P.push(limb(a,b,.0096,.0088,{k:.006}),limb(b,d,.0086,.0072,{k:.004}));}
  P.push(limb([-s*.004,-.024,.026],[-s*.014,-.056,.05],.0135,.0105,{k:.014}),limb([-s*.014,-.056,.05],[-s*.022,-.083,.055],.0102,.0078,{k:.005}));
  return flesh(P,{h,k:.016,paint:([x,y,z],nn)=>{const f=.92+.16*fbm(x*60,y*60,z*60,2);return c.map((v,i)=>(v+(n[i]-v)*.25*Math.max(0,-y*6-.4))*f);}});}
export function dressRafe(b,legs,arms){
  const SH=lin(0x1e1f24),KH=lin(0xb8a272),SK=0xc48e6a,sk=lin(SK);
  wear(once('rTor',()=>flesh([ball([0,1.4,.004],[.19,.2,.128]),ball([0,1.22,.022],[.172,.19,.14]),ball([0,1.1,.01],[.183,.07,.132]),limb([0,1.13,.008],[0,1.075,.006],.165,.182,{flat:[1,1,.72]}),...mirror(limb([.06,1.6,-.012],[.2,1.555,-.012],.066,.07),ball([.09,1.43,.09],[.09,.07,.045]),ball([.12,1.42,-.075],[.09,.13,.06])),limb([0,1.58,-.012],[0,1.665,-.004],.09,.066,{k:.05}),
     ...mirror(limb([.012,1.655,.074],[.058,1.598,.1],.012,.02,{flat:[1,1,.5],k:.012}),limb([.02,1.672,.06],[.07,1.665,-.02],.016,.016,{k:.012}),limb([.07,1.665,-.02],[0,1.672,-.075],.016,.016,{k:.012})),ball([0,1.0,0],[.4,.058,.4],{cut:true,k:.012}),ball([0,1.7,.0],[.054,.09,.06],{cut:true,k:.012}),ball([.095,1.42,.142],[.045,.05,.012],{k:.006})],
    {h:.0125,k:.07,relief:drape(.011,(x,y)=>.55+.7*bump(y,1.16,.1)+.5*bump(Math.abs(x),.2,.07)),paint:([x,y,z],n)=>{const c=shade(SH,x,y,z),pk=y>1.075&&y<1.62&&z>.05&&Math.abs(Math.abs(x)-.016)<.0028;return pk?c.map(v=>v*.45):c;}})),b);
  {const bt=once('btn',()=>new THREE.CylinderGeometry(.0062,.0062,.004,12).rotateX(Math.PI/2)),m=once('btnM',()=>new THREE.MeshStandardMaterial({color:0xd8d2c4,roughness:.4}));[[1.58,.108],[1.5,.137],[1.41,.148],[1.32,.155],[1.23,.163],[1.14,.156]].forEach(([y,z])=>{const o=new THREE.Mesh(bt,m);o.position.set(0,y,z);b.add(o);});}
  wear(once('rPel',()=>flesh([ball([0,1.04,.0],[.166,.11,.122]),...mirror(ball([.09,1.0,-.02],[.09,.1,.11]))],{h:.016,k:.06,relief:drape(.008),paint:([x,y,z])=>shade(KH,x,y,z)})),b);
  const short=once('rShort',()=>[-1,1].map(s=>flesh([limb([0,.03,0],[s*.006,-.24,.002],.1,.093,{flat:[.95,1,1.08]}),limb([s*.006,-.24,.002],[s*.01,-.4,.004],.093,.094,{flat:[.95,1,1.05]}),ball([s*.095,-.23,.0],[.016,.075,.062],{k:.01}),ball([s*.1,-.165,0],[.016,.018,.066],{k:.006}),ball([0,-.47,0],[.3,.07,.3],{cut:true,k:.008}),limb([s*.01,-.38,.004],[s*.01,-.52,.004],.079,.079,{cut:true,k:.008})],{h:.0125,k:.05,relief:drape(.012),paint:([x,y,z])=>{const c=shade(KH,x,y,z);return Math.abs(y+.375)<.0035?c.map(v=>v*.72):c;}})));
  const leg=once('rLeg',()=>[-1,1].map(s=>flesh([limb([s*.006,-.3,0],[s*.006,-.47,.004],.068,.054),ball([s*.006,-.505,.016],[.05,.055,.05]),limb([s*.007,-.52,.0],[s*.008,-.74,-.004],.05,.044),ball([s*.012,-.645,-.022],[.05,.105,.052]),limb([s*.008,-.74,-.002],[s*.008,-.9,-.002],.042,.032)],{h:.0125,k:.04,paint:([x,y,z],n)=>{const f=.9+.2*fbm(x*30,y*30,z*30,3)-.12*bump(noise3(x*90,y*50,z*90),.9,.12);return sk.map(v=>v*f);}})));
  const sock=once('rSock',()=>flesh([limb([0,-.83,-.002],[0,-.95,-.004],.041,.04),limb([0,-.825,-.002],[0,-.845,-.002],.044,.044,{k:.006})],{h:.009,k:.02,relief:(x,y,z)=>.0016*Math.sin(Math.atan2(x,z)*26),paint:()=>lin(0xd8d4c8)})),shoe=once('rShoe',()=>shoeGeo(0x2a2623,0xd8d2c4,.03));
  legs.forEach((p,n)=>{const s=n?1:-1;wear(short[n],p);wear(leg[n],p,skinM());wear(sock,p).position.x=s*.008;const o=wear(shoe,p);o.position.set(s*.008,-1.02,.015);o.rotation.y=s*.12;o.scale.setScalar(1.12);});
  // arms in two jointed pieces, each pointing down from its own joint: rafeHold aims them at the sprayer
  const sleeve=once('rSleeve',()=>[-1,1].map(s=>flesh([ball([-s*.01,-.006,0],[.07,.07,.074]),limb([0,-.02,0],[0,-.2,0],.069,.068),ball([0,-.29,0],[.2,.075,.2],{cut:true,k:.008}),limb([0,-.17,0],[0,-.3,0],.054,.054,{cut:true,k:.006})],{h:.0115,k:.05,relief:drape(.011),paint:([x,y,z])=>{const c=shade(SH,x,y,z);return Math.abs(y+.198)<.003?c.map(v=>v*.5):c;}}))),
    upper=once('rUp',()=>flesh([limb([0,-.08,0],[0,-.2,.0],.052,.047),ball([0,-.17,.012],[.044,.07,.045]),limb([0,-.2,0],[0,-UPPER,0],.045,.04)],{h:.0105,k:.035,paint:([x,y,z])=>{const f=.92+.16*fbm(x*40,y*40,z*40,2);return sk.map(v=>v*f);}})),
    low=once('rLow',()=>flesh([ball([0,0,0],[.041,.041,.041]),limb([0,-.01,0],[0,-.11,.0],.045,.042),ball([0,-.075,.004],[.049,.07,.045]),limb([0,-.11,0],[0,-FORE,0],.041,.0255,{flat:[1.1,1,.88]})],{h:.0098,k:.035,paint:([x,y,z])=>{const f=.92+.16*fbm(x*40,y*40,z*40,2)-.1*bump(noise3(x*110,y*50,z*110),.9,.1);return sk.map(v=>v*f);}}));
  arms.forEach((p,n)=>{const up=new THREE.Group(),fore=new THREE.Group();p.add(up,fore);fore.position.y=-UPPER;wear(sleeve[n],up);wear(upper,up,skinM());wear(low,fore,skinM());});
}

// ---- owner 2026-12-14: Rafe really holds his sprayer (it floated): his right hand is closed round the pump handle and slides with it, his left cradles the barrel from underneath
const UPPER=.31,FORE=.285,HANDLE=-.32,CRADLE=-.16;
const WRIST_R=new THREE.Vector3(-.05,-.038,-.058),WRIST_L2=new THREE.Vector3(.082,-.062,-.03);   // from the middle of each grip
// a hand closed round a bar of radius r lying along x or z: fingers and thumb follow the bar between two angles, the palm runs from the wrist to the knuckles
function fist(axis,r,knuckle,tip,spread,thumb,wrist,skin=0xc48e6a){
  const col=()=>skin,at=(a,deg,rr)=>{const t=deg*Math.PI/180;return axis==='x'?[a,Math.sin(t)*rr,Math.cos(t)*rr]:[Math.cos(t)*rr,Math.sin(t)*rr,a];},list=[];
  spread.forEach((a,f)=>{const len=[.86,1,.97,.8][f];list.push(limbGeo([0,.34,.68,1].map((u,k)=>[...at(a,knuckle+(tip-knuckle)*u*len,r+.012),.0128-k*.0017]),col,7));});
  list.push(limbGeo([0,.5,1].map((u,k)=>[...at(thumb[0],thumb[1]+(thumb[2]-thumb[1])*u,r+.013),.0155-k*.003]),col,7));
  const mid=(spread[0]+spread[3])/2,half=Math.abs(spread[3]-spread[0])/2+.012,w=wrist.toArray(),k=at(mid,knuckle,r+.014),m=w.map((v,n)=>(v+k[n])/2),sec=(c,a,b)=>axis==='x'?[...c,a,b]:[...c,b,a];
  list.push(limbGeo([sec(w,.031,.024),sec(m,half*.92,.022),sec(k,half,.014)],col,8));
  return join(list);}
export function gripRafe(sp,pl){
  const mesh=(g,p)=>wear(g,p,skinM());
  mesh(fist('x',.022,168,-55,[-.038,-.014,.012,.037],[.047,195,310],WRIST_R),pl).position.z=HANDLE;
  mesh(fist('z',.042,335,165,[-.042,-.016,.01,.036],[.05,345,420],WRIST_L2),sp).position.z=CRADLE;}
// aim both arms: the groups stay at the shoulders, the elbows drop out to the sides, the wrists land on the hands
export function rafeHold(arms,sp,pl){
  arms.forEach((arm,n)=>{const s=n?1:-1,w=n?new THREE.Vector3(0,0,CRADLE).add(WRIST_L2):new THREE.Vector3(0,0,HANDLE).add(WRIST_R).add(pl.position);
    w.applyQuaternion(sp.quaternion).add(sp.position).sub(arm.position);arm.rotation.set(0,0,0);
    const d=Math.min(w.length(),UPPER+FORE-.002),dir=w.clone().normalize(),pole=new THREE.Vector3(s,-.75,-.25);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
    const along=(UPPER*UPPER-FORE*FORE+d*d)/(2*d),out=Math.sqrt(Math.max(0,UPPER*UPPER-along*along)),e=dir.multiplyScalar(along).addScaledVector(pole,out),[up,fore]=arm.children,down=new THREE.Vector3(0,-1,0);
    up.quaternion.setFromUnitVectors(down,e.clone().normalize());fore.position.copy(e);const f=w.clone().sub(e);fore.scale.y=f.length()/FORE;fore.quaternion.setFromUnitVectors(down,f.normalize());});}

// ---------------------------------------------------------------- Debbie: black jacket with bright patches, wide black trousers with a white stripe, black shoes
// the same rig as the bakery figure: legs from hips at y .88, a torso group at .88, arms (upper, then a forearm group at the elbow)
export function debbieBody(){
  const SK=0xcf9c7a,JK=lin(0x1c1b1f),TR=lin(0x17171a),W=lin(0xf2f0ea),G=new THREE.Group();
  const leg=once('dLeg',()=>[-1,1].map(s=>flesh([limb([0,.03,0],[s*.003,-.2,0],.097,.084,{flat:[1,1,1.08]}),limb([s*.003,-.2,0],[s*.006,-.46,.006],.084,.07),limb([s*.006,-.46,.006],[s*.012,-.83,.0],.071,.088),ball([s*.012,-.94,0],[.3,.095,.3],{cut:true,k:.008})],{h:.0125,k:.05,relief:drape(.011,(x,y)=>.6+.7*bump(y,-.45,.1)+.6*bump(y,-.8,.09)),paint:([x,y,z],n)=>s*x>0&&Math.abs(z-.004)<.0135&&s*n[0]>.6?W:shade(TR,x,y,z)}))),shoe=once('dShoe',()=>shoeGeo(0x1c1a1a,0x3a3430));
  const legs=[-1,1].map((s,n)=>{const l=new THREE.Group();l.position.set(s*.092,.88,0);G.add(l);wear(leg[n],l);const o=wear(shoe,l);o.position.set(s*.012,-.877,.02);o.rotation.y=s*.1;o.scale.setScalar(.94);return l;});
  const tor=new THREE.Group();tor.position.y=.88;G.add(tor);
  wear(once('dHip',()=>flesh([ball([0,.02,-.002],[.162,.11,.122]),...mirror(ball([.085,-.02,-.03],[.085,.1,.1]))],{h:.016,k:.06,paint:([x,y,z])=>shade(TR,x,y,z)})),tor);
  // the jacket: black, cropped at the hip, with her bright patches sewn on like a quilt, a zip, a stand collar
  const PC=[0x1f9a5a,0xd23a2a,0x2a62c8,0xe0b02c].map(lin),patchAt=(x,y,z)=>{const a=Math.atan2(x,z+.02)*.17,u=(a+.4)/.062,v=(y-.07)/.066,i=Math.floor(u),j=Math.floor(v);if(j<0||j>6)return null;const q=noise3(i*3.7+.5,j*5.3+.5,2.5),fu=u-i,fv=v-j,keep=q>(j<3?.42:.66);if(!keep)return null;const m=Math.min(fu,1-fu,fv,1-fv);if(m<.045)return null;return PC[Math.floor(noise3(i*7.1+.5,j*2.9+.5,8.5)*3.99)];};
  wear(once('dJack',()=>flesh([ball([0,.075,.0],[.17,.075,.126]),ball([0,.2,.0],[.137,.15,.103]),ball([0,.37,.0],[.156,.17,.113]),...mirror(ball([.066,.375,.082],[.072,.07,.058]),limb([.045,.585,-.012],[.165,.55,-.012],.056,.058),ball([.09,.42,-.07],[.075,.12,.05])),limb([0,.56,-.012],[0,.65,-.002],.08,.056,{k:.05}),limb([0,.66,-.004],[0,.672,-.004],.057,.06,{k:.012}),limb([0,.62,.0],[0,.74,.004],.047,.05,{cut:true,k:.008}),ball([0,-.045,0],[.4,.06,.4],{cut:true,k:.01}),ball([0,.66,.075],[.022,.075,.05],{cut:true,k:.014})],
    {h:.0098,k:.065,relief:drape(.0085,(x,y)=>.6+.7*bump(y,.18,.08)),paint:([x,y,z])=>{if(z>.02&&Math.abs(x)<.0045)return Math.sin(y*900)>0?[.7,.6,.36]:[.36,.3,.18];const c=patchAt(x,y,z);return shade(c||JK,x,y,z);}})),tor);
  const sl=once('dSl',()=>[-1,1].map(s=>[flesh([ball([s*.002,-.004,0],[.06,.062,.062]),limb([0,-.01,0],[s*.026,-.13,-.006],.058,.05),limb([s*.026,-.13,-.006],[s*.05,-.27,-.012],.05,.044)],{h:.0105,k:.045,relief:drape(.009),paint:([x,y,z])=>{const c=y<-.05&&y>-.2?patchAt(x*.8,y*1.3+.5,z+.02):null;return shade(c||JK,x,y,z);}}),
    flesh([ball([0,0,0],[.044,.044,.044]),limb([0,0,0],[s*.006,-.09,.036],.045,.043),limb([s*.006,-.09,.036],[s*.013,-.195,.07],.043,.036),limb([s*.0125,-.187,.067],[s*.014,-.2,.072],.038,.038,{k:.006})],{h:.0098,k:.035,relief:drape(.008),paint:([x,y,z])=>shade(JK,x,y,z)})]));
  const hand=once('dHand',()=>[-1,1].map(s=>handGeo2(s,SK,.7)));
  const arms=[-1,1].map((s,n)=>{const a=new THREE.Group();a.position.set(s*.19,.53,0);tor.add(a);wear(sl[n][0],a);const f=new THREE.Group();f.position.set(s*.05,-.27,-.012);a.add(f);wear(sl[n][1],f);const h=wear(hand[n],f,skinM());h.position.set(s*.015,-.215,.079);h.rotation.x=-.4;h.scale.setScalar(.9);a.userData.f=f;return a;});
  const hd=head('debbie');hd.position.set(0,.778,.014);tor.add(hd);
  return{G,legs,tor,arms,head:hd};}

// ---------------------------------------------------------------- the people in the streets: light sculpted parts, shared by everyone and tinted by each one's clothes
export function crowdParts(fem){return once('crowd'+(fem?1:0),()=>{const F=fem?1:0,w=()=>[1,1,1],o=(h,k,amt=.009)=>({h,k,relief:drape(amt),paint:([x,y,z])=>{const f=.86+.24*fbm(x*20,y*20,z*20,2);return[f,f,f];}}),sk=(h,k)=>({h,k,paint:([x,y,z])=>{const f=.9+.18*fbm(x*40,y*40,z*40,2);return[f,f,f];}});
  const tor=flesh([ball([0,.03,0],[F?.158:.15,.085,.112]),ball([0,.18,.0],[F?.118:.138,.15,F?.09:.1]),ball([0,.37,.0],[F?.145:.168,.16,F?.105:.112]),...(F?mirror(ball([.06,.37,.07],[.062,.06,.052])):mirror(ball([.08,.41,.06],[.08,.06,.04]))),...mirror(limb([.05,.56,-.008],[F?.15:.185,.515,-.006],.052,F?.052:.058)),limb([0,.53,-.008],[0,.625,.0],.075,.054,{k:.04}),ball([0,-.07,0],[.4,.06,.4],{cut:true,k:.01})],o(.026,.06));
  const pel=flesh([ball([0,.93,0],[F?.156:.142,.1,.112]),...mirror(ball([.075,.88,-.02],[.08,.09,.1]))],o(.032,.05,.004));
  const thigh=flesh([limb([0,.02,0],[0,-.22,0],.085,.07,{flat:[1,1,1.08]}),limb([0,-.22,0],[0,-.44,.004],.07,.056)],o(.026,.04)),shin=flesh([limb([0,.01,.002],[0,-.2,-.008],.057,.055),limb([0,-.2,-.008],[0,-.4,-.002],.054,.05)],o(.024,.03)),calf=flesh([limb([0,.01,.004],[0,-.4,0],.046,.03),ball([0,-.12,-.014],[.043,.09,.045])],sk(.022,.03));
  const up=flesh([ball([0,-.004,0],[.055,.056,.058]),limb([0,0,0],[0,-.27,0],.054,.041)],o(.021,.03)),low=flesh([ball([0,0,0],[.041,.04,.041]),limb([0,0,0],[0,-.225,.0],.041,.033)],o(.021,.03)),bare=flesh([ball([0,0,0],[.036,.036,.036]),limb([0,0,0],[0,-.24,0],.037,.024),ball([0,-.07,0],[.038,.06,.036])],sk(.02,.03));
  const shoe=shoeGeo(0xffffff,0xd8d2c4,.02,.019),hands=[-1,1].map(s=>handGeo2(s,0xffffff,.8,.0095));return{tor,pel,thigh,shin,calf,up,low,bare,shoe,hands};});}

// ---------------------------------------------------------------- Rafe on his chopper: leaning back, arms up to the ape hangers, feet on the forward pegs. In the chopper's own frame (js/alameda-game.js chopMk)
export function chopperRider(){const armP=s=>[limb([s*.2,1.43,-.36],[s*.33,1.37,-.09],.07,.055),limb([s*.33,1.37,-.09],[s*.335,1.6,.3],.056,.042)],J=once('chJ2',()=>{const lj=lin(0x1a1613),sh=lin(0xa996c4),P=[ball([0,1.02,-.36],[.17,.13,.14]),ball([0,1.2,-.36],[.18,.17,.135]),ball([0,1.36,-.37],[.205,.13,.135]),...mirror(limb([.06,1.47,-.38],[.2,1.43,-.36],.07,.072)),limb([0,1.46,-.38],[0,1.54,-.37],.09,.062,{k:.05}),
      ...mirror(limb([.02,1.53,-.31],[.06,1.3,-.215],.012,.02,{flat:[1,1,.6],k:.012})),ball([0,1.43,-.24],[.036,.12,.05],{cut:true,k:.02})];return flesh(P,{h:.0135,k:.06,relief:drape(.014),paint:([x,y,z],n)=>Math.abs(x)<.05-(1.5-y)*.09&&z>-.29&&y>1.24?shade(sh,x,y,z):shade(lj,x,y,z).map(v=>v*(1+.5*Math.max(0,n[1]-.6)))});}),
  L=once('chL',()=>flesh([ball([0,.94,-.36],[.165,.1,.14]),...mirror(limb([.09,.93,-.3],[.2,.98,.16],.092,.07),limb([.2,.98,.16],[.17,.56,.5],.066,.05))],{h:.0145,k:.05,relief:drape(.013),paint:([x,y,z])=>shade(lin(0x33415a),x,y,z).map(v=>v*(1+.35*bump(y,1.0,.05)))})),
  B=once('chB',()=>flesh(mirror(limb([.168,.6,.48],[.16,.45,.55],.056,.05),limb([.16,.45,.53],[.16,.44,.69],.05,.045,{flat:[1,.85,1]}),limb([.16,.405,.5],[.16,.405,.71],.05,.05,{flat:[1,.24,1],k:.004,col:0x0c0b0a})),{h:.0115,k:.03,paint:([x,y,z])=>shade(lin(0x2a211b),x,y,z)}));
  const g=new THREE.Group(),jm=once('chJM',()=>skinMat({kind:'skin',size:160,bump:.35,tone:.12,rough:.5,clear:.25}));wear(J,g,jm);wear(L,g);wear(B,g,jm);
  g.arms=[-1,1].map(s=>{const a=new THREE.Group(),b=new THREE.Group();a.position.set(s*.2,1.43,-.36);b.position.set(-s*.2,-1.43,.36);a.add(b);g.add(a);wear(once('chA'+s,()=>flesh(armP(s),{h:.0125,k:.05,relief:drape(.014),paint:([x,y,z],n)=>shade(lin(0x1a1613),x,y,z).map(v=>v*(1+.5*Math.max(0,n[1]-.6)))})),b,jm);
    const h=wear(once('fist'+s,()=>fist('x',.02,150,-70,[-.036,-.012,.012,.035],[s*.045,200,320],new THREE.Vector3(0,-.02,-.06))),b,skinM());h.position.set(s*.33,1.655,.36);
    const o=wear(once('chOpen'+s,()=>handGeo2(s,0xc4906c,.12)),b,skinM());o.position.set(s*.335,1.62,.33);o.rotation.set(-2.15,0,0);o.scale.setScalar(1.25);o.visible=false;return{s,a,fist:h,open:o};});   // each arm turns at the shoulder: he waves as he rides past
  const hd=head('rafe',true);hd.position.set(0,1.69,-.345);hd.rotation.x=.04;g.add(hd);g.head=hd;return g;}

// ---------------------------------------------------------------- Dylan at the wheel: red T-shirt, both hands up on the steering wheel. Origin at his eyes, facing +z, in metres
export function dylanDriving(wheel=.36,drop=.3){const g=new THREE.Group(),RED=lin(0xb3261c),SK=0xe0b090,sk=lin(SK),hd=head('dylan');hd.position.y=-.012;g.add(hd);
  wear(once('dyT',()=>flesh([ball([0,-.36,-.03],[.125,.15,.085]),ball([0,-.52,-.03],[.12,.12,.085]),...mirror(limb([.04,-.225,-.035],[.125,-.255,-.03],.042,.045),limb([.125,-.255,-.03],[.155,-.35,.05],.047,.047)),limb([0,-.24,-.03],[0,-.17,-.025],.06,.046,{k:.03}),limb([0,-.2,-.02],[0,-.1,-.02],.04,.044,{cut:true,k:.006})],{h:.0105,k:.045,relief:drape(.009),paint:([x,y,z])=>shade(Math.abs(y+.36)<.03&&z>0?[.9,.88,.82]:RED,x,y,z)})),g);
  const arm=[-1,1].map(s=>flesh([limb([s*.145,-.31,.02],[s*.19,-.42,.14],.033,.028),limb([s*.19,-.42,.14],[s*.13,-drop+.015,wheel-.03],.028,.02),ball([s*.125,-drop+.02,wheel],[.026,.03,.03])],{h:.0095,k:.022,paint:([x,y,z])=>{const f=.93+.14*fbm(x*40,y*40,z*40,2);return sk.map(v=>v*f);}}));for(const a of arm)wear(a,g,skinM());g.head=hd;return g;}
