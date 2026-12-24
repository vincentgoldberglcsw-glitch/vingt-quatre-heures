import * as THREE from 'three';
const std=o=>new THREE.MeshStandardMaterial(o),cyl=(r1,r0,h,n)=>new THREE.CylinderGeometry(r1,r0,h,n);let seed=113;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),R=(a,b)=>a+(b-a)*rand();
function bigfootBuild(B={}){const g=new THREE.Group(),bd=new THREE.Group(),UP=new THREE.Vector3(0,1,0),V1=new THREE.Vector3(),v3=(x,y,z)=>new THREE.Vector3(x,y,z);g.add(bd);B.bd=bd;
  const fur=std({color:0xa8643a,emissive:0x3a1a0a,roughness:1,flatShading:true}),dk=std({color:0x7e4626,emissive:0x2a1206,roughness:1,flatShading:true}),lt=std({color:0xc8885a,emissive:0x40200e,roughness:1,flatShading:true}),   // warm reddish-brown, so he stands out against the dark redwoods
    skin=std({color:0xd0a078,emissive:0x2a1a10,roughness:.8}),wht=std({color:0xf2eee4,emissive:0x555550,roughness:.3}),blk=std({color:0x0a0806,roughness:.3});
  const sph=(p,r,sx,sy,sz,x,y,z,m,ws=10,hs=8)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,ws,hs),m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);p.add(o);return o;};
  const seg=(p,a,b,r0,r1,m,n=8)=>{const c=new THREE.Mesh(cyl(r1,r0,a.distanceTo(b),n),m);c.position.copy(a).add(b).multiplyScalar(.5);c.quaternion.setFromUnitVectors(UP,V1.copy(b).sub(a).normalize());p.add(c);return c;};
  const tg=new THREE.ConeGeometry(.075,.26,4),tuft=(p,x,y,z,ox,oz)=>{const c=new THREE.Mesh(tg,Math.random()<.5?fur:(Math.random()<.5?dk:lt));c.position.set(x,y,z);c.rotation.set(Math.PI+oz*.5+R(-.2,.2),0,-ox*.5+R(-.2,.2));p.add(c);};   // shaggy tufts hanging off him
  // legs: thick, pivoting at the hip, on huge flat feet
  B.L=[-1,1].map(sx=>{const L=new THREE.Group();L.position.set(sx*.2,1.05,0);bd.add(L);const kn=v3(0,-.5,.06),an=v3(0,-.95,0);
    seg(L,v3(0,0,0),kn,.21,.17,fur);sph(L,.17,1,1,1,kn.x,kn.y,kn.z,fur,8,6);seg(L,kn,an,.17,.12,fur);
    L.ft=sph(L,.17,1.05,.42,1.9,0,-.99,.13,dk,10,6);for(let k=0;k<4;k++)sph(L,.045,1,.8,1.2,sx*(-.09+k*.06),-1.02,.44,dk,6,4);
    for(let k=0;k<10;k++){const a=R(0,6.283),y=R(-.85,-.05);tuft(L,Math.cos(a)*.19,y,Math.sin(a)*.18,Math.cos(a),Math.sin(a));}
    return L;});
  // body: a big barrel chest and shoulders, all fur
  sph(bd,.5,1,1.25,.8,0,1.5,0,fur,12,10);sph(bd,.42,1,.8,.75,0,1.72,.08,lt,10,8);
  for(const sx of[-1,1])sph(bd,.22,1,1,1,sx*.4,1.95,0,fur,8,6);
  for(let k=0;k<44;k++){const a=R(0,6.283),y=R(.95,2),r=.5*Math.sqrt(Math.max(.15,1-Math.pow((y-1.5)/.62,2)));tuft(bd,Math.cos(a)*r,y,Math.sin(a)*r*.8,Math.cos(a),Math.sin(a));}
  // head: a hood of hair round a tan face with white eyes, a heavy brow and a long beard down the chest, as on the toy
  const H=new THREE.Group();H.position.set(0,2.22,.06);bd.add(H);B.H=H;
  sph(H,.27,1,1.15,1,0,.05,-.03,fur,12,10);sph(H,.19,.85,1,.5,0,.03,.17,skin,12,10);
  sph(H,.05,1.3,.8,1,0,.0,.27,skin,8,6);   // the nose
  {const br=new THREE.Mesh(new THREE.BoxGeometry(.3,.05,.07),dk);br.position.set(0,.13,.24);H.add(br);}
  for(const sx of[-1,1]){sph(H,.042,1,1,.7,sx*.075,.08,.24,wht,8,6);sph(H,.022,1,1,.6,sx*.075,.08,.27,blk,6,4);}
  {const bdc=new THREE.Mesh(new THREE.ConeGeometry(.19,.5,8),lt);bdc.rotation.x=Math.PI;bdc.position.set(0,-.24,.17);H.add(bdc);}
  for(let k=0;k<12;k++){const a=R(Math.PI*.6,Math.PI*2.4),r=.27;tuft(H,Math.sin(a)*r,R(-.15,.25),Math.cos(a)*r-.02,Math.sin(a),Math.cos(a));}
  // arms: very long, from the shoulders down past the knees, big hands
  B.A=[-1,1].map(sx=>{const A=new THREE.Group();A.position.set(sx*.5,1.98,0);bd.add(A);const el=v3(sx*.05,-.65,0),wr=v3(sx*.07,-1.3,.05);
    seg(A,v3(0,0,0),el,.14,.12,fur);sph(A,.12,1,1,1,el.x,el.y,el.z,fur,8,6);seg(A,el,wr,.12,.09,fur);sph(A,.12,.9,1.4,.7,wr.x,wr.y-.12,wr.z,dk,8,6);
    for(let k=0;k<3;k++)seg(A,v3(wr.x+(k-1)*.05,wr.y-.22,wr.z+.03),v3(wr.x+(k-1)*.06,wr.y-.38,wr.z+.06),.03,.022,dk,5);
    for(let k=0;k<12;k++){const a=R(0,6.283),y=R(-1.2,-.05);tuft(A,Math.cos(a)*.13+sx*.04,y,Math.sin(a)*.13,Math.cos(a),Math.sin(a));}
    A.rotation.z=sx*.08;return A;});
  B.sc=5.1;g.scale.setScalar(B.sc);g.visible=true;B.g=g;return B;}
export function bigfootReview(){seed=113;const b=bigfootBuild();b.g.scale.setScalar(1);return {root:b.g,head:b.H};}
