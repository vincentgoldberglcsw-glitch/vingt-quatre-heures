// AC Transit GM New Look local-service coach, R01 development only.
// Provisional 40 ft x 102 in coach, 1960s/70s clownface palette. +Z forward, metres.
// Gulf transporter method: formed sheet panels with real cut-outs, separate glazing, roof crown, road wheels.
import * as THREE from 'three';
import {baseMats,makeKit,phys,DETAIL} from './kit.js';
export const LENGTH=12.192,WIDTH=2.59,HEIGHT=3.04,AXF=3.49,AXR=-3.47,R=.51;
export function build(M=baseMats(),opt={}){
 const K=makeKit(M),{root,box,add,cyl,torus,plate,lamp,label}=K;
 const P=phys({color:0xe8e5d8,roughness:.51,metalness:.18}),teal=phys({color:0x247e79,roughness:.51,metalness:.18}),orange=phys({color:0xd47737,roughness:.54,metalness:.18}),al=phys({color:0xaeb4b3,roughness:.43,metalness:.72}),black=M.trim,glass=phys({color:0x677e7c,roughness:.13,metalness:.12,transparent:true,opacity:.38,depthWrite:false}),seat=phys({color:0x34685d,roughness:.85}),floor=phys({color:0x514e46,roughness:.95});
 const end=6.04,back=-6.04,x=1.275,base=.43,sill=1.45,windowTop=2.56;const inside=[0,1.65,0];
 const side=(s,a,b,y0,y1)=>[[s*x,y0,a],[s*x,y0,b],[s*x,y1,b],[s*x,y1,a]];
 const panel=(pts,m,holes=[],r=.035)=>plate(pts,.035,m,{holes,r,hr:.045,inside,bev:.004});
 const quad=(pts,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return add(g,m);};
 const rect=(s,a,b,y0,y1)=>side(s,a,b,y0,y1);
 // Floor and structural rails stay inboard of the wheel envelopes.
 box(2.32,.12,11.45,floor,0,.99,0,.025);box(1.46,.27,9.6,black,0,.61,0,.035);
 // Curved roof: longitudinal station loft, taper at the ends, separate crown.
 const N=DETAIL.low?10:20,stations=[[-6.04,1.07,2.64],[-5.82,1.20,2.80],[-5.40,1.275,2.95],[-4.7,1.275,3.04],[4.7,1.275,3.04],[5.4,1.275,2.95],[5.82,1.20,2.80],[6.04,1.07,2.64]],p=[],idx=[];
 for(let j=0;j<stations.length;j++){const [z,w,h]=stations[j];for(let i=0;i<=N;i++){const a=Math.PI*i/N;p.push(w*Math.cos(a),2.56+(h-2.56)*Math.sin(a),z);if(j&&i){const k=j*(N+1)+i;idx.push(k-N-2,k-1,k,k-N-2,k,k-N-1);}}}
 const roofG=new THREE.BufferGeometry();roofG.setAttribute('position',new THREE.Float32BufferAttribute(p,3));roofG.setIndex(idx);roofG.computeVertexNormals();add(roofG,P);
 const frontDoor=[4.39,5.53],rearDoor=[-2.82,-1.68];
 function arch(z){const pts=[];for(let i=0;i<=16;i++){const a=Math.PI*i/16;pts.push([z+.65*Math.cos(a),R+.65*Math.sin(a)]);}return pts;}
 function lower(s){const outline=[[-5.52,base],[AXR-.65,base],[AXR-.65,R],...arch(AXR).reverse().slice(1),[AXR+.65,base],[AXF-.65,base],[AXF-.65,R],...arch(AXF).reverse().slice(1),[AXF+.65,base],[5.52,base],[5.52,sill],[-5.52,sill]];
 // Actual open wheel notches, separate belt panel and doors.
 const poly=outline.map(([z,y])=>[s*x,y,z]);const holes=s<0?[rect(s,...frontDoor,.48,1.40),rect(s,...rearDoor,.48,1.40)]:[];
 panel(poly,al,holes,.012);
 }
 for(const s of [-1,1]){
 lower(s);
 // window openings in a continuous body belt; separate physical glazing and framed mullions.
 const slots=s<0?[[-5.36,-4.12],[-4.03,-2.95],[-1.55,-.32],[-.23,1.0],[1.09,2.32],[2.41,3.64],[3.73,4.27]]:[[-5.36,-4.12],[-4.03,-2.79],[-2.70,-1.46],[-1.37,-.13],[-.04,1.2],[1.29,2.53],[2.62,3.86],[3.95,5.35]];
 const holes=slots.map(([a,b])=>rect(s,a,b,1.70,2.51));if(s<0)for(const [a,b] of [frontDoor,rearDoor])holes.push(rect(s,a,b,1.47,2.52));
 panel(rect(s,-5.52,5.52,sill,2.56),P,holes,.018);
 for(const [a,b] of slots){const pts=rect(s,a,b,1.70,2.51);K.window(pts,{frame:black,w:.034,r:.065,inside,glass:false,seal:false});const e=quad(pts.map(q=>[q[0]-s*.016,q[1],q[2]]),glass);e.castShadow=false;e.renderOrder=2;
 box(.027,.025,b-a-.08,al,s*(x+.011),2.12,(a+b)/2,.005);}
 // Teal belt and narrow chrome trim, broken at the doors.
 const runs=s<0?[[-5.52,rearDoor[0]],[rearDoor[1],frontDoor[0]],[frontDoor[1],5.52]]:[[-5.52,5.52]];
 for(const [a,b] of runs){box(.023,.23,b-a,teal,s*(x+.006),1.57,(a+b)/2,.009);box(.026,.035,b-a,al,s*(x+.018),1.44,(a+b)/2,.008);}
 // Corrugated stainless lower panels; segments clear wheel openings and door gaps.
 const lowruns=[[-5.52,AXR-.69],[AXR+.69,AXF-.69],[AXF+.69,5.52]];
 for(const [a,b] of lowruns)for(let i=0;i<8;i++){const y=.57+i*.087;let parts=[[a,b]];if(s<0)for(const [d0,d1] of [frontDoor,rearDoor])parts=parts.flatMap(([u,v])=>d1<=u||d0>=v?[[u,v]]:[[u,Math.min(v,d0)],[Math.max(u,d1),v]].filter(([aa,bb])=>bb-aa>.03));for(const [u,v] of parts)box(.022,.022,v-u,al,s*(x+.018),y,(u+v)/2,.005);}
 for(const az of [AXF,AXR]){const pts=[];for(let j=0;j<=14;j++){const a=Math.PI*j/14;pts.push([s*(x+.027),R+.65*Math.sin(a),az+.65*Math.cos(a)]);}K.tube(pts,.024,al,{bend:.03,cap:false});}
 label(2.55,.26,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f3efdf';g.font='bold '+Math.floor(h*.70)+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('AC TRANSIT',w/2,h/2);},s*(x+.025),1.57,.35,{ry:s*Math.PI/2,px:512});
 }
 // Two curbside double-leaf passenger doors, real glass and lower panels.
 for(const [a,b] of [frontDoor,rearDoor])for(let j=0;j<2;j++){const u=a+(b-a)*j/2+.025,v=a+(b-a)*(j+1)/2-.025;panel(rect(-1,u,v,.48,2.52),black,[rect(-1,u+.055,v-.055,1.18,2.38)],.024);quad(rect(-1,u+.055,v-.055,1.18,2.38).map(q=>[q[0]+.012,q[1],q[2]]),glass);box(.025,.56,v-u-.04,al,-x-.012,.80,(u+v)/2,.012);box(.028,.13,v-u-.07,teal,-x-.015,1.57,(u+v)/2,.009);}
 // Front and rear sculpted corner skin. Multi-pane fishbowl glazing wraps into side corners.
 const face=(a,b,y0,y1,z)=>[[a,y0,z],[b,y0,z],[b,y1,z],[a,y1,z]];
 const xs=[-1.275,-1.08,-.57,0,.57,1.08,1.275],zs=[5.52,5.92,6.04,6.10,6.04,5.92,5.52];
 for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],za=zs[i],zb=zs[i+1];const faceSeg=(lo,hi,off=0)=>[[a,lo,za+off],[b,lo,zb+off],[b,hi,zb+off-.04],[a,hi,za+off-.04]];
 quad(faceSeg(.43,1.48),orange);quad(faceSeg(1.48,1.72),P);quad(faceSeg(2.49,2.65),P);
 const pts=faceSeg(1.72,2.49,-.015);quad(pts,glass).castShadow=false;
 K.tube([pts[0],pts[3]],.022,black,{cap:false});K.tube([pts[0],pts[1]],.019,black,{cap:false});K.tube([pts[3],pts[2]],.019,black,{cap:false});
 // roof/face transition shoulder.
 quad([[a,2.65,za-.04],[b,2.65,zb-.04],[b,2.80,zb-.21],[a,2.80,za-.21]],P);
 }
 for(const s of [-1,1]){
 lamp(.12,s*.91,1.15,5.99,{rings:1});lamp(.10,s*.65,1.15,6.09,{rings:1});
 box(.18,.10,.035,M.amber,s*.99,1.40,5.94,.024);
 K.tube([[s*.96,1.95,5.99],[s*1.40,2.04,5.93],[s*1.42,2.18,5.84]],.025,black,{bend:.07});box(.12,.27,.19,black,s*1.43,2.19,5.82,.034);
 }
 box(2.28,.19,.21,al,0,.49,5.91,.06);
 label(1.26,.23,(g,w,h)=>{g.fillStyle='#202521';g.fillRect(0,0,w,h);g.fillStyle='#e7deba';g.font='bold '+Math.floor(h*.60)+'px Arial';g.textBaseline='middle';g.textAlign='center';g.fillText('ALAMEDA',w/2,h/2);},0,2.66,6.07,{px:512});
 // Rear rounded profile and engine grille.
 for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],za=-zs[i],zb=-zs[i+1];const rseg=(lo,hi)=>[[a,lo,za],[b,lo,zb],[b,hi,zb+.04],[a,hi,za+.04]];
 quad(rseg(.43,1.61),al);quad(rseg(1.61,1.77),teal);quad(rseg(1.77,2.48),i===0||i===5?P:glass);quad(rseg(2.48,2.65),P);quad([[a,2.65,za],[b,2.65,zb],[b,2.80,zb+.22],[a,2.80,za+.22]],P);}
 box(1.75,.61,.05,black,0,.96,-6.09,.035);for(let i=0;i<9;i++)box(1.66,.019,.033,al,0,.70+i*.062,-6.125,.004);
 box(2.28,.17,.2,al,0,.49,-5.91,.06);for(const s of [-1,1]){box(.15,.14,.035,M.red,s*.93,1.40,-5.97,.025);box(.15,.10,.035,M.amber,s*.93,1.59,-5.97,.025);}
 // Visible cabin: forward-facing seats, central aisle, pole, driver's wheel/dashboard.
 for(let j=0;j<9;j++)for(const s of [-1,1]){const z=3.7-j*.95;if(s<0&&z<-1.5&&z>-3)continue;box(.75,.12,.53,seat,s*.73,1.39,z,.05);box(.75,.54,.10,seat,s*.73,1.66,z-.24,.045);box(.06,.32,.06,al,s*.73,1.15,z,.01);}
 box(.60,.10,.55,seat,.66,1.50,4.86,.05);box(.60,.52,.10,seat,.66,1.76,4.62,.04);box(1.12,.24,.52,black,.56,1.64,5.44,.07);
 const wheel=torus(.19,.022,black,.66,1.92,5.18,'y');wheel.rotation.x=-.40;
 for(const z of [4.2,.5,-3.4])cyl(.018,.018,1.51,al,-.24,1.76,z);
 // Full-size heavy duty wheels, dual rear tyres, concentric steel hubs.
 const wheels=[];for(const z of [AXF,AXR])for(const s of [-1,1]){
 const group=new THREE.Group();group.position.set(s*.99,R,z);root.add(group);wheels.push(group);
 const tyre=(xx)=>{cyl(R,R,.255,M.rubber,xx,0,0,'x',DETAIL.low?24:48,group);torus(.443,.065,M.rubber,xx+s*.11,0,0,'x',group,DETAIL.low?24:48);};
 tyre(0);if(z===AXR)tyre(-s*.27);
 cyl(.285,.285,.275,al,0,0,0,'x',36,group);cyl(.19,.19,.045,teal,s*.158,0,0,'x',32,group);cyl(.09,.09,.054,al,s*.19,0,0,'x',24,group);
 for(let j=0;j<8;j++){const a=j*Math.PI/4;cyl(.021,.021,.025,black,s*.187,Math.cos(a)*.219,Math.sin(a)*.219,'x',10,group);}
 }
 root.name='AC Transit GM New Look R01';return {root,wheels,length:LENGTH,width:WIDTH,height:HEIGHT,centre:1.52,name:'AC Transit · GM New Look',sub:'R01 · 40-foot local coach · provisional livery',cockpit:{eye:[.64,2.12,4.88],look:[.64,2.0,14],fov:68}};
}
