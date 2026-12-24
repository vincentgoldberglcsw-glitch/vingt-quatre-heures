import * as THREE from 'three';
// Shared exact entrance geometry, extracted from the existing approved-reference candidate.
export function createEntranceSign(){
 const entranceSign=new THREE.Group();
 // Contours registered to the approved reference, with image-space axes converted to world metres.
 const P=(x,y,z=0)=>new THREE.Vector3((x-480)/110,(750-y)/110,z);
 const M=(c,r=.73,m=.23,e=0,i=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:i});
 const rim=M(0x63453b,.83,.45),teal=M(0x507a77),cream=M(0xc5b38e),red=M(0xb94a29),base=M(0x8a725f),neon=M(0xffba83,.2,.05,0xff4c20,2.6),cyan=M(0x9eeedb,.25,.1,0x6be7cb,1.6);
 let neonPart='foot';
 const add=(geo,mat)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.userData.neonPart=neonPart;entranceSign.add(m);return m;};
 function contour(cmds){const s=new THREE.Shape();for(const [op,...a] of cmds){let v=[];for(let i=0;i<a.length;i+=2){let p=P(a[i],a[i+1]);v.push(p.x,p.y);}if(op==='M')s.moveTo(...v);else if(op==='L')s.lineTo(...v);else if(op==='Q')s.quadraticCurveTo(...v);else if(op==='C')s.bezierCurveTo(...v);}s.closePath();return s;}
 function slab(cmds,mat,z,depth=.12){const shape=contour(cmds);const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.028,bevelSize:.028,bevelSegments:2,curveSegments:20});g.translate(0,0,z);add(g,[mat,rim]);return shape;}
 function pathTube(pts,mat,z=.29,r=.018){let curve=new THREE.CatmullRomCurve3(pts.map(([x,y])=>P(x,y,z)));add(new THREE.TubeGeometry(curve,Math.max(12,pts.length*8),r,7,false),mat);}
 function plateText(shape,rect,paint,z){const [x,y,w,h]=rect,cv=document.createElement('canvas');cv.width=1024;cv.height=Math.round(1024*h/w);const c=cv.getContext('2d');c.scale(1024/w,1024/w);paint(c,w,h);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const g=new THREE.PlaneGeometry(w/110,h/110);const m=add(g,new THREE.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.08,roughness:.86,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.copy(P(x+w/2,y+h/2,z));}
 // Concrete footing, tapered fluted pedestal.
 slab([['M',308,696],['L',575,696],['L',585,750],['L',302,750]],base,-.28,.65);
 neonPart='pedestal';
 slab([['M',311,438],['L',573,438],['L',518,696],['L',385,696]],cream,-.17,.33);
 for(const [x,y] of [[338,392],[382,421],[430,455],[477,488],[524,520]]){pathTube([[x,450],[y,690]],rim,.19,.014);}
 neonPart='arrow';
 // Sweeping, broad arrow housing behind the marquees.
 slab([['M',736,169],['C',984,176,1086,367,934,542],['L',986,565],['L',812,626],['L',843,468],['L',875,496],['C',985,363,912,268,733,247]],red,-.08,.20);
 pathTube([[756,186],[844,200],[930,253],[974,337],[981,418],[956,484],[924,535],[967,564],[830,609],[850,489],[875,513],[915,455],[938,390],[922,324],[873,274],[787,238]],neon,.155,.022);
 // Tapered teal boomerang with rolled radiused edges.
 neonPart='top';
 const top=slab([['M',149,124],['Q',120,72,190,83],['L',770,145],['Q',833,155,817,204],['Q',808,232,764,247],['L',219,319]],teal,.04,.18);
 neonPart='middle';
 const middle=slab([['M',205,320],['L',843,324],['Q',884,324,882,350],['L',851,438],['Q',843,461,819,461],['L',187,448],['Q',141,443,152,415],['L',179,350],['Q',188,322,205,320]],cream,.05,.22);
 neonPart='bottom';
 const bottom=slab([['M',387,439],['L',630,439],['C',693,441,695,492,648,529],['Q',633,542,610,542],['L',416,542],['Q',360,541,348,502],['Q',336,463,387,439]],teal,.09,.23);
 neonPart='top';
 // Hand-traced tube lettering, not a typeface or flat sign image.
 const script=[[[270,173],[303,144],[350,129],[406,128],[433,150],[426,181],[394,223],[350,263],[292,294],[264,302],[254,296],[279,285],[305,262]],[[354,150],[348,177],[333,210],[315,249],[296,287]],[[437,193],[417,225],[419,248],[443,248],[477,222],[491,190],[480,222],[462,259],[435,307],[440,318],[461,304],[484,269],[516,214]],[[512,233],[548,189],[580,137],[590,106],[582,98],[566,116],[547,152],[525,203],[519,237],[532,249],[559,229]],[[559,229],[583,191],[605,180],[619,186],[617,207],[599,231],[580,236],[572,225],[592,193],[612,190],[605,221],[616,229],[641,205]],[[640,211],[659,180],[670,164],[672,181],[660,209],[675,186],[698,165],[715,171],[708,192],[705,211],[717,212],[743,190]],[[745,118],[747,130],[737,145]],[[757,185],[775,154],[788,139],[793,147],[782,169],[777,184],[783,197],[767,210],[746,207],[751,195],[763,192]]];
 for(const p of script){pathTube(p, M(0x8c3327,.57,.4),.25,.035);pathTube(p,neon,.285,.017);}
 neonPart='middle';
 plateText(middle,[230,333,605,90],(c,w,h)=>{c.font='italic bold 61px Liberation Sans Narrow, Arial Narrow, sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillStyle='#893925';c.fillText('OFF-ROAD EXPERIENCE',w/2,h/2,w-6)},.295);
 neonPart='bottom';
 plateText(bottom,[390,449,245,75],(c,w,h)=>{c.font='italic bold 30px Arial';c.textAlign='center';c.fillStyle='#2d3b32';c.fillText('ENTER AT YOUR',w/2,27,w);c.fillText('OWN RISK!',w/2,61,w)},.34);
 pathTube([[386,453],[414,445],[611,445],[639,451]],cyan,.35,.013);pathTube([[410,529],[434,533],[600,533],[621,528]],cyan,.35,.013);
 neonPart='star';
 // Atomic star, sculpted double-sided steel silhouette.
 const star=[];for(let i=0;i<16;i++){let a=-Math.PI/2+i*Math.PI/8,r=i%2?14:(i%4?45:82);star.push([i?'L':'M',366+Math.cos(a)*r,45+Math.sin(a)*r]);}slab(star,M(0xa66c41,.68,.6),.015,.055);
 slab([['M',352,48],['L',378,48],['L',380,104],['L',351,100]],rim,-.02,.11);
 // Small edge chips and fine sand abrasion, never extreme rust or blanket glowing paint.
 neonPart='middle';
 const wear=M(0x9d8060,.93,.05);
 for(let i=0;i<42;i++){const u=((i*0.6180339)%1),x=218+u*555,y=323+((i%2)*115);const m=add(new THREE.BoxGeometry(.012+(i%4)*.007,.012,.006),wear);m.position.copy(P(x,y,.29));}
 return entranceSign;
}
