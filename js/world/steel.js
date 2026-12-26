// Riveted bridge steel with real depth (owner 2026-12-26: the Bay Bridge looked flat). Every member is a built-up section: two plates with a
// laced web set back between them, gusset plates at the joints, painted silver-grey over rust, texture scaled in metres.
import * as THREE from 'three';
const N=256;let tex=null;
function paint(){if(tex)return tex;let sd=77;const r=()=>(sd=sd*16807%2147483647)/2147483647;
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return [c,c.getContext('2d')];};
 const weather=(g,h)=>{for(let i=0;i<1500;i++){const x=r()*N,y=r()*N,s=r();g.fillStyle=s<.5?`rgba(255,255,255,${.02+.05*r()})`:`rgba(40,46,52,${.02+.06*r()})`;g.fillRect(x,y,1+r()*9,1+r()*3);}
  for(let i=0;i<26;i++){const x=r()*N,y=r()*N,l=10+r()*46,w=1+r()*3;const q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'rgba(122,66,34,.62)');q.addColorStop(1,'rgba(122,66,34,0)');g.fillStyle=q;g.fillRect(x,y,w,l);}
  for(let i=0;i<18;i++){const x=r()*N,y=r()*N,q=2+r()*6;g.fillStyle='rgba(104,58,34,.5)';g.beginPath();g.ellipse(x,y,q,q*.6,r()*3,0,7);g.fill();h.fillStyle='rgba(90,90,90,.6)';h.beginPath();h.ellipse(x,y,q,q*.6,0,0,7);h.fill();}};
 const rivet=(g,h,x,y,k=5)=>{g.fillStyle='rgba(20,24,28,.55)';g.beginPath();g.arc(x+k*.35,y+k*.5,k*1.12,0,7);g.fill();const q=g.createRadialGradient(x-k*.35,y-k*.4,k*.1,x,y,k);q.addColorStop(0,'#ffffff');q.addColorStop(.6,'#c9ced2');q.addColorStop(1,'#858c92');g.fillStyle=q;g.beginPath();g.arc(x,y,k,0,7);g.fill();const p=h.createRadialGradient(x,y,0,x,y,k);p.addColorStop(0,'#ffffff');p.addColorStop(1,'#8a8a8a');h.fillStyle=p;h.beginPath();h.arc(x,y,k,0,7);h.fill();};
 // plate: edge angles proud of the web plate, two rivet lines each side, a splice line
 const [pc,p]=mk(),[ph,q]=mk();p.fillStyle='#cfd4d8';p.fillRect(0,0,N,N);q.fillStyle='#808080';q.fillRect(0,0,N,N);
 for(const [x,w] of [[0,46],[N-46,46]]){p.fillStyle='#dde1e4';p.fillRect(x,0,w,N);q.fillStyle='#b4b4b4';q.fillRect(x,0,w,N);}p.fillStyle='rgba(12,16,20,.8)';p.fillRect(46,0,9,N);p.fillStyle='rgba(12,16,20,.5)';p.fillRect(N-54,0,8,N);p.fillStyle='rgba(20,24,28,.5)';p.fillRect(0,N-4,N,3);q.fillStyle='#404040';q.fillRect(0,N-4,N,3);weather(p,q);
 for(let y=16;y<N;y+=32){rivet(p,q,14,y,8.5);rivet(p,q,34,y+16,8.5);rivet(p,q,N-14,y,8.5);rivet(p,q,N-34,y+16,8.5);}
 // lacing: crossed flat bars over a shadowed hollow
 const [lc,l]=mk(),[lh,k]=mk();l.fillStyle='#30373d';l.fillRect(0,0,N,N);const sh=l.createLinearGradient(0,0,N,0);sh.addColorStop(0,'rgba(0,0,0,.6)');sh.addColorStop(.25,'rgba(0,0,0,0)');sh.addColorStop(.8,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.45)');l.fillStyle=sh;l.fillRect(0,0,N,N);k.fillStyle='#202020';k.fillRect(0,0,N,N);
 const bar=(x0,y0,x1,y1)=>{for(const [c,dx,dy,w] of [['rgba(0,0,0,.6)',5,9,34],['#aeb5ba',0,0,32],['#e3e7ea',-2,-4,20]]){l.strokeStyle=c;l.lineWidth=w;l.beginPath();l.moveTo(x0+dx,y0+dy);l.lineTo(x1+dx,y1+dy);l.stroke();}k.strokeStyle='#d8d8d8';k.lineWidth=32;k.beginPath();k.moveTo(x0,y0);k.lineTo(x1,y1);k.stroke();};
 for(const o of [-N,0,N])bar(0,o,N,o+N);for(const o of [-N,0,N])bar(N,o,0,o+N);weather(l,k);rivet(l,k,N/2,N/2,8);for(const y of [2,N-2])for(const x of [14,N-14])rivet(l,k,x,y,8);
 const t=(c,s)=>{const m=new THREE.CanvasTexture(c);if(s)m.colorSpace=THREE.SRGBColorSpace;m.wrapS=m.wrapT=THREE.RepeatWrapping;m.anisotropy=8;return m;};
 return tex={plate:t(pc,1),plateH:t(ph),lace:t(lc,1),laceH:t(lh)};}
export function steelwork(color){const t=paint(),o={color,roughness:.6,metalness:.12,envMapIntensity:1.25,emissive:color,emissiveIntensity:.045};
 const plate=new THREE.MeshStandardMaterial({...o,map:t.plate,bumpMap:t.plateH,bumpScale:2.2}),lace=new THREE.MeshStandardMaterial({...o,map:t.lace,bumpMap:t.laceH,bumpScale:2.6,side:THREE.DoubleSide});
 // box whose texture keeps its size: u once across the face, v per metre along it (axis = the long direction)
 function box(sx,sy,sz,axis='z',tile=1.15){const g=new THREE.BoxGeometry(sx,sy,sz),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,s=[sx,sy,sz],A='xyz'.indexOf(axis);
  for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],m=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))].map(v=>v>.5),f=[0,1,2].filter(k=>!m[k]),L=f.includes(A)?A:f[1],W=f.find(k=>k!==L),wide=Math.max(1,Math.round(s[W]/1.5));u.setXY(i,(c[W]/s[W]+.5)*wide,c[L]/tile);}return g;}
 const cache=new Map();
 function parts(w,h,L){const key=[w,h,L.toFixed(2)].join();if(cache.has(key))return cache.get(key);const T=Math.max(.07,w*.13),a=[box(T,h,L),box(T,h,L)];a[0].translate(-w/2+T/2,0,0);a[1].translate(w/2-T/2,0,0);
  const pos=[],uv=[],nr=[],ix=[],iw=w/2-T,d=h/2-h*.17;for(const s of [-1,1]){const b=pos.length/3;for(const [x,z] of [[-iw,-L/2],[iw,-L/2],[iw,L/2],[-iw,L/2]]){pos.push(x,s*d,z);nr.push(0,s,0);uv.push(x<0?0:1,z/Math.max(.8,w*1.25));}s>0?ix.push(b,b+2,b+1,b,b+3,b+2):ix.push(b,b+1,b+2,b,b+2,b+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);const out=[a[0],a[1],g];cache.set(key,out);return out;}
 // a built-up member from a to b; up fixes which way its open, laced sides face
 function member(par,a,b,w,h=w){const d=new THREE.Vector3().subVectors(b,a),L=d.length(),o=new THREE.Group();o.position.copy(a).addScaledVector(d,.5);o.lookAt(b.x,b.y,b.z);parts(w,h,L).forEach((g,i)=>{const m=new THREE.Mesh(g,i<2?plate:lace);m.castShadow=m.receiveShadow=true;o.add(m);});par.add(o);return o;}
 const gg=new Map();
 function gusset(par,x,y,z,W,Hh,T){const key=[W,Hh,T].join();let g=gg.get(key);if(!g){const s=new THREE.Shape(),c=.34;s.moveTo(-W/2,-Hh/2);s.lineTo(W/2,-Hh/2);s.lineTo(W/2,Hh*(.5-c));s.lineTo(W*(.5-c),Hh/2);s.lineTo(-W*(.5-c),Hh/2);s.lineTo(-W/2,Hh*(.5-c));s.closePath();g=new THREE.ExtrudeGeometry(s,{depth:T,bevelEnabled:false});g.translate(0,0,-T/2);g.rotateY(Math.PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.62,u.getY(i)*.62);gg.set(key,g);}const m=new THREE.Mesh(g,plate);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;par.add(m);return m;}
 return {plate,lace,box,member,gusset};
}
