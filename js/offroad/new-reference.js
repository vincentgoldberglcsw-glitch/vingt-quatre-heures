// Build 10G: independently dimensioned reference models. +Z forward, Y up, metres.
// Supplied sheets govern geometry and paint; details not visible in the sheets are provisional.
import * as THREE from 'three';
import {PI,V2,phys,makeKit,curve,arc2,loft,tyreParts,DETAIL,canvasTex} from './kit.js';
import {curvedPane} from './coachwork.js';
const seq=(n,a,b)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const paint=(c,r=.18,m=.12)=>phys({color:c,roughness:r,metalness:m,clearcoat:r<.25?.85:.18,clearcoatRoughness:r*.65});
const metal=(c,r=.3)=>phys({color:c,roughness:r,metalness:.9});
const wood=(c)=>phys({color:c,roughness:.88,map:canvasTex(256,128,(g,w,h)=>{g.fillStyle='#d5c5ac';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){g.strokeStyle=i%3?'rgba(64,38,17,.13)':'rgba(255,255,255,.25)';g.beginPath();g.moveTo(0,i*h/160);for(let x=0;x<=w;x+=8)g.lineTo(x,i*h/160+1.4*Math.sin(x*.05+i));g.stroke();}})});
// Each body has its own shoulder, rocker, fender and hood section. The loft only joins those sections.
// Stations are dimensions in metres, not arbitrary scaling of a shared car mesh.
function shell(K,M,{z0,z1,W,B,H,axles=[],R=.32,arch=.36,body,open,materialAt,well=.52,n=180,commercial=false,profile}){
 const w=curve(W),b=curve(B),h=curve(H);const cut=z=>Math.max(b(z),...axles.map(a=>Math.abs(z-a)<arch?R+Math.sqrt(arch*arch-(z-a)**2):0));
 const section=z=>{const x=w(z),y=cut(z),t=Math.max(h(z),y+.045),span=t-y;
 const p=profile(z,x,y,t,span,b(z));const runs=p.slice(0,-1).map((a,i)=>{const d=p[i+1],bend=a[2]||0;return arc2(i>=4?'deck':'body',DETAIL.low?(commercial?4:7):14,a.slice(0,2),[(a[0]+d[0])/2+bend,(a[1]+d[1])/2+(a[3]||0)],d.slice(0,2));});return runs;};
 const zs=seq(DETAIL.low?Math.ceil(n*(commercial?.24:.5)):n,z0,z1);const archSteps=DETAIL.low&&commercial?24:48;for(const a of axles)for(let i=0;i<=archSteps;i++)zs.push(a+arch*Math.cos(i*PI/archSteps));
 const S=loft({section,yb:b,zs:zs.filter(z=>z>=z0&&z<=z1),wellX:well,front:.025,rear:.025,pick:(id,z,y,x)=>open&&id==='deck'&&z>open[0]&&z<open[1]&&x<open[2]?'opening':materialAt?materialAt(z):'paint'});
 for(const [id,g] of Object.entries(S.geo)){if(id==='opening')g.dispose();else {const mat=id==='under'?M.iron:typeof body==='function'?body(id):body;K.add(g,mat);}}return S;
}
function roof(K,M,z0,z1,w0,w1,y0,y1,mat,commercial=false){const w=curve([[z0,w0*.94],[(z0+z1)/2,w1],[z1,w0]]),h=curve([[z0,y0],[(z0+z1)/2,y1],[z1,y0]]);const S=loft({section:z=>{const x=w(z),y=h(z),p=[[x-.018,y-.052],[x,y-.02],[x*.91,y-.003],[0,y]];return p.slice(0,-1).map((a,i)=>arc2('roof',DETAIL.low?(commercial?4:8):15,a,[(a[0]+p[i+1][0])/2,(a[1]+p[i+1][1])/2+.003],p[i+1]));},yb:z=>h(z)-.053,zs:seq(DETAIL.low?(commercial?24:48):105,z0,z1),wellX:.3,front:.015,rear:.015,pick:()=> 'paint'});for(const g of Object.values(S.geo))K.add(g,mat);}
function pane(K,M,p,frame=M.chrome,r=.015){K.plate(p,.006,M.glass,{r:.026,bev:0,inside:[0,1.1,0]});K.tube(p,r,frame,{closed:true,bend:.03,cap:false});}
function wheel(K,M,R,half,kind,dual=false){const g=new THREE.Group(),bead=kind==='bmw'?.1778:kind==='police'?.1905:kind==='morris'?.1778:R*.55;const h=half,lathe=(p,m)=>K.add(new THREE.LatheGeometry(p.map(a=>V2(...a)),DETAIL.low?48:80).rotateZ(-PI/2),m,0,0,0,g);
 function tire(offset){const t=tyreParts([[-h*.86,bead],[-h,bead+.018],[-h,R-.035],[-h*.73,R-.008],[-h*.36,R],[h*.36,R],[h*.73,R-.008],[h,R-.035],[h,bead+.018],[h*.86,bead]]);K.add(t.carcass,M.rubber,offset,0,0,g);for(const a of [-.5,0,.5])K.torus(R-.002,.002,M.dark,offset+a*h,0,0,'x',g,72);}
 tire(0);if(dual)tire(-2*h-.035);const col=kind==='morris'?paint(0xddd5c0,.55,.15):kind==='bmw'?M.alloy:kind==='police'?M.black:paint(0x6b6053,.9,.15);
 lathe([[bead,-h*.7],[bead,h],[bead-.01,h+.013],[bead-.03,h+.005],[bead-.044,h-.023],[.075,h-.025],[.001,h-.025]],col);
 if(kind==='bmw'){K.cyl(bead*.81,bead*.81,.035,M.iron,h-.055,0,0,'x',48,g);for(let i=0;i<20;i++){const a=i*PI/10;const q=K.box(.029,bead*.65,.018,M.alloy,h-.002,bead*.59*Math.cos(a),bead*.59*Math.sin(a),.004,g);q.rotation.x=a;}K.cyl(.061,.061,.04,M.alloy,h+.01,0,0,'x',48,g);K.cyl(.023,.023,.006,M.chrome,h+.034,0,0,'x',32,g);for(let i=0;i<4;i++){const a=i*PI/2;K.cyl(.010,.010,.010,i%2?paint(0xe5e5e5):paint(0x275fa6),h+.039,.010*Math.cos(a),.010*Math.sin(a),'x',12,g);}}
 else if(kind==='morris'||kind==='police'){lathe([[.001,h+.065],[bead*.32,h+.061],[bead*.50,h+.046],[bead*.59,h+.019]],M.chrome);}
 else{for(let i=0;i<10;i++){const a=i*PI/5;K.cyl(.021,.021,.017,M.dark,h+.006,bead*.68*Math.cos(a),bead*.68*Math.sin(a),'x',20,g);K.cyl(.011,.011,.021,M.iron,h+.024,bead*.39*Math.cos(a),bead*.39*Math.sin(a),'x',6,g);}K.cyl(.073,.073,.055,M.iron,h+.02,0,0,'x',32,g);}
 return g;}
function mount(K,M,wheels,axles,R,h,kind){for(const {z,track,front,dual} of axles){const of=wheel(K,M,R,h,kind,dual);for(const s of [-1,1]){const node=of.clone();node.position.set(s*track/2,R,z);if(s<0)node.rotation.y=PI;K.root.add(node);wheels.push({node,of,front:!!front,r:R});}K.cyl(.046,.046,track,M.iron,0,R,z,'x',20);}}
function controls(K,M,{x=-.36,y=.93,z=.50,r=.17,woodR=false}){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.x=.70;K.root.add(g);K.torus(r,.013,woodR?paint(0x6e3b21,.3):M.black,0,0,0,'z',g,72);K.cyl(.04,.04,.028,M.chrome,0,0,0,'z',32,g);for(let i=0;i<3;i++){const a=i*PI*2/3;K.box(r*.84,.018,.01,M.alloy,.52*r*Math.cos(a),.52*r*Math.sin(a),0,.004,g).rotation.z=a;}return g;}
function bench(K,M,m,w,y,z,split=false){K.box(w,.15,.44,m,0,y,z,.05);K.box(w,.44,.14,m,0,y+.25,z-.22,.06);for(let i=0;i<12;i++){const x=w*(i/11-.5)*.86;K.box(.006,.28,.009,M.trim,x,y+.26,z-.146,.002);if(split&&i===6)K.box(.013,.35,.022,M.trim,x,y+.26,z-.143,.002);}}
function dial(K,M,x,y,z,r){const t=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#141619';g.fillRect(0,0,w,h);g.strokeStyle='#e4dcc9';g.fillStyle='#e4dcc9';for(let i=0;i<25;i++){const a=(.75+i/24*1.5)*PI;g.beginPath();g.moveTo(64+44*Math.cos(a),64+44*Math.sin(a));g.lineTo(64+53*Math.cos(a),64+53*Math.sin(a));g.stroke();}g.strokeStyle='#e9a24b';g.lineWidth=3;g.beginPath();g.moveTo(64,64);g.lineTo(29,89);g.stroke();});K.cyl(r,r,.016,M.chrome,x,y,z,'z',32);K.add(new THREE.CircleGeometry(r-.004,32),phys({map:t,roughness:.5}),x,y,z-.010).rotation.y=PI;}
function sign(K,w,h,lines,x,y,z,ry=0,bg='#242321',fg='#e9c54d'){return K.label(w,h,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='rgba(215,185,100,.7)';g.lineWidth=2;g.strokeRect(3,3,W-6,H-6);g.textAlign='center';g.textBaseline='middle';for(let i=0;i<lines.length;i++){g.fillStyle=Array.isArray(fg)?fg[i%fg.length]:fg;let s=Math.min(H/(lines.length+0.25)*.83,W/(Math.max(1,lines[i].length)*.65));g.font=`bold ${s}px Georgia`;g.fillText(lines[i],W/2,(i+.5)*H/lines.length);}for(let i=0;i<90;i++){const a=(i*37)%W,b=(i*53)%H;g.fillStyle='rgba(205,170,95,.10)';g.fillRect(a,b,1+(i%3),3+(i%7));}},x,y,z,{ry});}
// Swing-A-Ling: Morris Minor pickup, 2.18 m wheelbase, narrow 14-inch tires.
export function swing(M){const K=makeKit(M),black=paint(0x1e1f21,.64,.10),yellow=paint(0xd9b830,.76,0),ply=wood(0x342c23),cream=paint(0xddd5c0,.55,.15),R=.30,ZF=1.09,ZR=-1.09;
 // Local working-truck patina. Only painted steel uses oxide; timber and sign lettering never get metal rust.
 black.userData.vqhSwingSteel=true;
 const rackSteel=M.iron.clone();rackSteel.userData.vqhSwingSteel=true;
 function agedArtwork(g,w,h,level=1){
   g.save();
   // Thin chalky paint fading, rain streaks, and chips along exposed board edges.
   const fade=g.createLinearGradient(0,0,0,h);fade.addColorStop(0,'rgba(235,219,176,.12)');fade.addColorStop(.44,'rgba(235,219,176,.025)');fade.addColorStop(1,'rgba(89,68,43,.18)');g.fillStyle=fade;g.fillRect(0,0,w,h);
   for(let k=0;k<120;k++){let x=(k*137.59+7)%w,y=(k*71.31)%h;g.fillStyle=k%4?'rgba(62,45,32,.11)':'rgba(224,201,155,.15)';g.fillRect(x,y,.6+k%3,(4+k%23)*h/650);}
   for(let k=0;k<96;k++){let x=(k*79.43)%w,y=(k%2?1-(k%11)*.003:(k%11)*.004)*h;g.fillStyle=k%3?'rgba(68,46,30,.45)':'rgba(210,184,135,.40)';g.fillRect(x,y,(2+k%6)*w/550,(1+k%4)*h/550);}
   g.restore();
 }M.glass.opacity=.28;M.glass.color.set(0xc1c4b9);
 // 10H: individual Morris body shell, bonnet and separate curved wings.
 // Every surface is in metres; front +Z. Wheelbase and track unchanged.
 const base=curve([[-1.855,.42],[-1.40,.33],[-.48,.31],[.65,.31],[1.45,.35],[1.855,.45]]);
 const width=curve([[-1.855,.57],[-1.3,.61],[-.52,.62],[.05,.62],[.56,.59],[.88,.48],[1.35,.37],[1.65,.31],[1.855,.245]]);
 const height=curve([[-1.855,.75],[-.52,.79],[.36,.91],[.64,1.015],[.90,1.005],[1.20,.96],[1.50,.88],[1.72,.79],[1.855,.68]]);
 function centreSection(z){const w=width(z),y=base(z),h=height(z),n=DETAIL.low?8:16;return [arc2('side',n,[w*.90,y],[w*1.02,y+.19],[w,h-.14]),arc2('shoulder',n,[w,h-.14],[w*.99,h-.045],[w*.77,h-.012]),arc2('deck',n,[w*.77,h-.012],[w*.35,h+.006],[0,h])];}
 const S=loft({section:centreSection,yb:base,zs:seq(DETAIL.low?95:170,-1.855,1.855),wellX:.30,front:.020,rear:.020,pick:(id,z,y,x)=>id==='deck'&&z>-.50&&z<.52&&x<.49?'opening':'paint'});
 for(const [id,g] of Object.entries(S.geo)){if(id==='opening')g.dispose();else K.add(g,id==='under'?M.iron:black);}
 // Each wing is a curved three-dimensional panel with an open wheel aperture.
 // The outer lip tracks the actual tyre; a second skin forms the wheel-well return.
 function wing(s,ax,front){const zmin=ax-(front?.63:.63),zmax=ax+(front?.67:.61),arch=.342;
 const zkeys=front?[[zmin,.55],[ax-.45,.68],[ax,.775],[ax+.30,.74],[ax+.51,.60],[zmax,.32]]:[[zmin,.56],[ax-.45,.69],[ax,.775],[ax+.40,.70],[zmax,.60]],out=curve(zkeys);
 const top=curve(front?[[zmin,.58],[ax-.40,.72],[ax,.86],[ax+.26,.85],[ax+.46,.75],[zmax,.58]]:[[zmin,.56],[ax-.36,.72],[ax,.84],[ax+.35,.73],[zmax,.57]]);
 const edge=z=>Math.max(.37,Math.abs(z-ax)<arch?R+Math.sqrt(arch*arch-(z-ax)**2):0);
 const stations=seq(DETAIL.low?72:132,zmin,zmax);for(let i=0;i<=48;i++)stations.push(ax+arch*Math.cos(i*PI/48));stations.sort((a,b)=>a-b);
 const P=[],I=[],N=DETAIL.low?16:32,uv=[];
 for(const z of stations){const x=out(z),b=edge(z),h=Math.max(b+.06,top(z)),inner=front?Math.min(width(z)*.97,x-.13):.57;for(let i=0;i<=N;i++){const t=i/N;let px,py;if(t<.5){const u=t*2;px=x-.038*(1-u)**2;py=b+(h-b)*Math.sin(u*PI/2);}else{const u=(t-.5)*2;px=x+(inner-x)*Math.sin(u*PI/2);py=h-(h-Math.min(h-.035,height(z)-.045))*u*u;}P.push(s*px,py,z);uv.push((z-zmin)/(zmax-zmin),t);}}
 for(let j=0;j<stations.length-1;j++)for(let i=0;i<N;i++){let k=j*(N+1)+i,l=k+N+1;if(s>0)I.push(k,k+1,l,k+1,l+1,l);else I.push(k,l,k+1,k+1,l,l+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(I);g.computeVertexNormals();
 const wingPaint=front?black:phys({color:0xffffff,map:canvasTex(512,256,(g,w,h)=>{g.fillStyle='#1e1f21';g.fillRect(0,0,w,h);g.textAlign='center';g.font='italic bold 56px Georgia';g.strokeStyle='#302f24';g.lineWidth=5;g.strokeText('REGGAE',w*.50,h*.74);g.fillStyle='#d9c98b';g.fillText('REGGAE',w*.50,h*.74);g.font='bold 37px Georgia';g.fillStyle='#b95f42';g.fillText('SOUL',w*.28,h*.48);g.fillStyle='#d9b830';g.fillText('NATTY',w*.73,h*.48);for(let k=0;k<10;k++){g.fillStyle=k%2?'#c8ad67':'#8d9f61';g.fillRect((k*41+17)%w,95+(k*37)%110,5,5);}agedArtwork(g,w,h);}),roughness:.68,metalness:.10,clearcoat:.18});
 K.add(g,wingPaint);
 K.tube(seq(56,.04,PI-.04).map(t=>{const z=ax-arch*Math.cos(t);return [s*(out(z)-.037),R+arch*Math.sin(t)+.004,z]}),.009,yellow,{cap:false});
 // wheel well lining and narrow inner return, outside the rotating tyre
 const well=[];for(let i=0;i<=40;i++){const t=i*PI/40,z=ax-arch*Math.cos(t),y=R+arch*Math.sin(t);well.push([s*(out(z)-.040),y,z]);}K.tube(well,.012,black,{cap:false});
 }
 for(const side of [-1,1]){wing(side,ZF,true);wing(side,ZR,false);}
 // Complete steel cab: shaped roof, broad A pillars, front cowl, door surrounds and rear wall.
 const ft=.32,fb=.64,rt=-.48,rb=-.58;
 roof(K,M,rt-.045,ft+.08,.545,.612,1.49,1.56,black,true);
 const screen=[[-.56,.98,fb],[-.49,1.47,ft],[.49,1.47,ft],[.56,.98,fb]];
 K.window(screen,{frame:black,w:.032,t:.033,r:.105,glass:false});
 // Single-piece curved Minor 1000 windscreen. Keep curvature subtle at outer edges.
 const sp=[],si=[],nu=32,nv=12;for(let j=0;j<=nv;j++){const v=j/nv;for(let i=0;i<=nu;i++){const u=2*i/nu-1;const w=.528-.071*v;sp.push(w*u,1.005+.442*v,.620-.293*v+.024*(1-u*u));}}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*(nu+1)+i,l=k+nu+1;si.push(k,k+1,l,k+1,l+1,l);}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sg.setIndex(si);sg.computeVertexNormals();K.add(sg,M.glass);
 K.tube(screen,.008,M.chrome,{closed:true,bend:.075,cap:false});
 K.plate([[-.60,.88,.57],[-.56,.98,fb],[.56,.98,fb],[.60,.88,.57]],.06,black,{r:.022,inside:[0,.9,.25]});
 K.tube([[-.43,1.005,.63],[-.25,1.015,.63],[-.12,1.22,.49]],.006,M.chrome,{cap:false});
 K.tube([[.12,1.005,.63],[.28,1.015,.63],[.42,1.22,.49]],.006,M.chrome,{cap:false});
 const rearCab=[[-.60,.81,rb],[-.53,1.47,rt],[.53,1.47,rt],[.60,.81,rb]];K.plate(rearCab,.045,black,{r:.09,inside:[0,1.1,0]});
 for(const side of [-1,1]){
 const sideWindow=[[side*.59,.92,.57],[side*.51,1.47,.32],[side*.53,1.47,-.43],[side*.60,.92,-.48]];
 K.window(sideWindow,{frame:black,w:.045,t:.04,r:.085});K.tube(sideWindow,.007,M.chrome,{closed:true,bend:.08,cap:false});
 K.plate([[side*.60,.80,.61],[side*.59,.92,.57],[side*.60,.92,-.48],[side*.61,.81,-.55]],.04,black,{r:.025,inside:[0,.9,0]});
 K.tube([[side*.604,.91,.58],[side*.621,.44,.53],[side*.621,.43,-.49],[side*.605,.90,-.53]],.0035,M.dark,{bend:.04,cap:false});
 K.box(.025,.028,.11,M.chrome,side*.625,.88,-.39,.008);
 K.tube([[side*.62,.35,.60],[side*.625,.35,-.54]],.009,yellow,{cap:false});
 K.add(new THREE.SphereGeometry(.113,32,20).scale(1,1,1.55),black,side*.566,.716,1.46);
 K.lamp(.091,side*.566,.716,1.615,{bezel:M.chrome,rings:2});K.lamp(.036,side*.63,.53,1.57,{bezel:M.chrome,lensM:M.amber,rings:1});
 K.box(.10,.065,.025,M.red,side*.58,.62,-1.855,.012);
 // Artwork on the relatively flat door skin, matching the period photo's records and folk lettering.
 K.label(.93,.37,(g,w,h)=>{g.fillStyle='#1e1f21';g.fillRect(0,0,w,h);g.textAlign='center';g.font=`italic bold ${h*.17}px Georgia`;g.fillStyle='#e3d8a9';g.fillText('Peace & Love',w*.50,h*.22);for(const [x,y,r] of [[.25,.62,.18],[.76,.60,.19]]){g.fillStyle='#111214';g.beginPath();g.arc(w*x,h*y,h*r,0,PI*2);g.fill();g.strokeStyle='#888073';g.lineWidth=1;for(let k=1;k<4;k++){g.beginPath();g.arc(w*x,h*y,h*r*k/4,0,PI*2);g.stroke();}g.fillStyle='#c55d40';g.beginPath();g.arc(w*x,h*y,h*r*.28,0,PI*2);g.fill();}g.fillStyle='#d9b830';g.font=`italic bold ${h*.17}px Georgia`;g.fillText('SWING',w*.50,h*.91);agedArtwork(g,w,h);},side*.631,.63,.015,{ry:side*PI/2,px:512,rough:.62,metal:.02});
 }
 // Tall narrow grille inset on the Morris nose, convex grille surround and bonnet seam.
 const face=[[-.252,.45,1.873],[-.279,.61,1.873],[-.246,.70,1.873],[-.16,.77,1.873],[.16,.77,1.873],[.246,.70,1.873],[.279,.61,1.873],[.252,.45,1.873]];
 K.plate(face,.02,M.chrome,{r:.042,inside:[0,.6,1.2]});const inner=face.map(([x,y,z])=>[x*.91,.60+(y-.60)*.89,z+.012]);K.plate(inner,.012,M.dark,{r:.03,inside:[0,.6,1.2]});
 // Curved horizontal bars with recessed radiator core and period centre badge.
 K.plate(inner.map(([x,y,z])=>[x*.97,y,z-.005]),.012,M.iron,{r:.025,inside:[0,.6,1.2]});
 for(let i=0;i<10;i++){const y=.475+i*.027,w=.246-.10*Math.max(0,(y-.64)/.11);K.tube(seq(14,-w,w).map(x=>[x,y,1.883+.011*(1-(x/w)**2)]),.0042,M.chrome,{cap:false});}
 K.plate([[-.035,.745,1.891],[-.029,.793,1.866],[.029,.793,1.866],[.035,.745,1.891]],.006,M.chrome,{r:.01,inside:[0,.7,1.6]});
 // Raised wing-to-cowl seams and small bonnet hinges, follow the actual shell instead of a rectangular decoration.
 for(const side of [-1,1]){K.tube(seq(32,.72,1.64).map(z=>{const x=side*width(z)*.76;return [x,S.topY(z,x)+.003,z]}),.0025,M.dark,{cap:false});K.box(.035,.016,.065,M.chrome,side*.18,S.topY(.72,side*.18)+.007,.72,.005);}

 K.tube([[-.69,.395,1.59],[-.57,.385,1.76],[-.32,.385,1.888],[.32,.385,1.888],[.57,.385,1.76],[.69,.395,1.59]],.023,M.chrome,{bend:.10});
 K.tube(seq(32,.68,1.82).map(z=>[0,S.topY(z,0)+.004,z]),.004,M.chrome,{cap:false});
 // Kiosk sits BEHIND the cab; only the separate mesh rack projects over it.
 const rear=-1.85,front=-.53,L=front-rear,mid=(front+rear)/2;
 K.box(1.49,.09,L,ply,0,.79,mid,.015);
 // Real timber wall construction around the service bay. Keep the painted exterior board as the visual reference.
 // Timber carcass with a hollow display cavity instead of a solid rectangular block.
 const boardW=L-.05, boardH=2.10, boardY=1.87;
 const display={u:.045,v:.28,w:.47,h:.445}, hatch={u:.55,v:.34,w:.415,h:.17};
 const windowRect=(side,r)=>({z:mid-side*boardW*(r.u+r.w/2-.5),y:boardY+boardH*(.5-r.v-r.h/2),w:boardW*r.w,h:boardH*r.h});
 const outline=(x,r)=>[[x,r.y-r.h/2,r.z-r.w/2],[x,r.y+r.h/2,r.z-r.w/2],[x,r.y+r.h/2,r.z+r.w/2],[x,r.y-r.h/2,r.z+r.w/2]];
 K.box(1.46,2.08,.035,ply,0,1.87,front-.023,.004);
 K.box(1.46,.045,L-.045,ply,0,2.89,mid,.006);
 roof(K,M,rear-.025,front+.025,.79,.81,2.99,3.10,yellow,true);
 // Framed opening geometry follows the same normalized coordinates as the hand-painted board.
 for(const side of [-1,1]){const outer={z:mid,y:boardY,w:boardW,h:boardH},d=windowRect(side,display),h=windowRect(side,hatch);
  K.plate(outline(side*.748,outer),.022,ply,{holes:[outline(side*.748,d),outline(side*.748,h)],r:.003,hr:.002,bev:.002,inside:[0,boardY,mid]});
  K.box(.018,d.h,d.w,M.dark,side*.654,d.y,d.z,.002);
  K.box(.018,h.h,h.w,M.dark,side*.630,h.y,h.z,.002);
  // Separate record sleeves, narrow shelves, and dark vinyl edges behind the glass.
  const sleeveColors=[0xba9773,0x8f4f3a,0x4a6962,0xbebca1,0x394952].map(c=>paint(c,.84,0));
  for(let j=0;j<5;j++){
   const y=d.y+d.h*(.5-(j+.5)/5),sh=d.h/5;
   K.box(.102,.012,d.w-.014,ply,side*.705,y-sh*.48,d.z,.002);
   for(let i=0;i<3;i++){const z=d.z+side*d.w*(.5-(i+.5)/3),sw=d.w/3,c=(i*3+j*2)%5;
    K.box(.013,.175,.175,sleeveColors[c],side*.714,y,z,.002);
    // Reuse the existing abstract sleeve palette; no unsupported artist/title claims.
    K.label(.171,.171,(g,w,h)=>{g.fillStyle=['#ba9773','#8f4f3a','#4a6962','#bebca1','#394952'][c];g.fillRect(0,0,w,h);g.fillStyle=['#ded4ae','#603d33','#283a36'][(i+j)%3];g.beginPath();g.arc(w*.51,h*.42,w*.27,0,PI*2);g.fill();g.fillStyle='#e2d5b3';g.fillRect(w*.08,h*.80,w*.84,h*.07);},side*.722,y,z,{ry:side*PI/2,px:64,rough:.84,metal:0});
    K.box(.006,.160,.005,M.black,side*.724,y,z+side*.084,.001);
   }
  }
  K.box(.16,.026,h.w+.018,ply,side*.70,h.y-h.h/2,h.z,.005);
  K.box(.08,.022,h.w,ply,side*.69,h.y+h.h/2,h.z,.004);
  // Shallow shelf within the service opening, with upright record storage.
  for(let i=0;i<10;i++){const z=h.z-h.w*.39+i*h.w*.078;K.box(.073,.13,.007,sleeveColors[i%5],side*.676,h.y-h.h/2+.082,z,.001);}
 }

 const art=(g,w,h)=>{g.fillStyle='#292925';g.fillRect(0,0,w,h);const X=x=>x*w,Y=y=>y*h;function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(X(x),Y(y),X(a),Y(b));}function lettering(txt,x,y,size,c,outline='#1c211d',italic=false){g.textAlign='center';g.textBaseline='middle';g.font=`${italic?'italic ':''}bold ${Math.round(Math.min(h*size,w*.91/(txt.length*.63)))}px Georgia`;g.lineWidth=h*.008;g.strokeStyle=outline;g.strokeText(txt,X(x),Y(y),w*.94);g.fillStyle=c;g.fillText(txt,X(x),Y(y),w*.94);}
 rect(.015,.015,.97,.205,'#d9b830');lettering('SWING A LING',.50,.075,.085,'#bb482c','#492c1d',true);lettering('mobile Record SHACK',.50,.165,.055,'#372e24','#ead16b',true);lettering('GIVE THANKS ALWAYS GOD IS LOVE',.50,.245,.020,'#e3c966');
 rect(.045,.28,.47,.445,'#6b685b');rect(.55,.28,.415,.055,'#426376');lettering('FOR TAPES',.755,.308,.043,'#dfcfaa','#71352a');rect(.55,.34,.415,.17,'#111311');rect(.55,.515,.415,.072,'#65878b');lettering('Records',.755,.552,.052,'#dfd5b5','#31342a',true);rect(.55,.592,.415,.08,'#c49c41');lettering('DISCO',.755,.632,.052,'#b54f2c','#ebd8a5',true);rect(.55,.68,.415,.10,'#262f29');lettering('OLDIES',.755,.73,.055,'#e1d9b6','#617e63');

 rect(.045,.735,.47,.095,'#5c7778');lettering('GOSPEL',.28,.783,.060,'#c74f32','#ecd3aa');lettering('REGGAE  •  SOUL',.49,.885,.052,'#e6d1a4','#3b4c39',true);lettering('NATTY',.30,.95,.047,'#d9b830','#332a21',true);
 for(let i=0;i<800;i++){const x=(i*137.71)%w,y=(i*71.23)%h;g.fillStyle=i%4?'rgba(204,179,115,.10)':'rgba(23,24,21,.18)';g.fillRect(x,y,1+i%3,1+i%9);}agedArtwork(g,w,h);g.clearRect(display.u*w,display.v*h,display.w*w,display.h*h);g.clearRect(hatch.u*w,hatch.v*h,hatch.w*w,hatch.h*h);};
 for(const side of [-1,1]){const x=side*.75,ry=side*PI/2;const board=K.label(L-.05,2.10,art,side*.762,1.87,mid,{ry,px:1024,rough:.81,metal:0});if(board.material){board.material.alphaTest=.5;board.material.transparent=false;}for(const z of [rear+.02,front-.02])K.box(.045,2.12,.045,yellow,x,1.87,z,.004);for(const y of [.84,2.92])K.box(.045,.035,L-.04,yellow,x,y,mid,.004);
 // Timber jambs now follow the actual service and display apertures on both mirrored sides.
 const d=windowRect(side,display),h=windowRect(side,hatch),glassX=side*.754;
 const corners=outline(glassX,d),hCorners=outline(side*.764,h);
 K.plate(corners,.004,M.glass,{r:.004,bev:0,inside:[0,1.87,mid]});K.tube(outline(side*.767,d),.008,ply,{closed:true,bend:.008,cap:false});
 K.tube(hCorners,.010,ply,{closed:true,bend:.005,cap:false});
 // Mounting screws and corner plates along the existing painted timber framework.
 for(const z of [rear+.04,front-.04])for(const y of [.92,1.40,1.88,2.36,2.84])K.cyl(.006,.006,.004,M.iron,side*.774,y,z,'x',12);
 for(const y of [d.y-d.h/2+.025,d.y+d.h/2-.025])for(const z of [d.z-d.w/2+.022,d.z+d.w/2-.022])K.cyl(.005,.005,.004,M.iron,side*.775,y,z,'x',10);
 K.box(.090,.026,h.w+.022,ply,side*.785,h.y-h.h/2,h.z,.005);
 for(const z of [h.z-h.w*.42,h.z+h.w*.42])K.box(.022,.018,.046,M.iron,side*.779,h.y+h.h/2,z,.002);

 }
 // Separate rear doors (closed during driving), flush painted board with visible latches.
 for(const side of [-1,1]){K.box(.727,2.08,.042,ply,side*.368,1.87,rear,.008);for(const y of [1.04,2.65])K.box(.084,.10,.022,M.iron,side*.69,y,rear-.026,.005);K.box(.065,.09,.022,M.chrome,side*.055,1.69,rear-.030,.005);}
 sign(K,1.39,1.00,['SWING A LING','ONE STOP','Records','SHACK'],0,2.20,rear-.037,PI,'#272621',['#e7ca4b','#e1d5a7','#d7623e']);K.box(1.18,.075,.19,M.iron,0,.62,-1.94,.018);
 // Restore the construction seam across the painted rear face: two real doors, not one slab.
 K.box(.009,2.035,.006,M.dark,0,1.87,rear-.043,.001);
 for(const side of [-1,1])for(const y of [1.04,2.65])for(const x of [side*.667,side*.713])K.cyl(.005,.005,.006,M.alloy,x,y,rear-.040,'z',10);
 K.box(.145,.018,.026,M.iron,0,1.69,rear-.052,.004);K.cyl(.012,.012,.016,M.chrome,.055,1.69,rear-.069,'z',14);
 // Sloping expanded-metal speaker rack over the cab: real frame, dark mesh and speakers.
 const rackFront=.42,rackRear=front-.012,yBot=1.84,yFront=2.20,yRear=2.79;
 const rackSide=s=>[[s*.70,yBot,rackRear],[s*.70,yBot,rackFront],[s*.70,yFront,rackFront],[s*.70,yRear,rackRear]];
 // Expanded metal is a cutout texture on actual sloping panels, not an opaque black slab.
 const meshTex=canvasTex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#8e8880';g.lineWidth=4;for(let j=-20;j<=20;j++){const a=j*32;for(const dir of [-1,1]){g.beginPath();g.moveTo(a,0);g.lineTo(a+dir*w,h);g.stroke();}}},{repeat:[2,2]});
 const meshMat=phys({color:0x4a4540,map:meshTex,alphaTest:.45,roughness:.83,metalness:.62,depthWrite:true});meshMat.userData.vqhSwingSteel=true;
 const rackPanel=(pts)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const m=K.add(g,meshMat);m.castShadow=false;return m;};
 for(const side of [-1,1]){const p=rackSide(side);rackPanel(p);K.tube(p,.018,rackSteel,{closed:true,bend:.01});K.tube([p[0],p[2]],.009,rackSteel,{cap:false});}
 const top=[[-.70,yRear,rackRear],[.70,yRear,rackRear],[.70,yFront,rackFront],[-.70,yFront,rackFront]];
 rackPanel(top);K.tube(top,.018,rackSteel,{closed:true,bend:.01});
 // Retain the rack profile; mount the mesh in its existing steel perimeter.
 for(const side of [-1,1])for(const [y,z] of [[yBot+.035,rackFront-.035],[yBot+.035,rackRear+.035],[yFront-.035,rackFront-.035],[yRear-.035,rackRear+.035]]){K.box(.030,.045,.045,M.iron,side*.70,y,z,.003);K.cyl(.007,.007,.010,M.alloy,side*.72,y,z,'x',12);}
 K.box(1.37,.045,.92,ply,0,yBot+.023,(rackFront+rackRear)/2,.008);
 // Two distinct dark plywood cabinets with warm exposed baffles and recessed paper cones.
 const cones=[];for(const x of [-.36,.36]){K.box(.64,.32,.42,black,x,2.02,rackFront-.24,.014);K.box(.60,.30,.022,ply,x,2.02,rackFront-.017,.005);cones.push(woofer(K,M,x,2.02,rackFront,.14));}
 rackPanel([[-.70,yBot,rackFront+.063],[.70,yBot,rackFront+.063],[.70,yFront,rackFront+.063],[-.70,yFront,rackFront+.063]]);
 K.tube([[-.70,yBot,rackFront+.065],[.70,yBot,rackFront+.065],[.70,yFront,rackFront+.065],[-.70,yFront,rackFront+.065]],.014,M.iron,{closed:true,bend:.01});
 // External wiring secured along the framework, rather than floating in the cab.
 K.tube([[.61,1.89,rackFront-.04],[.64,1.90,-.12],[.64,1.91,rackRear],[.69,1.72,rackRear]],.007,M.black,{cap:false,bend:.05});
 bench(K,M,paint(0x514536,.78,0),1.10,.57,-.27);K.box(1.1,.15,.22,black,0,.84,.47,.04);dial(K,M,0,.87,.34,.065);const steer=controls(K,M,{x:.34,y:.86,z:.23,r:.16});K.box(1.0,.05,1.0,M.dark,0,.41,-.05,.02);// Worn painted-steel door liners, pull handles, pedals, and period floor shifter.
 const cabTrim=paint(0x35322d,.85,0),rubberMat=paint(0x242522,.94,0);
 for(const sd of [-1,1]){K.box(.018,.29,.79,cabTrim,sd*.574,.66,.035,.009);K.box(.036,.035,.31,black,sd*.556,.81,-.05,.007);K.tube([[sd*.549,.77,-.20],[sd*.532,.79,-.16],[sd*.532,.79,.05],[sd*.549,.77,.09]],.008,M.chrome,{bend:.012,cap:false});K.cyl(.017,.017,.018,M.chrome,sd*.548,.73,.26,'x',16);K.tube([[sd*.533,.73,.26],[sd*.532,.68,.31]],.005,M.chrome,{cap:false});}
 for(let i=0;i<15;i++)K.box(.013,.004,.48,M.trim,-.45+i*.064,.442,.21,.001);
 for(const x of [.23,.33,.43]){K.tube([[x,.46,.46],[x,.57,.49]],.007,M.iron,{cap:false});K.box(.062,.08,.013,rubberMat,x,.575,.48,.004).rotation.x=-.25;}
 K.tube([[0,.46,.13],[.025,.60,.09],[.04,.67,.03]],.008,M.chrome,{bend:.015});K.add(new THREE.SphereGeometry(.024,18,12),black,.04,.67,.03);
 for(let i=0;i<3;i++)K.cyl(.011,.011,.020,M.chrome,-.25+i*.075,.83,.343,'z',16);
 const wheels=[];mount(K,M,wheels,[{z:ZF,track:1.28,front:true},{z:ZR,track:1.28}],R,.072,'morris');
 return {root:K.root,wheels,steer,cones,cockpit:{eye:[.34,1.31,-.04],look:[.34,1.19,4],fov:72},name:'Swing-A-Ling Mobile Record Shack',sub:'3.95 m incl step · 2.18 m wheelbase · reference test',length:3.95,height:3.10,centre:1.48,road:true};}
function woofer(K,M,x,y,z,r){K.cyl(r,r,.035,M.iron,x,y,z,'z',48);K.torus(r*.87,r*.085,M.black,x,y,z+.022,'z',undefined,64);const profile=[[0,.012],[r*.24,.015],[r*.34,.0],[r*.79,-.058],[r*.87,.009]];const cone=K.add(new THREE.LatheGeometry(profile.map(p=>V2(...p)),DETAIL.low?32:64).rotateX(PI/2),paint(0x262626,.90,0),x,y,z+.025);const cap=K.cyl(r*.22,r*.22,.025,M.dark,x,y,z+.04,'z',32);return {cone,cap,z:z+.025,cz:z+.04};}
// Detachable companion stack (standalone inspectable prop, not welded to driving truck).
export function stack(M){const K=makeKit(M),ply=wood(0xc8b48e);K.box(.68,1.35,.55,M.black,0,.675,0,.018);K.box(.63,1.30,.025,ply,0,.675,.285,.008);const cones=[woofer(K,M,0,.36,.305,.245),woofer(K,M,0,.99,.305,.245)];K.box(.68,.35,.42,ply,0,1.525,0,.015);K.box(.59,.25,.03,M.dark,0,1.525,.225,.005);for(let i=0;i<8;i++)K.box(.58,.014,.035,ply,0,1.41+i*.032,.245,.003);return {root:K.root,wheels:[],cones,name:'Swing-A-Ling Companion Sound Stack',sub:'1.70 m stacked height · supplied cabinet dimensions',length:.68,height:1.70,centre:.85,road:true};}
// 6x4 sugarcane truck: 10.4 m overall, axle centres +3.10/-1.80/-3.15.
export function cane(M){const K=makeKit(M),chalk=paint(0xd8d2c4,.70,.05),red=paint(0x8f2a21,.72,.05),mud=paint(0x6b6053,.92,.15),timber=wood(0x5a3e31),rust=paint(0x8b5a42,.88,.45),R=.49,ZF=3.10,ZA=-1.80,ZB=-3.15;M.glass.opacity=.32;M.glass.color.set(0xa4adab);
 // Sculpted lower cab, front wheel cutouts, separate rounded roof and glazing.
 const S=shell(K,M,{z0:2.08,z1:5.11,W:[[2.08,1.12],[2.32,1.20],[3.10,1.25],[4.38,1.23],[4.94,1.19],[5.11,1.11]],B:[[2.08,.76],[2.5,.76],[3.1,.69],[4.8,.62],[5.11,.72]],H:[[2.08,1.86],[3.1,1.87],[4.4,1.84],[5.11,1.79]],axles:[ZF],R,arch:.54,body:red,open:[2.10,4.93,1.09],well:.82,n:210,commercial:true,profile:(z,x,y,t,d)=>{const nose=Math.max(0,Math.min(1,(z-4.35)/.76)),wing=Math.exp(-Math.pow((z-3.10)/.66,2));return [[x*(.88+.045*wing),y,.012],[x*.985,y+d*.19,.009],[x,y+d*.55,-.002],[x*(.988-.025*nose),y+d*.86,-.004],[x*(.93-.035*nose),t-.015,0,.012],[x*.66,t+.008,0,.005],[0,t+.012]];}});
 // Paint oxidation and road dust on the lower red cab. World-height UVs keep mud low rather than across the windshield.
 red.map=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#f3ead6';g.fillRect(0,0,w,h);const dust=g.createLinearGradient(0,0,0,h);dust.addColorStop(0,'rgba(255,250,230,.04)');dust.addColorStop(.55,'rgba(142,112,79,.12)');dust.addColorStop(1,'rgba(80,60,38,.70)');g.fillStyle=dust;g.fillRect(0,0,w,h);let seed=551;const rr=()=>((seed=seed*16807%2147483647)/2147483647);for(let i=0;i<750;i++){const x=rr()*w,y=rr()*h;g.fillStyle=y>h*.56?'rgba(91,61,39,.22)':'rgba(255,250,224,.14)';g.fillRect(x,y,.7+rr()*2,.9+rr()*5);}});
 for(const [id,g] of Object.entries(S.geo)){if(id==='opening'||id==='under')continue;const pos=g.attributes.position.array,uv=[];for(let i=0;i<pos.length;i+=3){uv.push(id==='cap'?pos[i]*.36+.5:Math.max(0,Math.min(1,(pos[i+2]-2.08)/3.06)),Math.max(0,Math.min(1,(pos[i+1]-.62)/1.25)));}g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));}
 roof(K,M,2.12,4.87,1.10,1.19,2.94,3.01,chalk,true);
 // Split curved COE windscreen, thick weathered seals, independent painted cowl and upper visor.
 const windshield=curvedPane(K,M,[[-1.13,1.87,5.035],[-1.05,2.86,4.84],[1.05,2.86,4.84],[1.13,1.87,5.035]],{bow:.075,frame:chalk,seal:M.black,r:.021});
 K.tube(seq(16,0,1).map(t=>windshield(.5,t).toArray()),.017,chalk,{cap:false});
 K.plate([[-1.14,1.78,5.02],[-1.13,1.87,5.035],[1.13,1.87,5.035],[1.14,1.78,5.02]],.035,chalk,{r:.012,inside:[0,1.82,4.8]});
 K.plate([[-1.06,2.86,4.84],[-1.06,2.95,4.84],[1.06,2.95,4.84],[1.06,2.86,4.84]],.05,chalk,{r:.018,inside:[0,2.8,4.6]});
 for(const x of [-.72,.72])K.box(.15,.065,.042,M.amber,x,2.93,4.865,.009);

 for(const s of [-1,1]){curvedPane(K,M,[[s*1.15,1.88,5.02],[s*1.05,2.86,4.84],[s*1.075,2.86,3.34],[s*1.155,1.88,3.34]],{bow:.028,frame:chalk,seal:M.black,r:.016,outward:[s,0,0]});K.tube([[s*1.105,1.88,3.90],[s*1.07,2.86,3.90]],.028,chalk,{cap:false});K.plate([[s*1.15,1.88,3.34],[s*1.08,2.86,3.34],[s*1.08,2.86,2.21],[s*1.17,1.88,2.21]],.045,chalk,{r:.02,inside:[0,2.2,3.6]});K.box(.035,.06,.21,M.chrome,s*1.19,1.72,3.55,.015);
 const doorEdge=z=>[s*(S.sideX(z,1.68)+.006),1.68,z];
 K.tube(seq(24,3.37,4.83).map(doorEdge),.0038,M.dark,{cap:false});
 for(const z of [3.37,4.83])K.tube(seq(18,.91,1.68).map(y=>[s*(S.sideX(z,y)+.008),y,z]),.0038,M.dark,{cap:false});
 K.box(.042,.37,.28,mud,s*1.11,.76,4.41,.018);for(let j=0;j<4;j++)K.box(.044,.018,.25,M.iron,s*1.137,.64+j*.072,4.41,.002);K.tube([[s*1.16,2.15,4.91],[s*1.36,2.20,4.75],[s*1.38,2.43,4.72]],.02,M.iron,{bend:.08});K.box(.10,.35,.24,M.black,s*1.38,2.42,4.72,.035);K.box(.065,.28,.013,M.chrome,s*1.38,2.42,4.59,.009);K.lamp(.14,s*.88,1.27,5.12,{bezel:M.chrome,rings:2});K.box(.18,.095,.035,M.amber,s*1.04,1.64,5.13,.015);K.box(.36,.095,.34,mud,s*1.06,.56,3.95,.02);K.tube(seq(36,0,PI).map(t=>{const z=ZF-.54*Math.cos(t),y=R+.54*Math.sin(t);return [s*(S.sideX(z,Math.max(y,.76))+.009),Math.max(.76,y),z];}),.028,mud,{cap:false});}
 K.plate([[-1.10,1.87,2.11],[-1.08,2.86,2.20],[1.08,2.86,2.20],[1.10,1.87,2.11]],.06,chalk,{r:.04,inside:[0,2.3,3]});K.box(1.52,.64,.06,M.iron,0,1.28,5.13,.07);K.box(1.44,.55,.045,M.dark,0,1.28,5.16,.028);for(let i=0;i<15;i++)K.box(1.39,.013,.026,mud,0,1.025+i*.036,5.18,.003);K.box(2.39,.20,.23,mud,0,.63,5.07,.06);K.box(.46,.14,.016,M.dark,0,.75,5.20,.008);K.tube([[-.87,1.89,5.07],[-.52,1.93,5.07],[-.24,2.36,4.98]],.012,M.black,{cap:false});K.tube([[.10,1.89,5.07],[.42,1.93,5.07],[.72,2.38,4.98]],.012,M.black,{cap:false});
 // Chassis rails and tandem leaf springs, tank, spare and bed.
 for(const s of [-1,1]){K.box(.18,.28,9.92,M.iron,s*.63,.69,-.03,.016);K.cyl(.245,.245,1.12,mud,s*.86,.78,.63,'z',40);for(const z of [ZA,ZB]){for(let i=0;i<4;i++)K.tube([[s*.63,.74+i*.024,z-.57],[s*.63,.60+i*.024,z],[s*.63,.74+i*.024,z+.57]],.013,M.iron,{bend:.25,cap:false});K.box(.54,.67,.045,M.rubber,s*.93,.58,z-.57,.02);}K.box(.04,.17,4.7,mud,s*1.19,.85,-1.69,.009);}
 K.box(2.48,.20,7.18,timber,0,1.04,-1.54,.025);K.box(2.42,.09,7.12,rust,0,.93,-1.54,.01);for(let j=0;j<9;j++)K.box(2.41,.105,.15,M.iron,0,.86,1.91-j*.84,.01);
 // Open timber cage, side gaps with individual cane ends visible behind the slats.
 for(const s of [-1,1]){for(let j=0;j<=8;j++){const z=-5.13+j*.885;K.box(.12,2.10,.115,timber,s*1.18,2.17,z,.012);K.box(.024,2.12,.045,rust,s*1.249,2.17,z,.004);}for(let j=0;j<8;j++){const y=1.28+j*.267;K.box(.095,.174,7.12,timber,s*1.20,y,-1.54,.008);for(let k=0;k<9;k++)K.cyl(.015,.015,.016,M.iron,s*1.255,y,-5.07+k*.88,'x',10);}}
 for(const z of [-5.11,2.01]){for(let j=0;j<8;j++)K.box(2.30,.174,.085,timber,0,1.28+j*.267,z,.008);for(const x of [-1.14,0,1.14])K.box(.095,2.14,.12,rust,x,2.19,z,.006);}
 for(const z of [-5.11,2.01])for(const x of [-1.14,0,1.14])for(let j=0;j<8;j++)K.cyl(.015,.015,.012,M.iron,x,1.28+j*.267,z+Math.sign(z)*.067,'z',12);
 // Dense stalks: long parallel stems with irregular exposed ends and node rings.
 // Instanced batches keep draw calls low. Generated seed is fixed for reproducible inspection.
 let seed=87219;const random=()=>((seed=seed*16807%2147483647)/2147483647),stalkColors=[0xa89856,0x94854d,0x827342,0x6b5e34,0xb1a467];
 const caneTex=canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#827342';g.fillRect(0,0,w,h);for(let i=0;i<380;i++){const y=random()*h, x=random()*w, l=60+random()*420;g.strokeStyle=['#a89856','#6b5e34','#94854d','#b1a467','#7b6c39'][i%5];g.lineWidth=1+random()*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y+(random()-.5)*10);g.stroke();g.strokeStyle='rgba(75,59,25,.50)';g.lineWidth=1;for(let j=1;j<5;j++){const q=x+l*j/5;g.beginPath();g.moveTo(q,y-2);g.lineTo(q,y+3);g.stroke();}}},{repeat:[3,2]});// Irregular compressed load: actual curved cross sections, lower shoulders and asymmetrical top.
 const loadTop=(x,z)=>{const t=Math.max(0,Math.min(1,(z+5.02)/6.94)),edge=Math.min(1,Math.min(t,1-t)*13),w=(1.055+.029*Math.sin(t*27)+.018*Math.sin(t*61))*(.91+.09*edge),top=3.32+.12*Math.sin(t*17)+.07*Math.cos(t*41);const cs=Math.min(1,Math.abs(x)/w)**(1/.34);return 2.18+(top-2.18)*(Math.sqrt(Math.max(0,1-cs*cs))**.34);};
 const loadP=[],loadUV=[],loadI=[],nZ=DETAIL.low?40:82,nRing=DETAIL.low?20:36;
 for(let j=0;j<=nZ;j++){const t=j/nZ,z=-5.02+6.94*t,edge=Math.min(1,Math.min(t,1-t)*13),w=(1.055+.029*Math.sin(t*27)+.018*Math.sin(t*61))*(.91+.09*edge),top=3.32+.12*Math.sin(t*17)+.07*Math.cos(t*41);for(let i=0;i<=nRing;i++){const a=2*PI*i/nRing,cs=Math.cos(a),sn=Math.sin(a),pow=v=>Math.sign(v)*Math.abs(v)**.34,x=w*pow(cs),y=2.18+(sn>0?(top-2.18):.96)*pow(sn);loadP.push(x,y,z);loadUV.push(t*4,i/nRing*2);if(j<nZ&&i<nRing){const k=j*(nRing+1)+i,l=k+nRing+1;loadI.push(k,k+1,l,k+1,l+1,l);}}}
 for(const j of [0,nZ]){const c=loadP.length/3,z=-5.02+6.94*j/nZ;loadP.push(0,2.18,z);loadUV.push(.5,.5);for(let i=0;i<nRing;i++){const k=j*(nRing+1)+i;if(j===0)loadI.push(c,k+1,k);else loadI.push(c,k,k+1);}}
 const cargo=new THREE.Group();K.root.add(cargo);const core=new THREE.BufferGeometry();core.setAttribute('position',new THREE.Float32BufferAttribute(loadP,3));core.setAttribute('uv',new THREE.Float32BufferAttribute(loadUV,2));core.setIndex(loadI);core.computeVertexNormals();K.add(core,phys({map:caneTex,roughness:.91,metalness:0}),0,0,0,cargo);
 const geom=new THREE.CylinderGeometry(.018,.021,1,DETAIL.low?5:7,1),rings=new THREE.CylinderGeometry(.022,.022,.018,6,1),quat=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),mat=new THREE.Matrix4(),p=new THREE.Vector3(),scale=new THREE.Vector3(),axis=new THREE.Vector3();
 for(let color=0;color<stalkColors.length;color++){const n=DETAIL.low?170:320,m=new THREE.InstancedMesh(geom,paint(stalkColors[color],.83,0),n),nodes=new THREE.InstancedMesh(rings,paint(stalkColors[color],.92,0),n*2);for(let i=0;i<n;i++){let x,y,z,len;if(i<n*.52){x=(random()-.5)*2.18;z=-1.52+(random()-.5)*5.7;y=loadTop(x,z)-.025+random()*.11;len=.85+random()*1.9;}else{const side=i%2?1:-1;x=side*(1.025+random()*.095);y=1.23+random()*1.94;z=-1.52+(random()-.5)*5.0;len=1.0+random()*1.7;}len=Math.min(len,2*Math.min(z+5.15,2.05-z));axis.set((random()-.5)*.32,(random()-.5)*.06,1).normalize();quat.setFromUnitVectors(up,axis);p.set(x,y,z);scale.set(1,len,1);m.setMatrixAt(i,mat.compose(p,quat,scale));for(let j=0;j<2;j++){const off=(j? .26:-.29)*len;p.set(x+axis.x*off,y+axis.y*off,z+axis.z*off);nodes.setMatrixAt(i*2+j,mat.compose(p,quat,new THREE.Vector3(1,1,1)));}}m.castShadow=m.receiveShadow=nodes.castShadow=nodes.receiveShadow=true;cargo.add(m,nodes);}
 // Rough-cut visible ends at the rear of the compressed load, with darker rind and lighter fibrous ends.
 const endsGeom=new THREE.CylinderGeometry(.019,.021,.12,DETAIL.low?6:9),ends=new THREE.InstancedMesh(endsGeom,paint(0xb1a467,.86,0),DETAIL.low?140:300);
 const endCount=DETAIL.low?140:300;for(let i=0;i<endCount;i++){const x=(random()-.5)*2.02,y=1.32+random()*1.92,z=-5.035+random()*.08;axis.set((random()-.5)*.26,(random()-.5)*.16,1).normalize();quat.setFromUnitVectors(up,axis);ends.setMatrixAt(i,mat.compose(new THREE.Vector3(x,y,z),quat,new THREE.Vector3(1,1,1)));}ends.castShadow=true;ends.receiveShadow=true;cargo.add(ends);
 // Dry cane-leaf fringe: curved, tapering folded ribbons (not floating rectangular billboards).
 // Keep the entire batch in the moving cargo group, with deterministic positions and bounded envelope.
 const leafP=[],leafUV=[],leafI=[],leafN=DETAIL.low?180:420;
 let leafSeed=91754;const lr=()=>((leafSeed=leafSeed*16807%2147483647)/2147483647);
 for(let i=0;i<leafN;i++){
  const z0=-4.88+lr()*6.62,x0=(lr()-.5)*1.85,y0=loadTop(x0,z0)-.025+lr()*.055;
  const length=.22+lr()*.57,angle=lr()*2*PI,dx=Math.cos(angle)*length,dz=Math.sin(angle)*length,width=.018+lr()*.027;
  const root=leafP.length/3;
  for(let j=0;j<=6;j++){const t=j/6,x=Math.max(-1.065,Math.min(1.065,x0+dx*t)),z=Math.max(-4.97,Math.min(1.87,z0+dz*t)),y=Math.min(3.67,y0+(loadTop(x,z)-loadTop(x0,z0))*.75+.13*Math.sin(PI*t)-.10*t*t),w=width*(.15+.85*Math.sin(PI*t))*(1-.92*t);
   for(const k of [-1,0,1]){leafP.push(Math.max(-1.09,Math.min(1.09,x+k*w*Math.sin(angle))),y+(k===0?.0035*Math.sin(PI*t):0),Math.max(-5.00,Math.min(1.90,z-k*w*Math.cos(angle))));leafUV.push((k+1)/2,t);}
   if(j<6)for(let k=0;k<2;k++){const a=root+j*3+k,b=a+3;leafI.push(a,b,a+1,a+1,b,b+1);}
  }
 }
 const leafGeo=new THREE.BufferGeometry();leafGeo.setAttribute('position',new THREE.Float32BufferAttribute(leafP,3));leafGeo.setAttribute('uv',new THREE.Float32BufferAttribute(leafUV,2));leafGeo.setIndex(leafI);leafGeo.computeVertexNormals();
 const leafTex=canvasTex(64,256,(g,w,h)=>{g.fillStyle='#a99a63';g.fillRect(0,0,w,h);for(let j=0;j<19;j++){g.strokeStyle=j===9?'#d1be82':j%2?'#837343':'#96834e';g.lineWidth=j===9?2:1;g.beginPath();g.moveTo(j*w/19,0);g.lineTo(j*w/19+2,h);g.stroke();}const fade=g.createLinearGradient(0,0,0,h);fade.addColorStop(0,'rgba(95,78,39,.60)');fade.addColorStop(.35,'rgba(95,78,39,0)');fade.addColorStop(1,'rgba(75,64,37,.55)');g.fillStyle=fade;g.fillRect(0,0,w,h);});
 K.add(leafGeo,phys({map:leafTex,color:0xd0bd86,side:THREE.DoubleSide,roughness:.96,metalness:0}),0,0,0,cargo);
 // Soot-blackened exhaust stack behind the cab, open tip and worn clamps.
const _c1=K.mark();
 const soot=paint(0x40382f,.91,.30);K.tube([[1.03,.83,2.05],[1.03,1.31,2.05],[1.03,3.16,2.05],[1.03,3.24,2.13]],.065,soot,{bend:.06,cap:false});K.torus(.055,.009,M.iron,1.03,3.24,2.13,'y');K.cyl(.049,.049,.008,M.dark,1.03,3.231,2.13,'y',20);for(const y of [1.45,2.40]){K.torus(.068,.012,rust,1.03,y,2.05,'y');K.box(.17,.04,.09,M.iron,1.03,y,2.13,.005);}
K.detach(_c1,'exhaust stack');
 // Faded cream upper coachwork, peeling rust freckles, timber stains and cracks.
 chalk.map=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#e2d8bd';g.fillRect(0,0,w,h);let n=7719;const r=()=>((n=n*16807%2147483647)/2147483647);for(let i=0;i<1900;i++){const x=r()*w,y=r()*h;g.fillStyle=['rgba(93,64,39,.30)','rgba(127,80,43,.23)','rgba(45,39,28,.15)','rgba(255,250,223,.19)'][i%4];g.fillRect(x,y,1+r()*5,1+r()*13);}for(let i=0;i<75;i++){const x=r()*w,y=r()*h;g.fillStyle='rgba(95,64,43,.29)';g.fillRect(x,y,.8+r()*2,12+r()*75);}});
 const scar=paint(0x60402e,.94,.10);for(const side of [-1,1])for(let j=0;j<17;j++){const z=2.65+random()*2.13,y=.90+random()*.67;const x=side*(S.sideX(z,y)+.006);if(Number.isFinite(x)&&Math.abs(z-ZF)>.52){K.box(.006,.008+random()*.027,.02+random()*.06,scar,x,y,z,.002);}}
 // Mud flaps, dual tail lamps, rear cross member.
 K.box(2.4,.18,.18,M.iron,0,.79,-5.1,.02);for(const s of [-1,1]){K.box(.29,.12,.035,M.red,s*.94,.84,-5.21,.017);K.box(.12,.12,.035,M.amber,s*.65,.84,-5.21,.015);}
 const seat=paint(0x534b3f,.83,0);bench(K,M,seat,2.02,1.47,2.78);K.box(2.08,.11,2.53,M.iron,0,1.22,3.53,.03);K.box(2.04,.19,.42,mud,0,1.87,4.62,.07);for(const [x,r] of [[-.64,.078],[-.41,.058],[-.22,.045]])dial(K,M,x,1.92,4.39,r);const steer=controls(K,M,{x:-.52,y:1.87,z:4.17,r:.23});K.tube([[.13,1.25,3.56],[.13,1.52,3.64],[.27,1.74,3.66]],.017,M.iron,{bend:.04});K.add(new THREE.SphereGeometry(.045,20,12),M.black,.27,1.74,3.66);
 // Distinct worn COE interior with exposed hardware, ribbed rubber mat and separate controls.
 const wornVinyl=paint(0x453e34,.91,0),matRubber=paint(0x292923,.97,0);
 for(const sd of [-1,1]){K.box(.026,.32,1.35,wornVinyl,sd*1.085,1.63,4.01,.015);K.box(.068,.050,.52,mud,sd*1.047,1.80,3.91,.009);K.tube([[sd*1.02,1.76,3.72],[sd*1.00,1.79,3.78],[sd*1.00,1.79,4.06],[sd*1.02,1.76,4.11]],.012,M.iron,{bend:.018,cap:false});K.cyl(.024,.024,.030,M.iron,sd*1.051,1.70,4.40,'x',20);K.tube([[sd*1.032,1.70,4.40],[sd*1.032,1.62,4.48]],.008,M.iron,{cap:false});}
 K.box(.83,.018,.65,matRubber,-.53,1.289,3.98,.006);for(let j=0;j<18;j++)K.box(.011,.006,.59,M.trim,-.90+j*.043,1.301,3.98,.001);
 for(const x of [-.78,-.54,-.30]){K.tube([[x,1.31,4.36],[x,1.47,4.43]],.015,M.iron,{cap:false});K.box(.13,.14,.024,matRubber,x,1.49,4.41,.007).rotation.x=-.30;}
 K.box(.42,.15,.035,M.iron,.48,1.86,4.395,.012);for(let i=0;i<6;i++){K.cyl(.013,.013,.025,M.iron,.32+i*.062,1.90,4.367,'z',14);K.box(.018,.024,.017,M.dark,.32+i*.062,1.827,4.367,.002);}
 K.tube([[.74,1.35,3.65],[.72,1.62,3.65],[.72,1.73,3.53]],.018,M.iron,{bend:.04});K.box(.045,.07,.11,M.black,.72,1.72,3.50,.012);
 const wheels=[];mount(K,M,wheels,[{z:ZF,track:1.96,front:true},{z:ZA,track:2.04,dual:true},{z:ZB,track:2.04,dual:true}],R,.128,'cane');return {root:K.root,wheels,steer,cargo,cockpit:{eye:[-.52,2.56,3.22],look:[-.52,2.30,8],fov:72},name:'Sugarcane Haulage Truck',sub:'10.4 m · 6×4 tandem · 4.90 + 1.35 m wheelbase · 460 hp game tune · worn suspension',length:10.4,height:3.8,centre:1.9,road:false};}

// 1972 BMW E9: exact supplied principal dimensions, open greenhouse with thin pillars.
export function bmwe9(M){const K=makeKit(M),blue=paint(0x142e54,.15,.22),tan=paint(0xc58a4d,.68,0),walnut=wood(0x82552b),R=.3143,ZF=1.312,ZR=-1.312;M.glass.opacity=.20;M.glass.color.set(0xc5d0d3);

 // One continuous, seven-panel shell, adapted from the F400/Bravo section loft.
 // Preserve the 2624 mm axle baseline. Station targets below are provisional model
 // proportions, not a measured photographic trace. All cabin trim follows the loft.
 const T=-2.29,N=2.235,A=.356,keys=new Set();
 const sc=k=>{k.forEach(p=>keys.add(p[0]));return curve(k);};
 const W=sc([[T,.765],[-2.17,.801],[-1.76,.826],[ZR,.837],[-.76,.819],[-.10,.808],[.56,.817],[ZF,.836],[1.76,.828],[2.05,.814],[N,.787]]);
 const B=sc([[T,.385],[-2.02,.321],[-1.66,.255],[-.64,.239],[.70,.239],[1.64,.255],[2.02,.335],[N,.416]]);
 const waist=sc([[T,.735],[-2.08,.762],[-1.65,.798],[ZR,.821],[-.65,.830],[.2,.844],[.83,.856],[ZF,.846],[1.72,.819],[2.02,.794],[N,.773]]);
 const crown=sc([[T,.744],[-1.86,.800],[-1.62,.846],[-1.52,.938],[-1.23,1.195],[-1.04,1.323],[-.81,1.359],[-.30,1.370],[.12,1.364],[.34,1.342],[.44,1.283],[.70,1.020],[.83,.873],[1.05,.865],[ZF,.857],[1.70,.837],[2.05,.799],[N,.778]]);
 const beltX=sc([[T,.666],[-1.75,.703],[-1.38,.713],[-.55,.727],[.25,.726],[.82,.716],[ZF,.697],[1.75,.694],[N,.680]]);
 const edgeX=sc([[T,.40],[-1.62,.61],[-1.04,.615],[-.7,.605],[.20,.605],[.42,.615],[.82,.66],[1.14,.46],[N,.41]]);
 const cabin=z=>Math.max(0,Math.min(1,(crown(z)-waist(z))/.35));
 const arch=z=>{let y=B(z);for(const ax of [ZF,ZR]){const d=Math.abs(z-ax);if(d<A)y=Math.max(y,R+Math.sqrt(A*A-d*d));}return y;};
 const section=z=>{
   const w=W(z),lo=arch(z),t=Math.max(waist(z),lo+.075),cab=cabin(z),roofY=crown(z),q=DETAIL.low?.54:1;
   const p0=[w-.055,lo],p1=[w,Math.max(lo+.019,.515+.035*Math.cos(z*.65))],
   p2=[w-.005,Math.max(p1[1]+.018,t-.077)],p3=[w-.037,t],
   p4=[Math.min(beltX(z),p3[0]-.018),t-.005+cab*.009],
   p5=[Math.min(edgeX(z),p4[0]-.018),Math.max(t-.013,roofY-(.010+.035*cab))],
   p6=[p5[0]*.58,roofY-.008*cab],p7=[0,roofY];
   const mid=(a,b,dx=0,dy=0)=>[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy];
   return [
    arc2('rocker',Math.ceil(9*q),p0,[w-.006,lo+(p1[1]-lo)*.35],p1),
    arc2('flank',Math.ceil(12*q),p1,mid(p1,p2,.013),p2),
    arc2('shoulder',Math.ceil(9*q),p2,[w-.009,t-.020],p3),
    arc2('belt',Math.ceil(6*q),p3,mid(p3,p4,0,.004),p4),
    arc2('side',Math.ceil(20*q),p4,mid(p4,p5,.010*cab,.006*cab),p5),
    arc2('roofside',Math.ceil(10*q),p5,[p5[0]-.035,Math.max(p5[1],p6[1]-.008)],p6),
    arc2('roofcentre',Math.ceil(10*q),p6,[p6[0]*.48,p7[1]],p7)
   ];
 };
 const window=[[.755,.873],[.363,1.302],[.075,1.321],[-.615,1.320],[-.885,1.294],[-1.282,.903],[-1.350,.866],[-1.234,.851]];
 const inWindow=(z,y)=>{let hit=false;for(let i=0,j=window.length-1;i<window.length;j=i++){const a=window[i],b=window[j];if((a[1]>y)!==(b[1]>y)&&z<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
 const screen=x=>[.825-.052*(x/.70)**2,.385-.035*(x/.60)**2];
 const rear=x=>[-1.565+.070*(x/.70)**2,-1.045+.035*(x/.60)**2];
 const zs=[...keys,...seq(DETAIL.low?130:265,T,N),...window.map(p=>p[0]),.385,.825,-1.565,-1.045];
 for(const ax of [ZF,ZR])for(let i=0;i<=48;i++)zs.push(ax-A*Math.cos(i*PI/48));
 const S=loft({section,yb:B,zs,wellX:.50,front:.035,rear:.025,pick:(id,z,y,x)=>{
   if(id==='side'&&inWindow(z,y))return 'glass';
   if(id==='roofside'||id==='roofcentre'){const f=screen(x),r=rear(x);if(z>f[1]&&z<f[0]&&x<.70||z>r[0]&&z<r[1]&&x<.68)return 'glass';}
   return 'paint';
 }});
 blue.roughness=.32;blue.clearcoat=.75;blue.clearcoatRoughness=.15;M.glass.opacity=.35;M.glass.roughness=.06;
 for(const [id,g] of Object.entries(S.geo)){const o=K.add(g,id==='glass'?M.glass:id==='under'?M.iron:blue);if(id==='glass')o.castShadow=false;}
 const contour=(s,z,y,o=.003)=>[s*(S.sideX(z,y)+o),y,z];
 const traced=points=>points.flatMap((p,i)=>{const q=points[(i+1)%points.length];return seq(8,0,1).slice(0,-1).map(t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);});
 for(const s of [-1,1])for(const ax of [ZF,ZR]){
   K.tube(seq(48,.02,PI-.02).map(t=>{const z=ax-A*Math.cos(t),p=section(z)[0].pts[0];return [s*(p[0]+.003),p[1]+.003,z];}),.005,blue,{bend:.005,cap:false});
 }
 for(const [fn,width,k] of [[screen,.68,0],[screen,.59,1],[rear,.65,0],[rear,.59,1]])K.tube(seq(40,-width,width).map(x=>{const z=fn(x)[k];return [x,S.topY(z,x)+.004,z];}),.007,M.chrome,{bend:.007,cap:false});
 for(const s of [-1,1]){
   K.tube(traced(window).map(([z,y])=>contour(s,z,y)),.0065,M.chrome,{closed:true,bend:.008,cap:false});
   K.tube(seq(25,.36,-.98).map(z=>{const p=section(z).find(v=>v.id==='side').pts.at(-1);return [s*(p[0]+.004),p[1]+.003,z];}),.0045,M.chrome,{bend:.008,cap:false});
   K.tube(seq(12,.86,1.30).map(y=>contour(s,-.74+(y-.86)*.27,y)),.0038,M.chrome,{bend:.005,cap:false});
 const p=(z,y)=>[s*(S.sideX(z,y)+.004),y,z];K.tube(seq(60,-2.18,2.16).map(z=>p(z,waist(z)-.102)),.0055,M.chrome,{cap:false});for(const [a,b] of [[-2.18,ZR-.39],[ZR+.39,ZF-.39],[ZF+.39,2.16]])K.tube(seq(16,a,b).map(z=>p(z,.34)),.006,M.chrome,{cap:false});K.tube([[...p(.77,.79)],[...p(.70,.42)],[...p(-.87,.42)],[...p(-1.02,.80)]],.0028,M.dark,{bend:.03,cap:false});K.box(.022,.025,.125,M.chrome,...p(-.71,.765),.008);for(let j=0;j<4;j++)K.box(.013,.050,.019,M.dark,...p(1.02+j*.053,.69),.003);K.box(.013,.066,.145,M.chrome,...p(1.82,.55),.008);K.box(.018,.045,.115,M.amber,...p(1.82,.55),.006);
 // Shark nose quad lamps; headlight surrounds sit on a forward-canted grille.
 for(const x of [s*.445,s*.654]){const z=2.271-.012*Math.abs(x);K.cyl(.104,.104,.022,M.dark,x,.642,z,'z',48);K.lamp(.081,x,.642,z+.016,{bezel:M.chrome,rings:3});}K.box(.285,.13,.035,M.chrome,s*.61,.625,-2.31,.015);K.box(.175,.10,.018,M.red,s*.655,.625,-2.333,.010);K.box(.081,.10,.019,M.amber,s*.517,.625,-2.334,.009);K.cyl(.030,.030,.008,M.chrome,s*.689,1.08,-1.17,'x',30);K.cyl(.022,.022,.010,blue,s*.696,1.08,-1.17,'x',24);}
 // The shark-nose fascia is forward-raked in side elevation, with a painted surround,
 // twin dark grille panels and individually placed horizontal alloy vanes.
 const nose=(x,y)=>2.252+.108*(y-.50)-.018*Math.pow(Math.abs(x)/.79,2);
 const fascia=(xy,mat,off=0,r=.012)=>K.plate(xy.map(([x,y])=>[x,y,nose(x,y)+off]),.018,mat,{inside:[0,.65,0],r,bev:.003});
 fascia([[-.794,.49],[-.779,.776],[.779,.776],[.794,.49]],blue,.006,.032);
 for(const sd of [-1,1]){const outline=[[.169,.526],[.169,.732],[.737,.732],[.764,.551]].map(([x,y])=>[sd*x,y]);fascia(outline,M.dark,.015,.018);K.tube(outline.map(([x,y])=>[x,y,nose(x,y)+.025]),.005,M.chrome,{closed:true,bend:.016,cap:false});for(let j=0;j<9;j++){const y=.54+j*.0215,cut=Math.sqrt(Math.max(0,.101**2-(y-.642)**2));let spans=[[.174,.744]];for(const c of [.445,.654]){if(!cut)continue;spans=spans.flatMap(([a,b])=>{if(c+cut<=a||c-cut>=b)return [[a,b]];return [[a,Math.min(b,c-cut)],[Math.max(a,c+cut),b]].filter(([a,b])=>b-a>.009);});}for(const [a,b] of spans)K.tube(seq(10,a,b).map(x=>[sd*x,y,nose(x,y)+.024]),.0032,M.alloy,{cap:false,bend:.008});}}
 // Hood carries the original forward-raked shark nose and a subtle power bulge, with shaped shut lines.
 for(const side of [-1,1]){K.tube(seq(42,.94,2.22).map(z=>[side*(.68-.07*(z-.94)/1.3),S.topY(z,side*(.68-.07*(z-.94)/1.3))+.003,z]),.0026,M.dark,{cap:false});K.tube([[side*.66,.865,.84],[side*.40,1.02,.70]],.005,M.chrome,{cap:false});K.tube([[side*.47,.96,.75],[side*.21,1.11,.60]],.0055,M.dark,{cap:false});}
for(const sd of [-1,1]){const xy=[[.014,.500],[.012,.758],[.117,.773],[.164,.735],[.150,.520],[.116,.493]].map(([x,y])=>[sd*x,y]);fascia(xy,M.dark,.029,.019);K.tube(xy.map(([x,y])=>[x,y,nose(x,y)+.038]),.008,M.chrome,{closed:true,bend:.018,cap:false});for(let i=0;i<5;i++){const x=sd*(.033+i*.022);K.tube([[x,.520,nose(x,.520)+.039],[x,.743,nose(x,.743)+.039]],.0038,M.chrome,{cap:false});}}
 // Thin hood central crease and a small blue/white roundel, conforming to the metal.
 K.tube(seq(26,1.09,2.12).map(z=>[0,S.topY(z,0)+.0015,z]),.0016,blue,{cap:false});
 K.label(.048,.048,(g,w,h)=>{const r=w/2;g.fillStyle='#151515';g.beginPath();g.arc(r,r,r*.96,0,2*PI);g.fill();g.fillStyle='#ddd';g.beginPath();g.arc(r,r,r*.67,0,2*PI);g.fill();g.fillStyle='#326aa9';for(const a of [0,PI]){g.beginPath();g.moveTo(r,r);g.arc(r,r,r*.61,a,a+PI/2);g.closePath();g.fill();}},0,S.topY(2.13,0)+.004,2.13,{rx:-PI/2,px:128});
 // Move the lamps ahead of the grille panel, preserving separate lens geometry.
 for(const z of [-2.287,2.287]){const s=Math.sign(z);K.tube([[-.805,.423,z-s*.17],[-.792,.417,z-s*.06],[-.67,.41,z],[.67,.41,z],[.792,.417,z-s*.06],[.805,.423,z-s*.17]],.029,M.chrome,{bend:.055});for(const x of [-.40,.40])K.box(.057,.14,.075,M.chrome,x,.43,z,.012);}
 for(const z of [-1.68,.93])K.tube(seq(34,-.70,.70).map(x=>[x,S.topY(z,x)+.004,z]),.003,M.dark,{cap:false});K.box(.58,.13,.020,M.dark,0,.52,-2.32,.01);K.plate([[-.54,.343,2.242],[-.52,.46,2.253],[.52,.46,2.253],[.54,.343,2.242]],.014,M.dark,{r:.017,inside:[0,.4,0]});sign(K,.22,.056,['3.0 CS'],.42,.72,-2.332,PI,'#203447','#e0e0e0');
 bench(K,M,tan,1.27,.53,-1.02);for(const s of [-1,1]){const x=s*.365;K.box(.52,.16,.48,tan,x,.54,-.20,.07);K.box(.47,.43,.155,tan,x,.765,-.41,.065);for(let i=0;i<7;i++){const dx=x-.17+i*.057;K.box(.049,.315,.036,tan,dx,.775,-.315,.018);K.tube([[dx-.023,.645,-.29],[dx-.023,.90,-.305]],.0018,M.trim,{cap:false});}K.box(.36,.135,.15,tan,x,1.015,-.432,.055);for(const dx of [-.10,.10])K.cyl(.009,.009,.075,M.chrome,x+dx,.956,-.42,'y',16);K.box(.045,.37,1.82,tan,s*.706,.64,-.35,.025);K.box(.03,.093,1.76,walnut,s*.68,.80,-.35,.01);K.box(.05,.05,.20,M.chrome,s*.67,.70,.11,.009);}
 K.box(1.41,.065,2.18,M.dark,0,.32,-.40,.02);K.box(1.40,.17,.32,M.black,0,.83,.58,.065);K.box(1.36,.085,.035,walnut,0,.805,.412,.01);for(const [x,r] of [[-.56,.055],[-.425,.064],[-.28,.064],[-.14,.045]])dial(K,M,x,.875,.405,r);const steer=controls(K,M,{x:-.36,y:.84,z:.21,r:.17,woodR:true});K.box(.20,.17,.62,walnut,0,.48,-.13,.035);K.tube([[0,.55,.05],[0,.72,.10]],.009,M.chrome);K.add(new THREE.SphereGeometry(.032,24,14),M.black,0,.73,.10);const wheels=[];mount(K,M,wheels,[{z:ZF,track:1.446,front:true},{z:ZR,track:1.402}],R,.0975,'bmw');return {root:K.root,wheels,steer,cockpit:{eye:[-.36,1.20,-.12],look:[-.36,1.12,4.5],fov:70},name:'1972 BMW 3.0 CS (E9)',sub:'4.630 m · 2.624 m wheelbase · 180 hp inline-six',length:4.63,height:1.37,centre:.70,road:true};}

// 1971 Plymouth Fury: full-size fuselage body with black front clip, off-white roof.
export function fury(M){const K=makeKit(M),green=paint(0x1b3b2b,.18,.12),black=paint(0x0d0d0d,.18,.12),white=paint(0xeaeae6,.25,.05),R=.348,ZF=1.524,ZR=-1.524;M.glass.opacity=.23;M.glass.color.set(0xc3cecb);
 // Build each portion along a common continuous section; material boundary at front doors.
 const W=[[-2.71,.91],[-2.53,.963],[-2.22,.991],[-1.52,1.0095],[-.72,1.000],[-.05,.994],[.72,.999],[1.52,1.0095],[2.24,.991],[2.53,.967],[2.71,.937]],B=[[-2.71,.42],[-2.3,.31],[-1.52,.27],[1.52,.27],[2.3,.32],[2.71,.42]],H=[[-2.71,.856],[-2.42,.905],[-1.96,.933],[-1.52,.945],[-.80,.923],[.10,.918],[.75,.925],[1.10,.945],[1.52,.960],[2.02,.939],[2.48,.906],[2.71,.879]];
 const S=shell(K,M,{z0:-2.71,z1:2.71,W,B,H,axles:[ZF,ZR],R,arch:.42,body:id=>id==='clip'?black:green,materialAt:z=>z>=1.025?'clip':'paint',open:[-1.68,1.02,.81],well:.59,n:280,profile:(z,x,y,t,d)=>{const front=Math.max(0,Math.min(1,(z-1.1)/1.61)),rear=Math.max(0,Math.min(1,(-z-1.1)/1.61));const haunch=.018*Math.exp(-((Math.abs(z)-1.52)**2)/.48);return [[x*(.84+.035*front),y,.022],[x*.955,y+d*.19,.016],[x,y+d*.51,-.001],[x*.987,y+d*.77,-.004],[x*(.94-.025*rear),t-.036+haunch,-.002,.012],[x*.855,t-.005+haunch,-.001,.003],[x*.65,t+.006-.014*front,0,.003],[0,t+.018-.014*front]];}});
 // The black front clip is a material region of the continuous shell; the front fascia covers the rounded cap.
 K.box(1.78,.35,.06,black,0,.72,2.724,.045);
 // Body-specific wheel opening lip follows the real aperture; no separate bolt-on fender.
 for(const side of [-1,1])for(const ax of [ZF,ZR]){const pts=[];for(let i=0;i<=40;i++){const angle=Math.PI*i/40,z=ax+.42*Math.cos(angle),y=.348+.42*Math.sin(angle)+.003;pts.push([side*(S.sideX(z,y)+.003),y,z]);}K.tube(pts,.006,M.chrome,{bend:.006,cap:false});}
 const f=1.02,ft=.58,bk=-1.68,bt=-1.13;roof(K,M,bt,ft,.746,.82,1.40,1.448,white);
 const fw=curvedPane(K,M,[[-.90,.95,f],[-.74,1.40,ft],[.74,1.40,ft],[.90,.95,f]],{bow:.052,r:.011});
 curvedPane(K,M,[[-.87,.93,bk],[-.74,1.40,bt],[.74,1.40,bt],[.87,.93,bk]],{bow:.036,r:.011,outward:[0,0,-1]});
 for(const [u,v] of [[.16,.42],[.55,.80]])K.tube([[...fw(u,.045).toArray()],[...fw(v,.32).toArray()]],.006,M.dark,{cap:false});
 for(const s of [-1,1]){const A=[s*.9,.95,f],B1=[s*.74,1.40,ft],C=[s*.74,1.40,bt],D=[s*.87,.93,bk];curvedPane(K,M,[A,B1,C,D],{bow:.018,r:.009,outward:[s,0,0]});const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);for(const t of [.46,.79])K.tube([lerp(A,D,t),lerp(B1,C,t)],.020,black,{cap:false});
 // Substantial formal C-pillar, separate rear quarter opening and painted roof edge.
 K.plate([lerp(A,D,.89),lerp(B1,C,.87),C,D].map(([x,y,z])=>[x+s*.021,y,z]),.031,white,{r:.015,inside:[0,1.12,-.8]});const p=(z,y)=>[s*(S.sideX(z,y)+.009),y,z];K.tube(seq(40,-2.58,2.58).map(z=>p(z,.80)),.009,M.chrome,{cap:false});for(const z of [1.00,-.29,-1.52])K.tube(seq(10,.38,.89).map(y=>p(z,y)),.003,M.dark,{cap:false});for(const z of [.06,-1.06])K.box(.025,.029,.16,M.chrome,...p(z,.83),.009);
 // Painted precinct and badge, supplied 5 PCT identity (stylised shield from text only).
 const dx=s*1.016,ry=s*PI/2;sign(K,.63,.31,['5 PCT','POLICE'],dx,.65,.02,ry,'#1b3b2b','#d7d9c8');K.label(.22,.25,(g,W,H)=>{g.fillStyle='#d8c7a0';g.beginPath();g.moveTo(W*.1,H*.1);g.lineTo(W*.9,H*.1);g.lineTo(W*.84,H*.62);g.lineTo(W*.5,H*.93);g.lineTo(W*.16,H*.62);g.closePath();g.fill();g.fillStyle='#24372d';g.textAlign='center';g.font=`bold ${H*.27}px serif`;g.fillText('5',W*.5,H*.54);},dx,.72,-.53,{ry});
 K.box(.35,.135,.042,M.chrome,s*.78,.74,-2.72,.018);K.box(.30,.105,.04,M.red,s*.78,.74,-2.75,.010);K.box(.013,.06,.15,M.amber,...p(2.13,.62),.009);}
 // Convex front fascia and continuous loop trim, with recessed horizontal quad lamp assemblies.
 const fz=x=>2.754-.035*(x/.93)**2;
 const grilleFace=(w,y0,y1,mat,offset)=>{const P=[],I=[],n=DETAIL.low?20:44;for(let i=0;i<=n;i++){const x=-w+2*w*i/n;P.push(x,y0,fz(x)+offset,x,y1,fz(x)+offset);if(i<n){const k=2*i;I.push(k,k+2,k+1,k+1,k+2,k+3);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();K.add(g,mat);};
 grilleFace(.926,.55,.86,M.chrome,.009);grilleFace(.865,.588,.832,M.dark,.018);
 for(let i=0;i<35;i++){const x=-.85+i*1.7/34;if(Math.abs(x)>.46)continue;K.tube([[x,.600,fz(x)+.025],[x,.819,fz(x)+.025]],.0035,M.chrome,{cap:false});}
 for(let j=0;j<5;j++){const y=.612+j*.048;K.tube(seq(24,-.46,.46).map(x=>[x,y,fz(x)+.028]),.004,M.chrome,{cap:false});}
 for(const sd of [-1,1]){const x=sd*.66;K.box(.405,.173,.038,M.chrome,x,.716,fz(x)+.022,.024);K.box(.367,.142,.028,M.dark,x,.716,fz(x)+.044,.015);for(const d of [-.094,.094]){const xx=x+d;K.box(.166,.112,.030,M.chrome,xx,.716,fz(xx)+.047,.015);K.box(.143,.092,.024,M.lens,xx,.716,fz(xx)+.062,.010);}}
 const loop=[[-.929,.55,fz(-.929)+.016],...seq(30,-.89,.89).map(x=>[x,.55,fz(x)+.022]),[.929,.55,fz(.929)+.016],[.929,.855,fz(.929)+.016],...seq(30,.89,-.89).map(x=>[x,.855,fz(x)+.022]),[-.929,.855,fz(-.929)+.016]];
 K.tube(loop,.015,M.chrome,{closed:true,cap:false,bend:.025});for(const z of [-2.71,2.70]){const s=Math.sign(z);K.tube([[-.99,.42,z-s*.15],[-.88,.42,z],[.88,.42,z],[.99,.42,z-s*.15]],.055,M.chrome,{bend:.11});}K.tube([[-.95,.88,2.70],[-.95,.47,2.70],[.95,.47,2.70],[.95,.88,2.70]],.038,M.chrome,{closed:false,bend:.08});
 // Roof rotary beacons & central siren horn, separate lenses over metal bases.
 K.box(1.20,.048,.22,M.chrome,0,1.473,-.16,.013);for(const s of [-1,1]){const m=phys({color:s<0?0xc61813:0xeaa11a,roughness:.19,clearcoat:1,transparent:true,opacity:.70,emissive:s<0?0x9d0900:0x895000,emissiveIntensity:.40});K.cyl(.124,.124,.039,M.chrome,s*.43,1.514,-.16,'y',32);K.cyl(.112,.122,.092,m,s*.43,1.575,-.16,'y',40);K.add(new THREE.SphereGeometry(.112,32,14,0,PI*2,0,PI/2),m,s*.43,1.621,-.16).scale.y=.48;}K.cyl(.066,.066,.23,M.chrome,0,1.555,-.14,'z',32);K.cyl(.12,.066,.11,M.chrome,0,1.555,-.01,'z',32);K.cyl(.095,.095,.012,M.dark,0,1.555,.054,'z',32);K.tube([[-.83,1.08,.93],[-.99,1.12,.94]],.022,M.chrome,{cap:false});K.lamp(.09,-1.00,1.13,.98,{bezel:M.chrome,rings:2});
 const vinyl=paint(0x32312d,.75,0);bench(K,M,vinyl,1.60,.59,.03);bench(K,M,vinyl,1.60,.59,-1.12);for(const s of [-1,1])K.box(.045,.42,2.25,vinyl,s*.81,.70,-.30,.035);K.box(1.68,.07,2.51,M.dark,0,.35,-.30,.02);K.box(1.68,.19,.38,black,0,.95,.73,.055);sign(K,.68,.064,['0  20  40  60  80  100  120'], -.40,.96,.525,PI,'#151b18','#d5e0ca');K.box(.29,.12,.03,M.chrome,.35,.95,.52,.01);for(let j=0;j<5;j++)K.box(.025,.015,.02,M.dark,.25+j*.044,.94,.498,.003);K.box(.22,.11,.07,M.iron,.24,.80,.44,.012);for(let j=0;j<4;j++)K.box(.014,.04,.02,M.amber,.17+j*.045,.82,.392,.003);const steer=controls(K,M,{x:-.48,y:.92,z:.31,r:.185});K.tube([[-.44,.91,.30],[-.27,.96,.35],[-.22,.96,.35]],.008,M.chrome,{bend:.02});const wheels=[];mount(K,M,wheels,[{z:ZF,track:1.577,front:true},{z:ZR,track:1.610}],R,.1125,'police');return {root:K.root,wheels,steer,cockpit:{eye:[-.48,1.25,-.18],look:[-.48,1.10,4.8],fov:70},name:'1971 Plymouth Fury Police Sedan',sub:'5.471 m · 3.048 m wheelbase · 5 PCT · FOUR REALMS reference test',length:5.471,height:1.675,centre:.80,road:true};}
