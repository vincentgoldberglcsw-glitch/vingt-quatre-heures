import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clamp} from './behavior.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=x=>new THREE.Color('#'+x), cache=new Map();
const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.82});
// Species-specific reconstruction from Realm I reference row 10, not the rejected generic bird.
// Coordinate convention and shared SkinnedMesh contract are unchanged.
function buildBlackVulture(p) {
  const {length:L,height:H,width:W,wingspan}=p.body,S=wingspan/2,low=p.body.vultureLOD==='low';
  const defs=[],parts=[],wings=[],legs=[];
  const charcoal=C('28292c'),dark=C('1d1e21'),edge=C('414247'),skin=C('505155'),skinDark=C('333438'),horn=C('80796b');
  function bone(name,parent,pos){const i=defs.length;defs.push({name,parent,pos});return i;}
  const root=bone('root',-1,V(0,0,0)),pelvis=bone('pelvis',root,V(0,H*.47,-L*.14));
  const spine=bone('spine_01',pelvis,V(0,H*.52,0)),chest=bone('chest',spine,V(0,H*.62,L*.12));
  const neck=bone('neck',chest,V(0,H*.69,L*.24)),head=bone('head',neck,V(0,H*.81,L*.39)),tail=bone('tail_fan',pelvis,V(0,H*.49,-L*.37));
  function add(g,id,col){
    const a=g.attributes.position,colors=[],si=[],sw=[];
    for(let i=0;i<a.count;i++){
      const c=typeof col==='function'?col(a.getX(i),a.getY(i),a.getZ(i)):col;
      colors.push(c.r,c.g,c.b);si.push(id,0,0,0);sw.push(1,0,0,0);
    }
    g.deleteAttribute('uv');g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
    parts.push(g);
  }
  function mesh(pos,idx,id,col){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();add(g,id,col);
  }
  // Smooth closed cross-section loft. Ring centres and paired radii define the actual silhouette.
  // Catmull-Rom interpolation is continuous through the deliberately asymmetric anatomical sections.
  function loft(sections,id,col,{sides=24,steps=28,wrinkle=0,axis=V(1,0,0)}={}){
    if(low){sides=Math.max(8,Math.round(sides*.6));steps=Math.max(5,Math.round(steps*.6));}
    const centers=sections.map(s=>V(s[0],s[1],s[2])),curve=new THREE.CatmullRomCurve3(centers,false,'centripetal');
    const radii=new THREE.CatmullRomCurve3(sections.map((s,i)=>V(s[3],s[4],i)),false,'centripetal');
    const pos=[],idx=[];
    for(let i=0;i<=steps;i++){
      const t=i/steps,q=curve.getPoint(t),tan=curve.getTangent(t).normalize(),u=axis.clone().addScaledVector(tan,-axis.dot(tan)).normalize(),v=tan.clone().cross(u).normalize(),r=radii.getPoint(t);
      for(let j=0;j<sides;j++){
        const a=j/sides*Math.PI*2;
        const ripple=1+wrinkle*(.45*Math.sin(t*83+Math.sin(a*3)*1.6)+.27*Math.sin(t*119+a*5)+.28*Math.cos(a*11+t*31));
        const k=q.clone().addScaledVector(u,Math.cos(a)*Math.max(.0003,r.x)*ripple).addScaledVector(v,Math.sin(a)*Math.max(.0003,r.y)*ripple);
        pos.push(k.x,k.y,k.z);
        if(i){const n=(j+1)%sides,A=(i-1)*sides+j,B=(i-1)*sides+n,D=i*sides+j,E=i*sides+n;idx.push(A,B,D,B,E,D);}
      }
    }
    const start=pos.length/3;pos.push(...centers[0].toArray(),...centers[centers.length-1].toArray());
    for(let j=0;j<sides;j++){const n=(j+1)%sides;idx.push(start,n,j,start+1,steps*sides+j,steps*sides+n);}
    mesh(pos,idx,id,col);
  }
  function ell(q,rx,ry,rz,id,col){const g=new THREE.SphereGeometry(1,low?12:24,low?8:16);g.scale(rx,ry,rz);g.translate(q.x,q.y,q.z);add(g,id,col);}
  function plum(x,y,z){const a=.5+.5*Math.sin(x*96+z*61+Math.sin(y*81));return charcoal.clone().lerp(edge,.06+.15*a).multiplyScalar(.88+.18*y/H);}
  function bare(x,y,z){const a=.5+.5*Math.sin(y*210+Math.sin(z*125)*2+x*97);return skinDark.clone().lerp(skin,.24+.57*a);}
  // One continuous heavy, hunched torso with a full forward breast and taper into short tail.
  loft([[0,H*.48,-L*.44,.002,.004],[0,H*.49,-L*.35,W*.30,H*.12],
    [0,H*.53,-L*.16,W*.47,H*.21],[0,H*.58,L*.08,W*.51,H*.245],
    [0,H*.64,L*.22,W*.43,H*.22],[0,H*.65,L*.32,W*.22,H*.13],
    [0,H*.68,L*.35,.006,.008]],chest,plum,{sides:36,steps:40});
  loft([[0,H*.67,L*.22,W*.27,W*.24],[0,H*.73,L*.30,W*.22,W*.19],
    [0,H*.77,L*.34,W*.15,W*.14],[0,H*.80,L*.40,W*.18,W*.16]],neck,bare,{sides:28,steps:30,wrinkle:.12});
  loft([[0,H*.79,L*.32,.006,.008],[0,H*.81,L*.35,W*.17,H*.082],
    [0,H*.82,L*.40,W*.21,H*.087],[0,H*.81,L*.46,W*.18,H*.077],
    [0,H*.78,L*.50,W*.12,H*.051],[0,H*.77,L*.52,.004,.005]],head,bare,{sides:32,steps:34,wrinkle:.07});
  // Continuous hooked bill with dark base, lighter horn tip and lower mandible.
  loft([[0,H*.795,L*.47,W*.105,H*.038],[0,H*.785,L*.53,W*.094,H*.046],
    [0,H*.765,L*.59,W*.060,H*.039],[0,H*.735,L*.615,W*.029,H*.025],
    [0,H*.708,L*.599,.001,.002]],head,(x,y,z)=>skinDark.clone().lerp(horn,THREE.MathUtils.smoothstep(z,L*.51,L*.60)*.77),{sides:24,steps:24});
  loft([[0,H*.75,L*.47,W*.085,H*.019],[0,H*.74,L*.53,W*.065,H*.016],
    [0,H*.725,L*.58,.001,.002]],head,skinDark,{sides:16,steps:16});
  for(const s of [-1,1]){
    const q=V(s*W*.185,H*.829,L*.443);
    ell(q,W*.046,W*.032,W*.035,head,skinDark);
    ell(q.clone().add(V(s*W*.026,0,L*.004)),W*.027,W*.024,W*.023,head,C('18191a'));
    ell(q.clone().add(V(s*W*.048,H*.009,L*.009)),W*.008,W*.008,W*.008,head,C('b8b5a8'));
    ell(V(s*W*.075,H*.797,L*.526),W*.024,H*.009,L*.013,head,dark);
  }
  // Curved, asymmetrical vanes: five transverse vertices per section, narrow root,
  // subtle rachis and cupped surface. Mesh normal follows each anatomical feather row.
  function feather(A,B,width,id,col,normal=V(0,1,0),bend=.11){
    const d=B.clone().sub(A),n=normal.clone().normalize(),side=d.clone().cross(n).normalize(),pos=[],idx=[];
    const steps=low?6:12,across=low?3:5;
    for(let i=0;i<=steps;i++){
      const t=i/steps,profile=Math.max(.025,Math.sin(Math.PI*t)**.60)*(1-.19*t);
      for(let j=0;j<across;j++){
        const f=j/(across-1)*2-1,asym=f<0?.82:1.18,k=A.clone().addScaledVector(d,t)
          .addScaledVector(side,f*width*.5*profile*asym)
          .addScaledVector(n,Math.sin(Math.PI*t)*width*(bend+(1-f*f)*.10));
        pos.push(...k.toArray());
        if(i&&j){const a=(i-1)*across+j-1;idx.push(a,a+1,a+across,a+1,a+across+1,a+across);}
      }
    }
    mesh(pos,idx,id,(x,y,z)=>{const v=V(x,y,z).sub(A),t=v.dot(d)/d.lengthSq(),r=Math.abs(v.dot(side))/width;return col.clone().lerp(edge,Math.min(.28,.055+.13*t+.04*Math.sin(t*60)+.05*r));});
  }
  // Ruff: restrained, rear-swept contour feathers around the real neck silhouette.
  for(let j=0;j<15;j++){
    const a=j/15*Math.PI*2,n=V(Math.sin(a),Math.cos(a),.2).normalize();
    const A=V(n.x*W*.24,H*.72+n.y*H*.065,L*.27);
    feather(A,A.clone().add(V(n.x*W*.12,-H*.065,-L*.12)),W*.17,chest,charcoal,n);
  }
  // Rear-swept layered contour feathers sculpt the shoulder, mantle and flank.
  // Small number of broad vanes rather than dense overlapping decorative clutter.
  for(let row=0;row<5;row++){
    const z=L*(.29-row*.12),f=Math.max(.35,1-Math.abs(z/L)*.85),cy=H*(.60-.027*row);
    for(let j=0;j<11;j++){
      const a=(j/10-.5)*Math.PI*1.55,n=V(Math.sin(a),Math.cos(a),.10).normalize();
      const A=V(n.x*W*.47*f,cy+n.y*H*.215*f,z);
      const B=A.clone().add(V(-n.x*W*.035,-H*.026,-L*(.135+.016*(row%2))));
      feather(A,B,W*(.18+.025*Math.sin(j*2.4+row)),chest,charcoal.clone().lerp(edge,.035+.035*(row%2)),n,.065);
    }
  }
  // Broad wing planform: rounded leading edge, full secondary chord, six distinct
  // outer primary fingers plus inner primaries. Each primary has its own articulation.
  for(const s of [-1,1]){
    const A=V(s*W*.42,H*.67,L*.13),B=V(s*S*.43,H*.72,L*.09),D=V(s*S*.69,H*.69,-L*.015);
    const cl=bone('clavicle_'+s,chest,A),up=bone('upper_arm_'+s,cl,A.clone()),fo=bone('forearm_'+s,up,B),hand=bone('hand_wing_'+s,fo,D),primaries=[];
    wings.push({s,cl,up,fo,hand,primaries});
    const wingSection=(a,b,id,width)=>loft([[a.x,a.y,a.z,width*.24,width*.22],[(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,width*.34,width*.20],[b.x,b.y,b.z,width*.24,width*.15]],id,plum,{sides:20,steps:18,axis:V(0,0,1)});
    wingSection(A,B,up,L*.19);wingSection(B,D,fo,L*.15);
    for(let j=0;j<12;j++){
      const t=j/11,start=A.clone().lerp(B,t),end=V(s*(Math.abs(start.x)+S*.11),H*(.64-.025*t),-L*(.36+.055*Math.sin(t*Math.PI)));
      feather(start,end,S*.115,up,charcoal);
    }
    for(let j=0;j<8;j++){
      const t=j/7,start=B.clone().lerp(D,t),end=V(s*(Math.abs(start.x)+S*.10),H*.64,-L*(.42-.08*t));
      feather(start,end,S*.115,fo,charcoal);
    }
    const tips=[[.76,-.44],[.82,-.41],[.89,-.35],[.96,-.27],[1,-.16],[1.015,-.035],[.985,.070],[.93,.135]];
    tips.forEach(([x,z],j)=>{
      const t=j/(tips.length-1),start=B.clone().lerp(D,.25+.60*t),id=bone('primary_'+s+'_'+j,hand,start);
      primaries.push({id,j});
      const end=V(s*S*x,H*(.625+.055*t),L*z);
      feather(start,end,S*(j>=3?.087:.115),id,j>=4?charcoal.clone().lerp(edge,.19):charcoal);
    });
    for(let row=0;row<2;row++)for(let j=0;j<12;j++){
      const t=j/11,part=t<.51?up:fo,base=t<.51?A.clone().lerp(B,t/.51):B.clone().lerp(D,(t-.51)/.49);
      base.y+=H*(.038-row*.015);base.z-=L*row*.105;
      const end=base.clone().add(V(s*S*.065,-H*.018,-L*(.21+.045*row)));
      feather(base,end,S*.105,part,charcoal.clone().lerp(edge,.09+row*.025));
    }
  }
  // Short, approximately square-ended fanned tail.
  for(let j=0;j<10;j++){
    const t=j/9*2-1;
    feather(V(t*W*.19,H*.51,-L*.31),V(t*W*.58,H*.43,-L*(.51-.018*t*t)),W*.24,tail,dark);
  }
  for(const s of [-1,1]){
    const A=V(s*W*.25,H*.43,-L*.04),B=V(s*W*.28,H*.22,-L*.09),D=V(s*W*.27,H*.048,L*.025);
    const up=bone('leg_upper_'+s,pelvis,A),lo=bone('leg_lower_'+s,up,B),foot=bone('foot_'+s,lo,D);legs.push({s,up,lo,foot});
    loft([[A.x,A.y,A.z,W*.15,W*.14],[B.x,B.y,B.z,W*.065,W*.06]],up,plum,{sides:16,steps:12});
    loft([[B.x,B.y,B.z,W*.06,W*.05],[D.x,D.y,D.z,W*.042,W*.038]],lo,bare,{sides:14,steps:15,wrinkle:.09});
    for(let j=-1;j<=2;j++){
      const rear=j===2,dx=rear?-s*W*.12:j*W*.115,tip=V(D.x+dx,H*.018,D.z+L*(rear?-.075:.14-.025*Math.abs(j)));
      const mid=D.clone().lerp(tip,.53);mid.y=H*.024;
      loft([[D.x,D.y,D.z,W*.033,W*.032],[mid.x,mid.y,mid.z,W*.027,W*.022],[tip.x,tip.y,tip.z,W*.017,W*.018]],foot,bare,{sides:12,steps:12,wrinkle:.06});
      const end=tip.clone().add(V(dx*.13,-H*.012,L*(rear?-.035:.038)));
      loft([[tip.x,tip.y,tip.z,W*.021,W*.024],[end.x,end.y+H*.013,end.z,W*.014,W*.013],[end.x,end.y,end.z,.001,.001]],foot,dark,{sides:12,steps:12});
    }
  }
  const geo=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());geo.computeBoundingBox();geo.computeBoundingSphere();
  return {geo,defs,wings,legs,head,neck,tail};
}
function poseBlackVulture(r,a,p,dt){
  const {m,bones}=r,air=!!(a.flying||a.height>.1&&a.state!=='Ragdoll'),phase=a.flightPhase||0,time=a.time||0;
  const blend=Math.max(0,Math.min(1,a.blend||0)),rag=a.state==='Ragdoll'?blend:0;
  const landing=a.state==='Landing'||a.state==='Land',takeoff=a.state==='Takeoff'||a.state==='TakeOff';
  const glide=air&&!landing&&!takeoff?.42+.42*Math.sin(time*.43)**2:0;
  const flap=Math.sin(phase*.62)*(.57*(1-glide));
  for(const w of m.wings){
    const s=w.s,fold=air?0:1;
    bones[w.up].rotation.set(0,s*(fold*1.32+(air?.055:0)),s*(air?flap:-.34)*(1-rag));
    bones[w.fo].rotation.set(0,s*(fold*.37+(air?.10*Math.sin(phase*.62-.6):0)),s*(air?.17*Math.sin(phase*.62-.65):-.12));
    bones[w.hand].rotation.set(0,s*(fold*.20+(air?.07*Math.cos(phase*.62):0)),s*(air?.14*Math.sin(phase*.62-1.2):.18));
    for(const f of w.primaries){bones[f.id].rotation.y=s*(air?.015*(f.j-3)*Math.sin(phase*.62):-.018*(f.j-3));}
  }
  for(const l of m.legs){
    const step=(a.state==='Walk'||a.state==='Run')?Math.sin((a.phase||0)+l.s*Math.PI*.5)*.23:0;
    bones[l.up].rotation.x=air&&!landing?-.48:step;
    bones[l.lo].rotation.x=air&&!landing?.78:-Math.max(0,step)*.55;
    bones[l.foot].rotation.x=air&&!landing?-.25:0;
  }
  const feeding=a.state==='Scavenge'||a.state==='Feed';
  bones[m.neck].rotation.x=feeding?.48+.14*Math.sin(time*3):air?-.09:.035*Math.sin(time*1.2);
  bones[m.head].rotation.y=.10*Math.sin(time*.74);bones[m.tail].rotation.x=air?.075:0;
}

function build(p){
 if(p.body.style==='black_vulture')return buildBlackVulture(p);
 const b=p.body,L=b.length,H=b.height,W=b.width,S=b.wingspan/2,style=b.style,bat=style==='bat',duck=['duck','duckling'].includes(style),coat=C(b.coat),light=C(b.light),accent=C(b.accent),black=C('15151a'),leg=C(duck?'cc8a36':bat?'62504a':'9d8068'),beak=C(style==='gull'?'e4b443':duck?'ad822e':style==='pelican'?'b9a089':style==='raven'?'222630':'9e8560');
 const defs=[],parts=[],wings=[],legs=[];function bone(name,parent,pos){const id=defs.length;defs.push({name,parent,pos});return id;}
 const root=bone('root',-1,V(0,0,0)),pelvis=bone('pelvis',root,V(0,H*.54,-L*.18)),spine=bone('spine_01',pelvis,V(0,H*.56,0)),chest=bone('chest',spine,V(0,H*.59,L*.18));
 const long=['turkey','pelican','ibis'].includes(style),hy=H*(long?.91:.82),hz=L*(long?.32:.31),neck=bone('neck',chest,V(0,H*.64,L*.24)),head=bone('head',neck,V(0,hy,hz)),tail=bone('tail_fan',pelvis,V(0,H*.55,-L*.34));
 function add(g,id,color){const a=g.attributes.position,cs=[],si=[],sw=[];for(let i=0;i<a.count;i++){const c=typeof color==='function'?color(a.getX(i),a.getY(i),a.getZ(i)):color;cs.push(c.r,c.g,c.b);si.push(id,0,0,0);sw.push(1,0,0,0);}g.deleteAttribute('uv');g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));parts.push(g);}
 function ell(pos,rx,ry,rz,id,c){const g=new THREE.SphereGeometry(1,20,14);g.scale(rx,ry,rz);g.translate(...pos.toArray());add(g,id,c);}
 function tapered(A,B,r1,r2,id,c){const d=B.clone().sub(A),g=new THREE.CylinderGeometry(r2,r1,d.length(),12,2);g.rotateX(Math.PI/2);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,0,1),d.normalize()));g.translate(...A.clone().lerp(B,.5).toArray());add(g,id,c);}
 function feather(A,B,width,id,c,bar=false){const d=B.clone().sub(A),n=V(0,1,0),side=d.clone().cross(n).normalize();if(side.lengthSq()<.1)side.set(1,0,0);const pos=[],ix=[];for(let i=0;i<=8;i++){const t=i/8,k=Math.sin(Math.PI*t)**.62*.5*width;for(let j=-1;j<=1;j++){const v=A.clone().addScaledVector(d,t).addScaledVector(side,j*k);v.y+=Math.sin(Math.PI*t)*width*(j===0?.14:.025);pos.push(...v.toArray());}if(i)for(let j=0;j<2;j++){const q=(i-1)*3+j;ix.push(q,q+1,q+3,q+1,q+4,q+3);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();add(g,id,(x,y,z)=>{const t=V(x,y,z).sub(A).dot(d)/d.lengthSq();return c.clone().lerp(bar&&Math.sin(t*32)>0?light:accent,bar?.29:t>.82?.2:.05);});}
 const plum=(x,y,z)=>{if(style==='turkey')return coat.clone().lerp(light,y<H*.48?.43:.04);const belly=THREE.MathUtils.smoothstep(H*.62-y,0,H*.18),grain=.5+.5*Math.sin(z/L*113+y/H*77+Math.sin(x/W*38)*2);let f=style==='bananaquit'?(y<H*.58?.95:.04):style==='gull'?(.16+.79*belly):style==='owl'?.23+.32*grain:style==='duck'||style==='hawk'?.17+.29*grain+.16*belly:.05+.36*belly;return coat.clone().lerp(light,Math.min(1,f)).multiplyScalar(.92+.13*grain);};
 ell(V(0,H*.55,0),W*.50,H*.23,L*.43,chest,plum);ell(V(0,H*.56,L*.22),W*.39,H*.18,L*.22,chest,plum);
 tapered(V(0,H*.63,L*.20),V(0,hy,hz),W*(long?.21:.32),W*.22,neck,style==='turkey'||style==='vulture'?C('9e4142'):style==='pelican'?light:coat);
 ell(V(0,hy,hz),W*(style==='owl'?.49:.29),H*(style==='owl'?.17:.105),L*.12,head,style==='turkey'?C('9aafb9'):style==='vulture'?C('a34a46'):style==='pelican'||style==='gull'?light:style==='black_vulture'?C('65656a'):plum);
 if(style==='turkey'){ell(V(0,hy-H*.13,hz+L*.075),W*.10,H*.12,L*.055,neck,C('b63832'));ell(V(W*.04,hy+H*.025,hz+L*.14),W*.034,H*.07,L*.02,head,C('b63832'));}
 if(style==='bananaquit')for(const s of [-1,1])tapered(V(s*W*.24,hy+H*.045,hz-L*.065),V(s*W*.24,hy+H*.045,hz+L*.065),W*.042,W*.032,head,C('eeeecc'));
 if(style==='owl')for(const s of [-1,1]){ell(V(s*W*.21,hy,hz+L*.085),W*.24,H*.10,L*.035,head,light);tapered(V(s*W*.30,hy+H*.07,hz),V(s*W*.39,hy+H*.23,hz-L*.04),W*.11,.001,head,accent);}
 if(bat)for(const s of [-1,1]){ell(V(s*W*.29,hy+H*.12,hz-L*.02),W*.17,H*.21,L*.035,head,light);ell(V(s*W*.29,hy+H*.12,hz+L*.009),W*.11,H*.15,L*.018,head,coat);}
 for(const s of [-1,1]){const ex=s*W*(style==='owl'?.21:.27),ez=hz+L*(style==='owl'?.113:.06);ell(V(ex,hy+H*.025,ez),W*.069,W*.069,W*.069,head,style==='owl'||style==='hawk'?C('e2a335'):black);ell(V(ex,hy+H*.025,ez+W*.052),W*.032,W*.032,W*.032,head,black);if(style!=='turkey')ell(V(ex+s*W*.021,hy+H*.045,ez+W*.071),W*.010,W*.010,W*.009,head,C('d8d4c6'));}
 if(bat){ell(V(0,hy-H*.035,hz+L*.13),W*.15,H*.06,L*.05,head,accent);}else{const bl=L*(style==='pelican'?.52:style==='ibis'?.43:duck?.22:.18),A=V(0,hy-H*.025,hz+L*.08),B=V(0,hy-H*(style==='pelican'?.13:.065),hz+bl);if(style==='ibis'){const M=A.clone().lerp(B,.55).add(V(0,H*.015,0)),E=B.clone().add(V(0,-H*.12,0));tapered(A,M,W*.10,W*.045,head,beak);tapered(M,E,W*.045,.001,head,beak);}else tapered(A,B,W*(duck?.17:.12),W*(duck?.09:.008),head,beak);if(style==='pelican')ell(A.clone().lerp(B,.55).add(V(0,-H*.07,0)),W*.18,H*.085,bl*.45,head,C('a58265'));if(['hawk','owl','vulture','black_vulture'].includes(style))tapered(B,V(0,B.y-H*.055,B.z-L*.018),W*.05,.001,head,beak);}
 // Wing chain with folded joints; feather rows or stretched bat patagium.
 for(const s of [-1,1]){const A=V(s*W*.42,H*.63,L*.08),B=V(s*S*.48,H*.63,L*.025),D=V(s*S*.75,H*.61,-L*.08),cl=bone('clavicle_'+s,chest,A),up=bone('upper_arm_'+s,cl,A.clone()),fo=bone('forearm_'+s,up,B),hand=bone('hand_wing_'+s,fo,D);wings.push({s,cl,up,fo,hand});
 if(bat){const panel=(A,B,C,id)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...A.toArray(),...B.toArray(),...C.toArray()],3));g.setIndex([0,1,2]);g.computeVertexNormals();add(g,id,coat.clone().lerp(light,.13));};panel(A,B,V(s*W*.45,H*.43,-L*.43),up);panel(B,D,V(s*W*.45,H*.43,-L*.43),fo);const fingerEnds=[V(s*S*.97,H*.61,-L*.08),V(s*S*.88,H*.59,-L*.43),V(s*S*.62,H*.57,-L*.64),V(s*W*.45,H*.43,-L*.43)];let last=D;for(let i=0;i<fingerEnds.length;i++){const end=fingerEnds[i],fid=bone('finger_'+s+'_'+i,hand,D.clone());const g=new THREE.BufferGeometry();const mid=last.clone().lerp(end,.5);mid.z+=L*.085;g.setAttribute('position',new THREE.Float32BufferAttribute([...D.toArray(),...last.toArray(),...mid.toArray(),...end.toArray()],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();add(g,fid,coat.clone().lerp(light,.13));tapered(D,end,W*.032,W*.009,fid,accent);last=end;}tapered(A,B,W*.09,W*.06,up,coat);tapered(B,D,W*.06,W*.03,fo,coat);}
 else{ell(A.clone().lerp(B,.45),Math.max(.015,(B.x-A.x)*s*.57),H*.066,L*.18,up,coat);ell(B.clone().lerp(D,.45),Math.max(.012,(D.x-B.x)*s*.57),H*.045,L*.13,fo,coat);
 const bar=['turkey','owl','hawk','duck'].includes(style);for(let j=0;j<10;j++){const t=j/9,x=s*(S*.48+t*S*.28),start=V(x,H*.62,-L*.015-t*L*.09),end=V(s*(S*(.57+t*.43)),H*.59,-L*(.36-.12*t));feather(start,end,Math.max(W*.15,S*.10),t<.6?fo:hand,style==='gull'&&j>5?accent:coat,bar);}for(let j=0;j<9;j++){const t=j/8,start=A.clone().lerp(B,t),end=start.clone().add(V(s*S*.09,-H*.025,-L*.38));feather(start,end,W*.27,up,style==='duck'&&j>4?C('25496f'):coat,bar);}for(let row=0;row<3;row++)for(let j=0;j<10;j++){const t=j/9,start=A.clone().lerp(D,t);start.y+=H*(.024+row*.007);start.z-=row*L*.06;feather(start,start.clone().add(V(s*S*.05,-H*.005,-L*.16)),W*.19,t<.5?up:fo,coat.clone().lerp(light,.08+row*.07),bar);}}
 }
 if(!bat){const fan=style==='turkey'?15:7;for(let j=0;j<fan;j++){const t=j/(fan-1)*2-1,A=V(t*W*.12,H*.57,-L*.33),B=V(t*W*(style==='turkey'?1.03:.54),H*(style==='turkey'?.92:.52),-L*(style==='turkey'?.62:.76));feather(A,B,W*.24,tail,style==='hawk'?C('a34d32'):coat,['turkey','owl','hawk'].includes(style));}}
 for(const s of [-1,1]){const A=V(s*W*.22,H*(style==='ibis'?.49:.43),-L*.02),B=V(s*W*.22,H*(style==='ibis'?.26:.20),-L*.04),D=V(s*W*.23,H*.035,L*.025),up=bone('leg_upper_'+s,pelvis,A),lo=bone('leg_lower_'+s,up,B),foot=bone('foot_'+s,lo,D);legs.push({s,up,lo,foot});tapered(A,B,W*.095,W*.043,up,coat);tapered(B,D,W*.044,W*.035,lo,leg);for(let j=-1;j<=1;j++)tapered(D,V(D.x+j*W*.12,H*.015,L*.16),W*.026,.001,foot,leg);if(duck){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...D.toArray(),D.x-W*.14,H*.015,L*.16,D.x+W*.14,H*.015,L*.16],3));g.setIndex([0,1,2]);g.computeVertexNormals();add(g,foot,leg);}}
 // Overlapping contour feathers on the body, rather than painted-only plumage.
 if(!bat)for(let i=0;i<(style==='turkey'?8:10);i++)for(let j=0;j<14;j++){const a=(j+(style!=='turkey'&&i%2?.5:0))/14*Math.PI*2,z=L*(-.30+i*(style==='turkey'?.085:.068)),k=Math.sqrt(Math.max(.16,1-(z/(L*.46))**2)),A=V(Math.sin(a)*W*.49*k,H*.55+Math.cos(a)*H*.225*k,z);feather(A,A.clone().add(V(Math.sin(a)*W*.014,-H*.012,-L*(style==='turkey'?.12:.105))),W*.18,chest,plum(...A.toArray()),['turkey','owl','duck','hawk'].includes(style));}
 const geo=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());geo.computeBoundingBox();geo.computeBoundingSphere();return {geo,defs,wings,legs,head,neck,tail};
}
export function createWinged(p){let m=cache.get(JSON.stringify(p.body));if(!m){m=build(p);cache.set(JSON.stringify(p.body),m);}const bones=m.defs.map(d=>{const b=new THREE.Bone();b.name=d.name;return b;});m.defs.forEach((d,i)=>{bones[i].position.copy(d.pos);if(d.parent>=0){bones[i].position.sub(m.defs[d.parent].pos);bones[d.parent].add(bones[i]);}});const group=new THREE.Group(),mesh=new THREE.SkinnedMesh(m.geo,material);mesh.add(bones[0]);group.add(mesh);group.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;mesh.castShadow=true;return {group,mesh,bones,m,horns:[]};}
export function poseWinged(r,a,p,dt){if(p.body.style==='black_vulture')return poseBlackVulture(r,a,p,dt);const {m,bones}=r,air=a.flying||a.height>.1&&a.state!=='Ragdoll',w=a.state==='Ragdoll'?a.blend:0,phase=a.flightPhase||0,style=p.body.style,flap=style==='bat'?Math.sin(phase*2.2):Math.sin(phase),lim=(p.rigTuning?.jointLimitsDeg?.shoulder||85)*Math.PI/180;for(const x of m.wings){const s=x.s,fold=air?0:1;const rot=s*(fold*-1.18+ (air?flap*.55:0));bones[x.up].rotation.z=clamp(rot*(1-w)+s*Math.sin(a.time*12+s)*lim*w,-lim,lim);bones[x.fo].rotation.y=s*(fold*.78+(air?.12*Math.cos(phase):0));bones[x.hand].rotation.y=s*fold*.55;bones[x.fo].rotation.z=s*w*.40;}for(const x of m.legs){const gait=Math.sin(a.phase+x.s*Math.PI*.5)*.45; bones[x.up].rotation.x=air?-.65:gait*(1-w)+w*.4; bones[x.lo].rotation.x=air?1.05:-Math.max(0,gait)*.7+w*.6;}bones[m.neck].rotation.x=air?-.18:Math.sin(a.phase*1.1)*.08;bones[m.head].rotation.y=Math.sin(a.time*.7)*.12;bones[m.tail].rotation.x=air?.15:0;}
