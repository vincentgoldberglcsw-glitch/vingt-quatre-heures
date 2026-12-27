import * as THREE from 'three';
import {createPlant} from './visionary-plants.js';
// Where the visionary plants stand in Alameda: in the gardens of the houses on Alameda's own streets (owner 2026-12-27).
// Deterministic; never touches the game's random stream. A garden is taken only where the plant clears the road, the pavement,
// the front path, buildings, trees, parked cars and other scenery. 1611 keeps its own garden, so its scenes are not disturbed.
// gardens: [{x,y,z,rot,w,d,i,solid}] from gardenOf(), one per house, in driving order. In a house's own axes +z faces the street; its picket fence is at FRONT.
const FRONT=11.4,PATH=1.5;
// half-width each plant needs, as a share of its height
const WIDE={psilocybe:.62,datura:.50,morningglory:1.15};
// planted in this order as you drive, one or two to a garden (no hemp: owner 2026-12-27)
const BEDS=[
 [['morningglory','mixed',1.8],['datura','peach',3.4]],
 [['psilocybe','cubensis',1.6],['datura','red',3.4]],
 [['datura','white',3.5],['psilocybe','zapotecorum',1.7]],
 [['morningglory','blue',1.8],['psilocybe','mazatecorum',1.6]],
 [['datura','pink',3.6],['psilocybe','nigripes',1.7]],
 [['morningglory','star',1.8],['psilocybe','mexicana',1.6]],
 [['datura','golden',3.5],['psilocybe','cubensis',1.6]],
 [['morningglory','rivea',1.8],['datura','white',3.4]],
];
// read a house before it is baked into the street: its place, and a box round each solid piece of it (walls, porch, hedge, bushes, palm; not the lawn)
export function gardenOf({g,i}){
 const solid=[],b=new THREE.Box3();
 for(const o of g.children){if(!o.geometry)continue;o.updateMatrix();if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.copy(o.geometry.boundingBox).applyMatrix4(o.matrix);
  if(b.max.y>.3)solid.push([b.min.x,b.max.x,b.min.z,b.max.z,b.min.y,b.max.y]);}
 return{x:g.position.x,y:g.position.y,z:g.position.z,rot:g.rotation.y,w:g.userData.ig.w,d:g.userData.ig.d,i,solid};}
export function placeVisionaryPlants({scene,gardens,farFromRoad,groundNear,OBST,boxes=[],mobile=false}){
 const group=new THREE.Group(),placed=[],obst=[],short=[];group.name='Visionary plants';
 const hits=(o,x,z,w)=>Math.hypot(o.x-x,o.z-z)<(o.r||1)+w;
 let bed=0;
 for(let n=0;n<gardens.length;n++){if(n%4===1||n%4===2)continue;   // every second house; they are listed left, right, left, right, so this changes sides as you go
  
  const G=gardens[n],c=Math.cos(G.rot),s=Math.sin(G.rot),list=BEDS[bed%BEDS.length];let got=0;
  const near=boxes.filter(b=>b[0]<G.x+16&&b[1]>G.x-16&&b[2]<G.z+16&&b[3]>G.z-16&&!(G.x>b[0]&&G.x<b[1]&&G.z>b[2]&&G.z<b[3]));   // the neighbours; this house is checked piece by piece
  for(const [kind,variety,height] of list){
   const w=WIDE[kind]*height,flat=kind==='morningglory',deep=flat?.45:w,zs=[],xs=[];
   // small plants and vines along the front fence; the trees in the side yards, where they do not cover the house
   if(kind==='datura'){for(const k of[1,-1])for(const a of[2.6,3.2,2.1])xs.push(k*(G.w/2+a));zs.push(8.6,7.4,6.2);}
   else{for(const a of[3.4,-4.2,4.4,-5.2,5.6,-6.2])xs.push(a);zs.push(FRONT-.5-deep,FRONT-1-deep);}
   let ok=false;
   for(const x0 of xs){for(const z0 of zs){
    if(Math.abs(x0+G.w*.14)<PATH*.6+w&&kind!=='datura')continue;
    if(G.solid.some(([x1,x2,z1,z2,y1,y2])=>x0+w>x1&&x0-w<x2&&z0+deep>z1&&z0-deep<z2&&y2>.3&&y1<height+.1))continue;
    const x=G.x+x0*c+z0*s,z=G.z-x0*s+z0*c;
    if(!farFromRoad(x,z,9.7+deep))continue;
    const y=Math.max(G.y,groundNear(x,z));if(!Number.isFinite(y)||y-G.y>.6)continue;
    // the footprint in world axes: a vine panel is long and thin, everything else is round
    const ex=flat?Math.abs(c)*w+Math.abs(s)*deep:w,ez=flat?Math.abs(s)*w+Math.abs(c)*deep:w;
    if(near.some(([x0,x1,z0,z1,y0,y1])=>x+ex>x0&&x-ex<x1&&z+ez>z0&&z-ez<z1&&y1>y+.25&&y0<y+height+.1))continue;
    if((flat?[-.7,0,.7]:[0]).some(t=>OBST.some(o=>hits(o,x+t*w*c,z-t*w*s,flat?.6:w*.8))))continue;
    if(placed.some(o=>Math.hypot(o.x-x,o.z-z)<o.w+w+.3))continue;
    const m=createPlant({kind,variety,height,seed:1+bed%4,mobile});m.position.set(x,y-.02,z);
    m.rotation.y=flat?G.rot:G.rot+placed.length*2.4;group.add(m);
    obst.push({x,z,r:flat?.9:kind==='datura'?.6:Math.max(.5,w*.5),soft:true,plant:true});
    placed.push({kind,variety,x,y,z,w,height,i:G.i,rot:G.rot,garden:n,x0,z0});ok=true;break;}if(ok)break;}
   if(ok)got++;else short.push(`garden ${n}: ${kind} ${variety}`);
  }
  if(got)bed++;
 }
 // each is drawn only within sight of the car, so a street full of them costs no more than the nearest few
 const eye=new THREE.Vector3(),reach=(mobile?110:160)**2,update=cam=>{eye.setFromMatrixPosition(cam.matrixWorld);for(const m of group.children)m.visible=m.position.distanceToSquared(eye)<reach;};
 scene.add(group);OBST.push(...obst);return {group,update,placed,short,gardens:gardens.length};
}
