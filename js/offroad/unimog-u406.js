// Unimog U406-style first geometry pass. Provisional dimensions, not photo-certified.
// Manx method: axle-registered wheel openings and common longitudinal body stations.
import * as T from 'three';
import {makeKit,phys,tyreParts,DETAIL,curve} from './kit.js';
export function build(M,{paint='olive'}={}){
 const K=makeKit(M),root=K.root,full=!DETAIL.low;
 const color={olive:0x62694b,orange:0xc15d24,green:0x365b3a}[paint]||0x62694b;
 const body=phys({color,roughness:.66,metalness:.12}),dark=phys({color:0x242726,roughness:.83}),steel=phys({color:0x62645d,metalness:.4,roughness:.72}),glass=phys({color:0x7797a5,transparent:true,opacity:.48,depthWrite:false,roughness:.12}),seat=phys({color:0x272924,roughness:.9}),lamp=phys({color:0xe9e3c9,roughness:.25});
 const wb=2.38,zf=wb/2,zr=-wb/2,R=.49,track=1.63,half=track/2;
 const box=(w,h,d,m,x,y,z,r=.025,p)=>K.box(w,h,d,m,x,y,z,r,p);
 const tube=(pts,r,m=dark)=>K.tube(pts,r,m,{bend:.04});
 // Shared section rings close the bonnet and give the nose rounded, pressed-steel shoulders.
 function skin(stations,material){const N=full?32:16,S=full?64:28,keys=stations.map(q=>q[0]),a=keys[0],b=keys.at(-1);
 const zs=[...new Set([...keys,...Array.from({length:S+1},(_,i)=>a+(b-a)*i/S)].map(x=>+x.toFixed(7)))].sort((a,b)=>a-b);
 const w=curve(stations.map(q=>[q[0],q[1]])),lo=curve(stations.map(q=>[q[0],q[2]])),hi=curve(stations.map(q=>[q[0],q[3]])),v=[],idx=[];
 for(const z of zs)for(let i=0;i<N;i++){const t=i/N*Math.PI*2,cs=Math.cos(t),sn=Math.sin(t);v.push(w(z)*Math.sign(cs)*Math.pow(Math.abs(cs),.36),(lo(z)+hi(z))/2+(hi(z)-lo(z))/2*Math.sign(sn)*Math.pow(Math.abs(sn),.36),z);}
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<N;i++){let k=j*N+i,k1=j*N+(i+1)%N,n=k+N,n1=k1+N;idx.push(k,k1,n,k1,n1,n);}
 // Separate planar end-cap vertices keep cap normals from contaminating the curved skin.
 for(const j of [0,zs.length-1]){const rim=v.length/3,z=zs[j];for(let i=0;i<N;i++){const k=3*(j*N+i);v.push(v[k],v[k+1],v[k+2]);}const c=v.length/3;v.push(0,(lo(z)+hi(z))/2,z);for(let i=0;i<N;i++){const k=rim+i,k1=rim+(i+1)%N;idx.push(...(j===0?[c,k1,k]:[c,k,k1]));}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return K.add(g,material);}
 // Chassis, differential housings, portal hubs, leaf-like driveline details.
 for(const s of [-1,1]){box(.12,.20,3.74,dark,s*.43,.67,-.09,.016);box(.12,.16,.52,dark,s*.42,.65,1.80);}
 for(const z of [zf,zr]){K.cyl(.075,.075,1.48,steel,0,R+.10,z,'x',20);K.add(new T.SphereGeometry(.155,16,12),dark,0,R+.10,z);for(const s of [-1,1]){box(.14,.23,.17,steel,s*.71,R+.045,z,.03);tube([[s*.40,.78,z-.25],[s*.64,.61,z],[s*.40,.78,z+.25]],.035,steel);}}
 tube([[0,.65,zr],[0,.72,-.22],[0,.66,zf]],.06,steel);
 // Rounded bonnet: compact diesel nose with continuous crown and narrower center.
 skin([[.52,.47,1.05,1.63],[.72,.49,1.06,1.62],[1.10,.46,1.04,1.59],[1.55,.43,1.02,1.55],[1.79,.40,1.00,1.48]],body);
 box(.75,.42,.065,dark,0,1.24,1.79,.04);for(let i=0;i<7;i++)box(.66,.022,.024,steel,0,1.08+i*.049,1.835,.004);
 box(1.75,.17,.20,dark,0,.80,1.91,.035);for(const s of [-1,1]){K.cyl(.123,.123,.09,dark,s*.66,1.20,1.65,'z',32);K.cyl(.102,.102,.025,lamp,s*.66,1.20,1.708,'z',32);box(.11,.075,.055,phys({color:0xc87920,roughness:.45}),s*.79,1.34,1.68,.013);}
 // Front and rear fenders: continuous axle-registered arc, inner/outer skins share endpoints.
 for(const z of [zf,zr])for(const s of [-1,1]){const n=full?56:28,m=full?12:8,v=[],idx=[],p=(a,u,inner)=>{let r=R+.065+.025*Math.sin(Math.PI*u)+(inner?0:.033);return [s*(.54+.48*u),R+r*Math.sin(a),z+r*Math.cos(a)];};
 for(const inner of [false,true])for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)v.push(...p(-.05+(Math.PI+.1)*i/n,j/m,inner));const st=m+1,L=(n+1)*st;
 const q=(a,b,c,d,flip=false)=>{if((s<0)!==flip)idx.push(a,c,b,a,d,c);else idx.push(a,b,c,a,c,d);};
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){let a=i*st+j;q(a,a+1,a+st+1,a+st);q(a+L,a+1+L,a+st+1+L,a+st+L,true);}
 for(let i=0;i<n;i++)for(const j of [0,m]){let a=i*st+j;q(a,a+st,a+st+L,a+L,j===m);}
 for(let j=0;j<m;j++)for(const i of [0,n]){let a=i*st+j;q(a,a+1,a+1+L,a+L,i===0);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();K.add(g,z===zf?body:dark);}
 // Single cab: independent pillars and framed windows, real interior rather than black-painted glass blocks.
 box(1.47,.18,1.39,body,0,1.12,-.02,.05);
 box(1.40,.56,.12,body,0,1.43,-.70,.04);
 box(1.40,.44,.12,body,0,1.38,.63,.05);
 for(const s of [-1,1]){box(.105,.60,1.25,body,s*.70,1.46,-.02,.055);
 box(.075,.08,.86,dark,s*.765,.92,-.05,.012);box(.28,.12,.78,steel,s*.82,.84,-.05,.025);
 tube([[s*.69,1.68,.62],[s*.63,2.26,.43],[s*.62,2.31,-.56],[s*.70,1.68,-.65]],.047,body);
 tube([[s*.66,1.73,-.46],[s*.64,2.26,-.46]],.028,body);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([s*.69,1.72,.58,s*.64,2.24,.43,s*.64,2.24,-.44,s*.69,1.72,.58,s*.64,2.24,-.44,s*.69,1.72,-.44],3));// Right-side glazing needs reversed winding for outward-facing normals.
 if(s>0)g.setIndex([0,2,1,3,5,4]);
 g.computeVertexNormals();K.add(g,glass);
 box(.045,.065,.16,dark,s*.76,1.59,-.42,.01);tube([[s*.69,1.99,.51],[s*.95,1.99,.51]],.018,steel);box(.13,.22,.055,dark,s*.96,1.99,.51,.022);}
 function quad(a,b,c,d,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();K.add(g,m);}
 quad([.64,2.25,.43],[-.64,2.25,.43],[-.69,1.70,.62],[.69,1.70,.62],glass);
 quad([-.62,2.24,-.56],[.62,2.24,-.56],[.69,1.71,-.65],[-.69,1.71,-.65],glass);
 tube([[0,1.70,.62],[0,2.25,.43]],.019,body);
 skin([[-.68,.59,2.23,2.31],[-.57,.68,2.25,2.39],[.22,.69,2.25,2.39],[.47,.61,2.23,2.31]],body);
 box(1.19,.14,.22,dark,0,1.70,.45,.035);for(const s of [-1,1]){box(.48,.16,.49,seat,s*.33,1.28,-.13,.055);box(.48,.52,.12,seat,s*.33,1.55,-.33,.04);}
 K.torus(.17,.024,dark,-.33,1.72,.37,'z');K.cyl(.05,.05,.08,dark,-.33,1.72,.37,'z',20);
 // Short dropside bed with actual plank seams and separate headboard.
 box(1.78,.13,1.99,steel,0,1.06,-1.49,.026);for(let i=0;i<7;i++)box(.238,.035,1.91,phys({color:i%2?0x777365:0x686458,roughness:.95}),-.75+i*.25,1.143,-1.49,.007);
 for(const s of [-1,1]){box(.075,.46,1.98,body,s*.88,1.37,-1.49,.024);for(const z of [-2.32,-1.52,-.65])box(.045,.45,.08,steel,s*.935,1.37,z,.01);box(.085,.065,1.99,body,s*.88,1.61,-1.49,.018);}
 box(1.78,.49,.07,body,0,1.38,-2.48,.026);box(1.74,.60,.07,body,0,1.44,-.52,.025);
 box(1.65,.15,.18,dark,0,.76,-2.43,.026);for(const s of [-1,1])box(.18,.10,.05,phys({color:0x9b1610,roughness:.4}),s*.76,.88,-2.54,.018);
 const tire=tyreParts([[-.11,.24],[-.15,.27],[-.17,.39],[-.135,.45],[-.08,.472],[0,.475],[.08,.472],[.135,.45],[.17,.39],[.15,.27],[.11,.24]]),blocks=[];
 for(let i=0;i<40;i++)for(const side of [0,1]){let a=i*Math.PI*2/40+side*.066;blocks.push(tire.block([[a,.18+side*.37],[a+.09,.20+side*.37],[a+.13,.43+side*.37],[a+.04,.41+side*.37]],.015,{nu:2,nv:2}));}
 const tread=tire.merge(blocks);
 // Register the actual rubber envelope to the declared axle radius in both LODs.
 // Keep bead/rim seating fixed; distribute the correction across the sidewall.
 const rubberGeos=[tire.carcass,tread];let outer=0;
 for(const g of rubberGeos){const p=g.getAttribute('position');for(let i=0;i<p.count;i++)outer=Math.max(outer,Math.hypot(p.getY(i),p.getZ(i)));}
 if(!Number.isFinite(outer)||outer<=.27)throw new Error('Invalid U406 tire envelope');
 for(const g of rubberGeos){const p=g.getAttribute('position');for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i),r=Math.hypot(y,z);if(r>.27){const k=(.27+(r-.27)*(R-.27)/(outer-.27))/r;p.setXYZ(i,p.getX(i),y*k,z*k);}}p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();}
 const template=new T.Group();K.add(tire.carcass,M.rubber,0,0,0,template);K.add(tread,M.rubber,0,0,0,template);K.cyl(.242,.242,.24,steel,0,0,0,'x',32,template);
 for(const s of [-1,1]){K.torus(.226,.014,steel,s*.125,0,0,'x',template,32);K.cyl(.16,.16,.035,body,s*.14,0,0,'x',24,template);K.cyl(.08,.08,.045,steel,s*.168,0,0,'x',20,template);for(let i=0;i<6;i++){let a=i*Math.PI/3;K.cyl(.017,.017,.018,steel,s*.165,.12*Math.cos(a),.12*Math.sin(a),'x',8,template);}}
 const wheels=[];for(const z of [zf,zr])for(const s of [-1,1]){const node=template.clone();node.position.set(s*half,R,z);root.add(node);wheels.push({node,of:template,front:z===zf,r:R});}
 return {root,wheels,name:'UNIMOG U406',sub:'First sectional build · provisional',length:4.54,height:2.39,centre:1.15,cockpit:{eye:[-.33,2.01,-.07],fov:76}};
}
