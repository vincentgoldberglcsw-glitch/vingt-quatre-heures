import {createMutant,poseMutant} from './mutants.js';
import {createMarine,poseMarine} from './marine.js';
import {createTropical,poseTropical} from './tropical.js';
import {createWinged,poseWinged} from './avian.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clamp} from './behavior.js';
const vec=(...p)=>new THREE.Vector3(...p), mix=(a,b,t)=>a+(b-a)*t;
const paletteCache=new Map(), mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.83});
const col=s=>new THREE.Color('#'+s);
const noise=(x,y,z)=>{const a=Math.sin(x*157.1+y*83.3+z*211.7)*41871.9;return a-Math.floor(a);};
function build(p){
 const b=p.body,L=b.length,H=b.height,W=b.width,style=b.style,coat=col(b.coat),light=col(b.light),accent=col(b.accent),dark=new THREE.Color(0x15120f),ivory=new THREE.Color(0xe6d8b8),pink=new THREE.Color(0xc18e85);
 const legsH=H*b.legFraction,cy=(H+legsH)*.5,rad=(H-legsH)*.5,front=L*.26,back=-L*.29,neckZ=L*.37,headZ=L*.48,headY=b.megafauna?H*(style==='elk'?1.08:style==='grizzly'?.72:style==='wildebeest'?.89:.91):cy+rad*.24;
 const mega=!!b.megafauna, bov=mega&&style!=='grizzly'&&style!=='elk', horns=[],bones=[],defs=[],parts=[];
 function bone(name,parent,pos){const i=bones.length;defs.push({name,parent,pos:vec(...pos)});bones.push(i);return i;}
 const root=bone('root',-1,[0,0,0]),pelvis=bone('pelvis',root,[0,cy,back]),sp1=bone('spine_01',pelvis,[0,cy,-L*.08]),sp2=bone('spine_02',sp1,[0,cy,L*.09]),chest=bone('chest',sp2,[0,cy,front]),neck=bone('neck',chest,[0,headY,neckZ]),head=bone('head',neck,[0,headY,headZ]);
 const hump=mega&&style!=='elk'?bone('shoulder_hump',chest,[0,H*.95,front]):null;
 function tint(x,y,z,region='body'){
  const n=noise(x*40,y*40,z*40),t=coat.clone(),a=Math.abs(x)/(W*.5);let f=0;const fur=['raccoon','possum','skunk','rat','capybara','anteater','grizzly','elk','highland','boar','warthog','wildebeest'].includes(style);const grain=.5+.5*Math.sin(z/L*122+y/H*81+Math.sin(x/W*57)*1.6);
  if(region==='body'){
   f=y<cy-rad*.36?.47:.03;
   if(style==='skunk'&&y>cy+rad*.1&&a>.14&&a<.61)f=.98;
   if(style==='possum')f+=.14;
   if(style==='holstein'&&Math.sin(z*7+Math.sin(x*6)*2)+Math.cos(y*8+x*7)>.15)return accent.clone().multiplyScalar(.87+n*.16);
   if(style==='longhorn'&&Math.sin(z*13+Math.sin(y*15)*2)+Math.cos(x*15+y*10)>.20)return light.clone().multiplyScalar(.85+n*.23);
   if(style==='elk'&&z>L*.20)return accent.clone().multiplyScalar(.83+n*.24);
   if(style==='gaur'&&y<legsH*.52)return light.clone();
   if(style==='pig'&&Math.sin(x*51+Math.sin(z*19)*2)+Math.cos(z*39+y*31)>.84)return accent.clone().multiplyScalar(.86+n*.22);
   if(style==='anteater'){const stripe=z>L*.07-(y-cy)*1.3&&z<L*.28-(y-cy)*1.3;if(stripe)return dark.clone().multiplyScalar(.8+n*.3);if(z>L*.01-(y-cy)*1.3&&z<L*.34-(y-cy)*1.3)f=.95;}
   if(style==='armadillo'){if(Math.abs(z)<L*.26&&Math.abs(Math.sin((z+L*.26)/(L*.52)*Math.PI*9))<.23)return accent.clone();f=.25;}
  }else if(region==='head'){
   if(style==='possum'||style==='anteater')f=.72;
   if(style==='elk'||style==='wildebeest')return accent.clone().multiplyScalar(.85+n*.22);
   if(style==='holstein'&&Math.sin(z*12+y*7)+Math.cos(x*9)>.4)return accent.clone();
   if(style==='raccoon'){if(y>headY&&y<headY+rad*.34&&Math.abs(x)>W*.10)return dark.clone();f=.62;}
   if(style==='skunk'&&Math.abs(x)<W*.07)f=.95;
   if(style==='capybara'||style==='tapir')f=.20;
  }else if(region==='tail'){
   if(style==='raccoon')return (Math.sin((z+L*.45)*Math.PI*11/Math.max(.12,b.tailLength))>0?accent:light).clone().multiplyScalar(.8+n*.2);
   if(style==='skunk'&&y>cy*.8)f=.85;
   if(style==='rat'||style==='possum')return accent.clone().multiplyScalar(.88+n*.18);
  }else if(region==='foot')return accent.clone().multiplyScalar(.85+n*.2);
  return t.lerp(light,clamp(f,0,1)).multiplyScalar(fur&&region==='body'?.82+n*.18+grain*.18:.85+n*.26);
 }
 // Every component is in rest-pose coordinates; the skin indices map to the single named skeleton.
 function finish(g,weight,paint){const a=g.attributes.position,colors=[],idx=[],ws=[];for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),c=typeof paint==='function'?paint(x,y,z):paint;colors.push(c.r,c.g,c.b);const q=typeof weight==='function'?weight(x,y,z):[[weight,1]];for(let j=0;j<4;j++){idx.push(q[j]?.[0]??0);ws.push(q[j]?.[1]??0);}}g.deleteAttribute('uv');g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(idx,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(ws,4));parts.push(g);}
 // Smooth tapered loft along arbitrary axis; elliptical cross-sections and explicit end caps.
 function loft(rings,weight,paint,n=24){const pos=[],ix=[],P=rings.map(r=>vec(...r.slice(0,3))),X=vec(1,0,0),Y=vec(0,1,0);for(let i=0;i<rings.length;i++){const d=P[Math.min(i+1,P.length-1)].clone().sub(P[Math.max(i-1,0)]).normalize(),s=(Math.abs(d.dot(X))>.94?Y:X).clone();s.addScaledVector(d,-s.dot(d)).normalize();const u=d.clone().cross(s);for(let j=0;j<n;j++){const a=j/n*Math.PI*2,v=P[i].clone().addScaledVector(s,Math.cos(a)*rings[i][3]).addScaledVector(u,Math.sin(a)*rings[i][4]);pos.push(v.x,v.y,v.z);if(i){const a0=(i-1)*n+j,b0=(i-1)*n+(j+1)%n,c=i*n+j,e=i*n+(j+1)%n;ix.push(a0,b0,c,b0,e,c);}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();finish(g,weight,paint);}
 function ell(x,y,z,rx,ry,rz,weight,paint,tilt=0){const g=new THREE.SphereGeometry(1,18,12);g.scale(rx,ry,rz);if(tilt)g.rotateX(tilt);g.translate(x,y,z);finish(g,weight,paint);}
 function tube(A,B,r0,r1,weight,paint,n=12){const out=[];for(const [k,m] of [[0,.02],[.04,.9],[.25,1.05],[.52,1],[.85,.95],[.98,.8],[1,.02]]){const r=m*mix(r0,r1,k);out.push([mix(A[0],B[0],k),mix(A[1],B[1],k),mix(A[2],B[2],k),r,r]);}loft(out,weight,paint,n);}
 function weightBody(x,y,z){const seq=[pelvis,sp1,sp2,chest,neck];for(let i=1;i<seq.length;i++){const a=defs[seq[i-1]].pos.z,c=defs[seq[i]].pos.z;if(z<=c){const t=clamp((z-a)/(c-a),0,1);return [[seq[i-1],1-t],[seq[i],t]];}}return [[neck,1]];}
 const shoulder=['wildebeest','gaur','grizzly'].includes(style)?1.32:style==='boar'||style==='warthog'||style==='anteater'?1.12:1;const barrel=style==='capybara'||style==='pig'||style==='tapir'?1.09:1;
 // Species-specific outline stations derived from the existing mammal aspect sheet:
 // [width, body depth, vertical centre shift as a fraction of total height].
 // Preserve rest-bone locations, body dimensions, contact and animation contracts.
 const profiles={
  raccoon:[[.75,.83,-.02],[.92,1.08,.02],[1.02,1.10,.035],[1.02,1.04,.01],[.95,.96,-.015],[.91,.92,-.02],[.90,.95,-.005],[.90,.96,0]],
  possum:[[.72,.76,-.02],[1.0,1.04,.015],[1.04,1.16,.045],[.99,1.07,.02],[.88,.91,-.03],[.83,.80,-.05],[.78,.80,-.045],[.70,.83,-.045]],
  skunk:[[.78,.82,0],[.96,.91,0],[1.0,.94,-.01],[1.0,.88,-.025],[.94,.83,-.035],[.89,.84,-.035],[.82,.83,-.04],[.75,.84,-.04]],
  rat:[[.70,.72,-.03],[.98,1.02,.02],[1.06,1.15,.04],[.96,1.03,.02],[.83,.88,-.025],[.78,.77,-.04],[.70,.71,-.045],[.65,.70,-.045]],
  boar:[[.76,.80,-.025],[.90,.92,0],[.94,.95,0],[.97,.98,0],[1.01,1.05,.02],[1.04,1.10,.035],[1.04,1.05,.025],[.93,.96,.01]],
  warthog:[[.72,.78,-.02],[.86,.91,-.005],[.91,.94,0],[.92,.93,-.005],[.96,.96,.015],[1.02,1.04,.035],[1.02,1.04,.025],[.92,.98,.02]],
  pig:[[.92,.92,0],[1.04,1.03,0],[1.07,1.07,0],[1.07,1.08,0],[1.03,1.03,0],[.98,.95,0],[.91,.88,0],[.85,.84,0]]
 };
 const rings=[[-.53,.01,.01,0],[-.48,.46,.55,-.02],[-.38,.82,.9,-.01],[-.23,.97,1,0],[-.06,barrel,1,0],[.12,.99,1.04,.01],[.25,.93,shoulder,.04],[.35,.67,.76,.04],[.43,.34,.44,.03],[.47,.01,.01,.03]].map(([z,rx,ry,y],i)=>{const k=profiles[style]?.[i-1]??[1,1,0];return [0,cy+(y+k[2])*H,z*L,W*.5*rx*k[0],rad*ry*k[1]];});
 // Interpolate more rings for visible markings and a smoother outline.
 const dense=[];for(let i=0;i<rings.length-1;i++)for(let j=0;j<4;j++)dense.push(rings[i].map((x,k)=>mix(x,rings[i+1][k],j/4)));dense.push(rings.at(-1));loft(dense,weightBody,(...v)=>tint(...v),32);
 if(mega){loft([[0,cy,front-L*.05,W*.34,rad*.73],[0,cy+rad*.28,front+L*.07,W*.31,rad*.76],[0,mix(cy,headY,.65),neckZ,W*.25,rad*.58],[0,headY,headZ-L*.025,W*.20,rad*.46]],weightBody,(...v)=>tint(...v),28);if(hump!==null&&['gaur','wildebeest','grizzly','buffalo','zebu'].includes(style))ell(0,cy+rad*.54,front-L*.10,W*.41,rad*.66,L*.24,hump,(...v)=>tint(...v));}
 const snout=L*b.headReach,wide=['pig','boar','warthog','babirusa','capybara'].includes(style)||bov,long=['anteater','armadillo','possum'].includes(style),hw=W*(wide?.35:style==='tapir'?.34:.27),hh=rad*(wide?.68:.59),noseY=headY-(long?hh*.46:style==='tapir'?hh*.6:hh*.2),endZ=headZ+snout*.65;
 const small=['raccoon','possum','skunk','rat'].includes(style);
 if(small){
  const neckR=style==='raccoon'?1.0:style==='skunk'?.90:.78;
  loft([[0,cy,L*.19,W*.35,rad*.68],[0,cy+rad*.10,L*.28,W*.32,rad*.64],[0,mix(cy,headY,.7),L*.38,hw*neckR,hh*.95],[0,headY,headZ,hw*.80,hh*.83]],weightBody,(...v)=>tint(...v),24);
 }
 const snoutShape={raccoon:[.69,.69,.32,.24],possum:[.48,.59,.17,.15],rat:[.56,.64,.22,.21],skunk:[.66,.64,.31,.24],warthog:[.94,.77,.72,.48],boar:[.82,.74,.55,.36],pig:[.95,.76,.74,.46]}[style]??[wide?.88:.62,.70,wide?.62:.24,wide?.4:.18];
 const headRings=[[0,headY,headZ-L*.12,.02,.02],[0,headY,headZ-L*.07,hw*.75,hh*.8],[0,headY,headZ,hw,hh],[0,mix(headY,noseY,.25),headZ+snout*.16,hw*snoutShape[0],hh*snoutShape[1]],[0,mix(headY,noseY,.7),headZ+snout*.43,hw*mix(snoutShape[0],snoutShape[2],.65),hh*mix(snoutShape[1],snoutShape[3],.65)],[0,noseY,endZ-snout*.08,hw*snoutShape[2],hh*snoutShape[3]],[0,noseY,endZ,.002,.002]];
 if(profiles[style])loft(headRings,head,(...v)=>tint(...v,'head'),32);
 else loft([[0,headY,headZ-L*.12,.02,.02],[0,headY,headZ-L*.07,hw*.75,hh*.8],[0,headY,headZ,hw,hh],[0,mix(headY,noseY,.3),headZ+snout*.24,hw*(wide?.88:.62),hh*.70],[0,noseY,endZ-snout*.08,hw*(wide?.62:.24),hh*(wide?.4:.18)],[0,noseY,endZ,.002,.002]],head,(...v)=>tint(...v,'head'),28);
 ell(0,noseY,endZ,hw*(wide?.58:.27),hh*(wide?.37:.19),snout*.08,head,style==='pig'||style==='possum'?pink:dark);
 for(const side of [-1,1]){
  const ez=headZ+snout*.06,ey=headY+hh*.25,ex=side*hw*.88,er=Math.max(.004,hw*.13);ell(ex,ey,ez,er*.7,er,er,head,dark);ell(ex+side*er*.55,ey,ez+er*.11,er*.29,er*.65,er*.61,head,accent.clone().lerp(dark,.48));ell(ex+side*er*.77,ey,ez+er*.13,er*.17,er*.36,er*.34,head,dark);ell(ex+side*er*.79,ey+er*.24,ez+er*.22,er*.10,er*.13,er*.12,head,ivory);
  const earSize=hh*(style==='elk'?1.0:style==='grizzly'?.45:style==='armadillo'?.85:style==='rat'||style==='possum'? .72:style==='capybara'||style==='anteater'?.38:.62);ell(side*hw*.7,headY+hh*.73,headZ-L*.055,hw*.35,earSize,hw*.18,head,coat,-.25);ell(side*hw*.7,headY+hh*.75,headZ-L*.038,hw*.22,earSize*.68,hw*.12,head,style==='rat'||style==='possum'?pink:accent,-.25);
  if(wide){ell(side*hw*.27,noseY+hh*.03,endZ+snout*.065,hw*.105,hh*.12,snout*.018,head,dark);}
  if(['boar','warthog','babirusa'].includes(style)){
   const t=style==='warthog'?1:style==='babirusa'?.95:.45;const x=side*hw*.66,z=headZ+snout*.4;loft([[x,noseY-hh*.32,z,.02*H,.02*H],[x*1.28,noseY-hh*.04,z+snout*.08,.032*H,.032*H],[x*1.42,noseY+hh*t,z+snout*.06,.018*H,.018*H],[x*1.18,noseY+hh*t*1.25,z-snout*.14,.001,.001]],head,ivory,12);
   if(style==='babirusa')loft([[x*.8,noseY+hh*.1,z+snout*.13,.024*H,.024*H],[x*.8,noseY+hh*.72,z+snout*.18,.022*H,.022*H],[x*.8,noseY+hh*1.28,z,.013*H,.013*H],[x*.7,noseY+hh*1.45,z-snout*.23,.001,.001]],head,ivory,12);
   if(style==='warthog')ell(side*hw*.95,headY-hh*.19,headZ+snout*.13,hw*.23,hh*.21,hw*.3,head,light);
  }
 }
 const limbDefs=[];
 // Legs (pass 2, 2026-12-20): one continuous lofted limb per leg with muscle at the top (shoulder or thigh), real joints
 // (elbow and knee in front; stifle and backward hock behind), a slim cannon, a fetlock and a hoof for the hooved animals,
 // or a short thick leg ending in a toed paw with claws for the others. Same three bones per leg, so the gait is unchanged.
 const hooved=bov||['elk','wildebeest','gaur','pig','boar','warthog','babirusa','tapir','goat','zebu','longhorn','highland','holstein','beef','buffalo','ankole'].includes(style),
   clawed=['grizzly','anteater','armadillo','raccoon','possum','skunk'].includes(style),horn=dark.clone().lerp(accent,.35);
 const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 for(const [f,z,attach] of [['front',front,chest],['hind',back,pelvis]])for(const side of [-1,1]){
  const fr=f==='front',name=f+'_'+(side<0?'L':'R'),x=side*W*.32,r=W*(style==='grizzly'?.22:mega?(style==='elk'||style==='wildebeest'?.105:.14):wide?.19:.15);
  // joint heights and fore-aft offsets, as fractions of leg height and body length
  const J=hooved?(fr?[[.70,-.035],[.36,.012],[.10,.02]]:[[.60,.07],[.31,-.055],[.10,-.01]]):(fr?[[.52,-.04],[.17,.015],[.06,.04]]:[[.52,.075],[.18,-.03],[.06,.035]]);
  const hip=[x,cy-rad*.13,z],knee=[x,legsH*J[0][0],z+J[0][1]*L],ankle=[x,legsH*J[1][0],z+J[1][1]*L],fet=[x,legsH*J[2][0],z+J[2][1]*L];
  const upper=bone(name+'_upper',attach,hip),lower=bone(name+'_lower',upper,knee),paw=bone(name+'_paw',lower,ankle);limbDefs.push({upper,lower,paw,phase:fr===(side<0)?0:Math.PI});
  const wt=(px,y,pz)=>{const a=smooth((y-(knee[1]-r*.35))/(r*.7)),c=smooth((y-(ankle[1]-r*.3))/(r*.6));return a>0?[[upper,a],[lower,1-a]]:[[lower,c],[paw,1-c]];};
  const ao=(px,y,pz)=>{const c=tint(px,y,pz);return c.multiplyScalar(.78+.22*clamp((cy-rad*.55-y)/(cy*.5),0,1)+(y<legsH*.4?.04:0));};
  const P=(pt,dz,rx,rz)=>[pt[0],pt[1],pt[2]+dz*L,rx,rz];
  // muscle mass rising into the body, then the joints; rx is across, rz fore-aft (the leg is deeper than it is wide)
  const top=[x*.92,cy+rad*.12,z+(fr?.01:-.035)*L];
  const rings=hooved?[P(top,0,r*1.05,r*1.7),P([x,cy-rad*.4,z],fr?.0:-.03,r*1.1,r*1.75),P([x,mix(cy-rad*.4,knee[1],.55),mix(z,knee[2],.6)],fr?-.005:-.015,r*.9,r*1.4),P(knee,0,r*.62,r*.85),
     P([x,mix(knee[1],ankle[1],.45),mix(knee[2],ankle[2],.45)],0,r*.48,r*.62),P(ankle,0,r*.5,r*.62),P([x,mix(ankle[1],fet[1],.5),mix(ankle[2],fet[2],.5)],0,r*.33,r*.38),P(fet,0,r*.42,r*.45),P([x,legsH*.055,fet[2]+.012*L],0,r*.34,r*.36)]
   :[P(top,0,r*1.1,r*1.55),P([x,cy-rad*.4,z],0,r*1.15,r*1.5),P([x,mix(cy-rad*.4,knee[1],.55),mix(z,knee[2],.6)],0,r*.95,r*1.2),P(knee,0,r*.72,r*.86),P([x,mix(knee[1],ankle[1],.5),mix(knee[2],ankle[2],.5)],0,r*.6,r*.68),P(ankle,0,r*.55,r*.6),P(fet,0,r*.5,r*.62)];
  // a leg is not a straight pipe: resample the rings so the outline flows through the joints
  const dense=[];for(let i=0;i<rings.length-1;i++)for(let j=0;j<3;j++){const t=j/3,a=rings[i],c=rings[i+1];dense.push(a.map((v,k)=>mix(v,c[k],t)));}dense.push(rings.at(-1));
  loft(dense.map(q=>[q[0],q[1],q[2],q[3],q[4]]),wt,ao,18);
  if(hooved){ // a hoof: a dark truncated cone with a cleft for the cloven-hooved, a dew claw behind the fetlock
   const hz=fet[2]+.018*L,hy=legsH*.055,cleft=style!=='tapir';
   for(const d of cleft?[-1,1]:[0]){const hx=x+d*r*.17;loft([[hx,hy+r*.06,hz,r*(cleft?.24:.38),r*.36],[hx,hy-r*.08,hz+r*.06,r*(cleft?.27:.42),r*.44],[hx,0.002,hz+r*.12,r*(cleft?.25:.4),r*.46],[hx,0,hz+r*.12,.001,.001]],paw,horn,14);}
   ell(x,fet[1]-r*.05,fet[2]-r*.42,r*.11,r*.09,r*.12,paw,horn);
  }else{ // a paw: a soft pad with four toes, and claws where the animal digs or climbs
   const pz=fet[2]+r*.25,py=Math.max(.01,legsH*.035);ell(x,py+r*.1,pz,r*.62,Math.max(.012,r*.32),r*.85,paw,(...v)=>tint(...v,'foot'));
   for(let t=0;t<4;t++){const tx=x+(t-1.5)*r*.3,tz=pz+r*.72-Math.abs(t-1.5)*r*.1;ell(tx,py+r*.05,tz,r*.15,r*.13,r*.2,paw,(...v)=>tint(...v,'foot'));
    if(clawed){const cl=style==='grizzly'||style==='anteater'||style==='armadillo'?1.6:.9;loft([[tx,py+r*.07,tz+r*.12,r*.06,r*.05],[tx,py+r*.02,tz+r*.12+r*.2*cl,r*.035,r*.03],[tx,0.003,tz+r*.12+r*.34*cl,.001,.001]],paw,ivory.clone().lerp(dark,.55),8);}}
  }
 }
 // a mouth line and a darker muzzle edge, so the head reads at a distance
 for(const sd of [-1,1])tube([sd*hw*.42,noseY-hh*.22,headZ+snout*.22],[sd*hw*(wide?.3:.1),noseY-hh*(wide?.3:.16),endZ-snout*.06],Math.max(.002,hh*.035),Math.max(.0015,hh*.025),head,dark,6);
 const tail=[];let parent=pelvis,A=[0,cy+rad*.10,-L*.47];const nt=5, bush=style==='skunk'||style==='anteater'||style==='raccoon',continuous=['raccoon','skunk','rat','possum','boar','pig','warthog'].includes(style),tailPoints=[A];for(let i=0;i<nt;i++){
  const k=(i+1)/nt, bend=style==='skunk'?Math.sin(k*Math.PI*.82)*b.tailLength*.65:style==='warthog'?k*b.tailLength*.8:style==='anteater'?-.12*k*b.tailLength:-.16*Math.sin(k*Math.PI)*b.tailLength;
  const B=[0,cy+rad*.1+(bov?-k*b.tailLength*.90:bend),-L*.47-k*b.tailLength*(bov?.24:style==='warthog'?.46:1)],j=bone('tail_'+(i+1),parent,A);tail.push(j);const radius=bush?W*(style==='anteater'?.54:.40)*(Math.sin(Math.PI*(i+.7)/(nt+.6))*.65+.32):W*(style==='armadillo'?.22:.083)*(1-i/nt*.83);if(!continuous)tube(A,B,radius,radius*(i===nt-1?.10:.84),j,(...v)=>tint(...v,'tail'),16);tailPoints.push(B);parent=j;A=B;
 }
 // One continuous skinned tail replaces the bead-like pinched tube segments.
 // The same five bones remain; cross-section radii follow species silhouette.
 if(continuous&&b.tailLength>0){
  const curve=new THREE.CatmullRomCurve3(tailPoints.map(v=>vec(...v))),rings=[],segments=30;
  const tailRadius=t=>{if(style==='raccoon')return W*.30*Math.pow(Math.sin(Math.PI*(.10+.90*t)),.65);if(style==='skunk')return W*.40*Math.pow(Math.sin(Math.PI*(.08+.92*t)),.7);return W*(style==='rat'||style==='possum'?.10:.072)*Math.pow(1-t,1.25);};
  for(let i=0;i<=segments;i++){const t=i/segments,v=curve.getPoint(t),r=Math.max(.00015,tailRadius(t));rings.push([v.x,v.y,v.z,r,r*(style==='skunk'?1.15:.86)]);}
  const weights=(x,y,z)=>{let d=Infinity,t=0;for(let i=0;i<nt;i++){const a=vec(...tailPoints[i]),v=vec(...tailPoints[i+1]).sub(a),u=clamp(vec(x,y,z).sub(a).dot(v)/Math.max(1e-12,v.lengthSq()),0,1),e=a.addScaledVector(v,u).distanceToSquared(vec(x,y,z));if(e<d){d=e;t=i+u;}}const i=Math.min(nt-1,Math.floor(t)),f=t-i;return [[tail[i],1-f],[tail[Math.min(nt-1,i+1)],f]];};
  loft(rings,weights,(x,y,z)=>tint(x,y,z,'tail'),24);
 }
 // Bristles are merged into the same mesh, with coherent spine weights rather than separate draw calls.
 if(['boar','warthog','anteater'].includes(style))for(let i=0;i<35;i++){const z=mix(-L*.35,L*.25,i/34),y=cy+rad*.94,x=Math.sin(i*7)*W*.07;tube([x,y,z],[x,y+H*(style==='warthog'?.11:.055),z-L*.025],H*.009,H*.001,weightBody,accent,5);}
 if(style==='armadillo')for(let i=0;i<9;i++){const z=mix(-L*.24,L*.24,i/8);const rr=[];for(let j=0;j<=22;j++){const a=j/22*Math.PI;rr.push([Math.cos(a)*W*.498,cy+Math.sin(a)*rad*1.025,z,.007,.009]);}loft(rr,weightBody,accent,6);}
 // Species-specific horns and branching elk antlers, independent of the body mesh.
 if((mega||style==='goat')&&b.hornSpan>0)for(const sd of [-1,1]){
  const base=[sd*hw*.78,headY+hh*.62,headZ-L*.035],socket=bone(sd<0?'horn_L':'horn_R',head,base),span=b.hornSpan*.5,rise=b.hornRise,rad0=style==='ankole'?W*.145:style==='elk'?W*.048:W*.085;
  const tip=[sd*span,base[1]+rise,base[2]-L*.045],path=[base,[sd*mix(Math.abs(base[0]),span,.22),base[1]+rise*.10,base[2]-L*.025],[sd*mix(Math.abs(base[0]),span,.55),base[1]+rise*(style==='buffalo'?.04:.45),base[2]-L*.10],[sd*mix(Math.abs(base[0]),span,.83),base[1]+rise*.72,base[2]-L*.09],tip];
  const paint=(x,y,z)=>ivory.clone().lerp(accent,clamp((y-base[1])/Math.max(.05,rise)*.4+noise(x,y,z)*.15,0,.75));
  const start=parts.length;loft(path.map((v,i)=>[...v,rad0*[1,.90,.62,.29,.015][i],rad0*[1,.86,.58,.27,.015][i]]),socket,paint,18);
  if(style==='elk')for(let i=1;i<=3;i++){const A=path[i],B=[A[0]+sd*(.08+i*.024),A[1]+rise*(.65-i*.10),A[2]+L*(.10-i*.015)];loft([[...A,rad0*.65,rad0*.65],[mix(A[0],B[0],.5),mix(A[1],B[1],.55),mix(A[2],B[2],.6),rad0*.42,rad0*.42],[...B,.001,.001]],socket,paint,12);}
  const hp=parts.splice(start),hg=mergeGeometries(hp,false);hp.forEach(g=>g.dispose());hg.translate(-base[0],-base[1],-base[2]);horns.push({side:sd,socket,geo:hg,path:path.map(v=>vec(...v).sub(vec(...base))),radius:rad0});
  ell(...base,rad0*1.09,rad0*.8,rad0*1.04,head,accent);
 }
 if(style==='zebu')ell(0,cy-rad*.35,front+L*.11,W*.13,rad*.68,L*.15,neck,light);
 if(style==='goat'){tube([0,noseY-hh*.25,endZ-snout*.15],[0,noseY-hh*.95,endZ-snout*.21],hw*.20,.002,head,accent,8);}
 if(style==='holstein'){ell(0,legsH*.94,-L*.22,W*.28,rad*.35,L*.14,pelvis,pink);for(const x of [-W*.12,W*.12])for(const z of [-L*.16,-L*.28])tube([x,legsH*.95,z],[x,legsH*.75,z],W*.034,W*.022,pelvis,pink,10);}
 if(bov)ell(0,cy-rad*.36,front+L*.025,W*.14,rad*.43,L*.12,chest,(...v)=>tint(...v));
 if(style==='highland'||style==='grizzly'||style==='wildebeest'||style==='elk'){
  const n=style==='highland'?400:style==='grizzly'?240:100;
  for(let i=0;i<n;i++){const z=L*mix(-.42,.32,(i+.5)/n),a=i*2.39996,x=Math.cos(a)*W*.47,y=cy+Math.sin(a)*rad*.90,len=H*(style==='highland'?.15:style==='grizzly'?.05:.09)*(0.6+noise(x,y,z));if(style==='wildebeest'&&y<cy+.10)continue;tube([x,y,z],[x*1.04,y-len,z-L*.025],H*.012,H*.001,weightBody,(...v)=>tint(...v),5);}
  if(style==='highland')for(let i=0;i<25;i++){const x=hw*mix(-.85,.85,i/24);tube([x,headY+hh*.83,headZ],[x*.95,headY+hh*.03,headZ+snout*.28],H*.016,H*.002,head,coat,5);}
 }
 // Fine whisker roots and short tapered whiskers on small mammals; merged into the existing head mesh.
 if(['raccoon','possum','rat','skunk'].includes(style))for(const sd of [-1,1])for(let j=0;j<4;j++){const z=headZ+snout*(.35+j*.055),y=noseY+hh*(.08+j*.08),x=sd*hw*.48;const end=[x+sd*hw*(.44+j*.06),y+hh*(.12-j*.055),z+snout*.18];tube([x,y,z],end,Math.max(.00025,hw*.013),Math.max(.00008,hw*.003),head,light.clone().lerp(dark,.32),5);}
 const geo=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());if(!geo)throw Error('Wildlife geometry merge failed: '+p.speciesId);geo.computeBoundingBox();geo.computeBoundingSphere();return {geo,defs,limbDefs,tail,hump,horns,spines:[pelvis,sp1,sp2,chest,neck,head]};
}
export function createAnimal(p){if(p.body.customRig)return createMutant(p);if(p.body.marineRig)return createMarine(p);if(p.body.specialRig)return createTropical(p);if(p.body.winged)return createWinged(p);const key=JSON.stringify(p.body);let m=paletteCache.get(key);if(!m){m=build(p);paletteCache.set(key,m);}const group=new THREE.Group(),bones=m.defs.map(d=>{const b=new THREE.Bone();b.name=d.name;return b;});m.defs.forEach((d,i)=>{bones[i].position.copy(d.pos);if(d.parent>=0){bones[i].position.sub(m.defs[d.parent].pos);bones[d.parent].add(bones[i]);}});const mesh=new THREE.SkinnedMesh(m.geo,mat);mesh.add(bones[0]);group.add(mesh);group.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;mesh.castShadow=true;const horns=m.horns.map(h=>{const o=new THREE.Mesh(h.geo,mat);o.castShadow=true;bones[h.socket].add(o);return {...h,mesh:o,bone:bones[h.socket]};});return{group,mesh,bones,m,horns};}
export function poseAnimal(r,a,p,dt){if(p.body.customRig)return poseMutant(r,a,p,dt);if(p.body.marineRig)return poseMarine(r,a,p,dt);if(p.body.specialRig)return poseTropical(r,a,p,dt);if(p.body.winged)return poseWinged(r,a,p,dt);const speed=Math.hypot(a.velocity,a.lateral),stride=clamp(speed/Math.max(.3,p.moveSpeed.sprint),0,1),w=a.state==='Ragdoll'?a.blend:0,lim=p.impactPhysics.jointLimitDeg*Math.PI/180,stiff=p.impactPhysics.spineStiffness;
 // Damped, bounded angular joints are driven by the impact spin and gravity-like torque.
 // This is a lightweight articulated response, not a full rigid-body constraint solver.
 if(!w){r.passive=null;}else if(!r.passive){r.passive=new Map();}
 const angle=(i,axis,active)=>{if(!w)return active;const key=i*3+axis;let q=r.passive.get(key);if(!q){q={x:active,v:a.spin*Math.sin(i*1.77+axis*.7)*(.5-stiff*.22)};r.passive.set(key,q);}const t=clamp(dt,0,.05),torque=-q.x*(8+stiff*30)-q.v*(2+stiff*4)+Math.sin(a.pitch+q.x+i*.8)*2.2;q.v+=torque*t;q.x+=q.v*t;if(Math.abs(q.x)>lim){q.x=clamp(q.x,-lim,lim);q.v*=-.22;}return mix(active,q.x,w);};
 for(const [i,k] of r.m.limbDefs.entries()){const q=a.phase+k.phase,amp=.18+stride*.48;r.bones[k.upper].rotation.x=angle(i,0,Math.sin(q)*amp*stride);r.bones[k.lower].rotation.x=angle(i+4,1,Math.max(0,-Math.sin(q))*.75*stride*(i<2?1:-1));r.bones[k.paw].rotation.x=angle(i+8,2,-Math.sin(q)*.12*stride);}
 for(const [i,k] of r.m.spines.entries()){const b=r.bones[k];b.rotation.x=angle(i+12,0,a.warning&&i>3?-.10:Math.sin(a.phase*.5+i)*stride*.025);b.rotation.z=angle(i+12,1,Math.sin(a.phase*.5+i*.35)*.025*stride);}
 for(const [i,k] of r.m.tail.entries()){r.bones[k].rotation.y=angle(i+20,0,Math.sin(a.phase*.35+i*.5)*.16*(.3+stride));r.bones[k].rotation.x=angle(i+20,1,0);}
 if(a.hoodProgress)for(const [i,k] of r.m.limbDefs.entries()){r.bones[k.upper].rotation.x+=a.hoodProgress*(i<2?.55:.30);r.bones[k.lower].rotation.x-=a.hoodProgress*.65;}
 if(r.m.hump!==null)r.bones[r.m.hump].rotation.x=Math.sin(a.phase)*stride*.035;
 if(p.body.style==='grizzly'&&a.rear){r.bones[r.m.spines[0]].rotation.x-=a.rear*.70;r.bones[r.m.spines[3]].rotation.x-=a.rear*.27;}
 for(const h of r.horns)h.mesh.visible=!a.hornBroken.includes(h.side);
 // Support the rotated rest bounds above the ground during the fall; the dynamic limb pose remains approximate.
 if(w>0){const bb=r.m.geo.boundingBox,rot=r.group.quaternion;let min=0;for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z])min=Math.min(min,vec(x,y,z).applyQuaternion(rot).y);r.group.position.y+=-min*w;}
 r.mesh.skeleton.update();
}
