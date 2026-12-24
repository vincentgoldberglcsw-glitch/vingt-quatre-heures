import * as THREE from 'three';
import {createAmanita} from '../wildlife/amanita.js';
// Bounded deterministic placement; do not consume the game's random stream.
// All candidates stay in the three previously selected regions.
export function placeGiantMushrooms({scene,Z,NS,SEG,PARU,off,farFromRoad,lotHas,terrain,groundNear,OBST,boxes=[],mobile=false}){
 const groups=[],placed=[],pendingObstacles=[],rejected={},pt=new THREE.Vector3(),mk=d=>Math.round(d/SEG);
 const reject=k=>{rejected[k]=(rejected[k]||0)+1;return false;};
 function put(name,index,locations,seed,park=false){
  if(!Number.isFinite(index)){reject('missing region');return;}
  const group=new THREE.Group();group.name='Amanita: '+name;
  for(let j=0;j<locations.length;j++){
   const [along,lat,height]=locations[j];let accepted=false;
   for(const [da,dl] of [[0,0],[4,0],[-4,0],[0,4],[4,4],[-4,4]]){
    const i=index+mk(along+da);
    if(i<0||i>=NS){reject('route');continue;}
    off(i,lat+dl,0,pt);
    if(!Number.isFinite(pt.x)||!Number.isFinite(pt.z)){reject('nonfinite');continue;}
    const {x,z}=pt,cap=height*.64;
    if(!farFromRoad(x,z,13+cap)||lotHas(x,z)){reject('road or lot');continue;}
    if(!park&&terrain.landAt(x,z)<.2){reject('water');continue;}
    const y=park?groundNear(x,z):Math.max(groundNear(x,z),terrain.heightAt(x,z));
    if(!Number.isFinite(y)){reject('height');continue;}
    if(boxes.some(([x0,x1,z0,z1,y0,y1])=>x+cap>x0&&x-cap<x1&&z+cap>z0&&z-cap<z1&&y1>y+.25&&y0<y+height+.15)){reject('structure');continue;}
    if(OBST.some(o=>Math.hypot(o.x-x,o.z-z)<(o.r||1)+cap)||placed.some(o=>Math.hypot(o.x-x,o.z-z)<(o.h+height)*.65)){reject('overlap');continue;}
    const model=createAmanita({seed:seed+j*7919,height,lod:'low',maturity:.7+(j%3)*.15});
    model.position.set(x,y,z);group.add(model);
    // Same low-resistance scenery collision as the existing soft plants; stem only.
    pendingObstacles.push({x,z,r:Math.max(.65,height*.15+.5),soft:true,amanita:true});
    placed.push({x,y,z,h:height,zone:name});accepted=true;break;
   }
   if(!accepted)reject('specimen skipped');
  }
  if(group.children.length)groups.push(group);
 }
 const parkMid=Math.round(((PARU*SEG+7.5)+(Z.start+mk(184))*SEG)*.5/SEG);
 put('San Antonio park',parkMid,[[-8,18,2.7],[-3,19,1.7],[1,17,2.15],[-5,43,1.95]],2412,true);
 put('Marin open field',Z.sq,[[-285,30,3],[-279,34,2.1],[-272,31,1.65],[-255,42,2.55]],4219);
 put('Richmond open field',Z.richmond,[[65,32,2.8],[73,35,1.8],[81,31,2.4],[97,36,1.65]],8275);
 // Commit only after every region has been evaluated successfully.
 for(const group of groups)scene.add(group);
 OBST.push(...pendingObstacles);
 return {groups,placed,rejected,mobile};
}
