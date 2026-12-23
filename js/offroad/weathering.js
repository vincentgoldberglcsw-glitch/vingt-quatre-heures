// Build 16: deterministic material wear, in model coordinates (never tied to world position).
// Existing maps, logos, paint colours and custom fibreglass normal shaders are retained.
const race = new Set(['k','o','lh','lhs','917','917k','917lh','f512','f512m','gt40','lm250','p904','p906','c9']);
const working = new Set(['cane','swing','greentruck','firetruck','d130','fury','landrover','lr','fire','sherp']);
export function wearProfile(key) {
  const k=String(key||'').toLowerCase();
  if(/^(f1|formula[-_ ]?1)/.test(k)) return {id:'formula',amount:.83};
  if(k==='cane')return {id:'haulage',amount:.87};
  if(k==='phantom')return {id:'phantom-age',amount:.72};
  if(k==='swing')return {id:'swing-service',amount:.83};
  if(race.has(k))return {id:'race',amount:.66};
  if(k==='t50')return {id:'modern-road',amount:.38};
  if(working.has(k))return {id:'service',amount:.58};
  return {id:'road',amount:.27};
}
// Body-specific paint condition. Rust-coloured staining and oxide are confined to the aged Superamerica paint, not racing composites or glass.
const f400PaintWear={rosso:.24,bordeaux:.38,navy:.48,verde:.61,avorio:.76,silver:1.0};
export function paintWear(p){return {id:'f400-'+p,amount:f400PaintWear[p]??.48,patina:true};}
const variants=new WeakMap();
export function weatherMaterial(src,profile,onClone) {
  if(!src || (!src.isMeshStandardMaterial&&!src.isMeshPhysicalMaterial) || src.transparent || src.transmission>0 || src.userData?.driver || (src.emissive?.getHex()>0&&src.emissiveIntensity>0) || src.userData?.vqhWear) return src;
  if(src.userData?.vqhF400Paint)profile=paintWear(src.userData.vqhF400Paint);
  if(profile.id==='phantom-age'&&src.userData?.vqhPhantomPaint)profile={id:'phantom-paint-patina',amount:.73,patina:true};
  if(profile.id==='swing-service'&&src.userData?.vqhSwingSteel)profile={id:'swing-steel',amount:.76,patina:true};
  let cache=variants.get(src);if(!cache){cache=new Map();variants.set(src,cache);}
  if(cache.has(profile.id))return cache.get(profile.id);
  const m=src.clone(), old=src.onBeforeCompile, key=src.customProgramCacheKey();
  if(m.isMeshPhysicalMaterial){m.clearcoat*=1-profile.amount*.18;m.clearcoatRoughness=Math.max(m.clearcoatRoughness,.04+profile.amount*.16);}
  m.userData.vqhWear=profile.id;
  const amount=profile.amount.toFixed(3), patina=profile.patina?1:0, raceWear=profile.id==='race'?1:0;
  m.onBeforeCompile=function(sh,renderer){
    old.call(this,sh,renderer);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vVqhWear;').replace('#include <begin_vertex>','#include <begin_vertex>\nvVqhWear = position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vVqhWear;
      float vqhHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
      float vqhNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(vqhHash(i),vqhHash(i+vec3(1,0,0)),f.x),mix(vqhHash(i+vec3(0,1,0)),vqhHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(vqhHash(i+vec3(0,0,1)),vqhHash(i+vec3(1,0,1)),f.x),mix(vqhHash(i+vec3(0,1,1)),vqhHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
    `).replace('#include <color_fragment>',`#include <color_fragment>
      vec3 vpw=vVqhWear; float wear=${amount};
      float vLow=1.-smoothstep(.12,.93,vpw.y);
      float vDust=vqhNoise(vpw*vec3(9.,16.,5.))* .65+vqhNoise(vpw*31.)*.35;
      float vSpray=smoothstep(.47,.80,vDust)*(.24+.76*vLow)*wear;
      float vStain=smoothstep(.48,.80,vqhNoise(vpw*vec3(11.,3.5,13.)))*wear*(.15+.50*vLow);
      float vChip=smoothstep(.94,.995,vqhHash(floor(vpw*vec3(170.,135.,170.))))*wear*(.12+.88*smoothstep(.35,1.65,abs(vpw.z)));
      float vRubber=smoothstep(.70,.93,vqhNoise(vpw*vec3(45.,24.,4.)))*wear*(.26+.74*vLow);
      float vFine=smoothstep(.83,.97,vqhNoise(vpw*vec3(240.,15.,100.)))*wear*.15;
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.68+vec3(.078,.064,.044),clamp(vSpray*.78+vStain*.56,0.,.7));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.060,.052),vChip*.48);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.31,vRubber*.64);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.83+vec3(.04),vFine);
      // Aged coachwork: large irregular oxidation, concentrated at lower edges and panel ends;
      // preserve recognizable paint, with pale oxide and darker rust-coloured staining in severe areas.
      float vAged=${patina}.0*wear;
      float vRace=${raceWear}.0*wear;
      float vPatch=vqhNoise(vpw*vec3(8.,12.,6.))*.68+vqhNoise(vpw*vec3(35.,43.,30.))*.32;
      float vEdge=clamp(vLow*.78+smoothstep(1.2,2.2,abs(vpw.z))*.35,0.,1.);
      float vOx=vAged*smoothstep(.42,.72,vPatch+vAged*.17)*(.35+.65*vEdge);
      float vRust=smoothstep(.44,1.,vAged)*smoothstep(.49,.76,vPatch+vEdge*.18)*(.3+.7*vEdge);
      float vScratch=smoothstep(.79,.94,vqhNoise(vpw*vec3(34.,180.,5.)))*(vAged*.65+vRace*.42);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.62+vec3(.12,.115,.104),vOx*.68);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.085,.027,.012),vec3(.36,.12,.035),vqhNoise(vpw*85.)),vRust*.87);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.22,.22),vScratch*.65);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.38,vRace*smoothstep(.48,.75,vPatch)*vEdge*.55);
    `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,max(roughnessFactor,.79),clamp(wear*.09+vSpray*.59+vStain*.40+vChip*.22+vOx*.65+vRust*.8+vRace*vEdge*.18,0.,.8));
    `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      metalnessFactor *= 1.-clamp(vOx*.65+vRust*.95,0.,.92);
    `);
  };
  m.customProgramCacheKey=()=>`${key}|vqh-wear16-${profile.id}`;
  cache.set(profile.id,m);if(onClone)onClone(src,m);return m;
}
export function applyWeathering(root,key,onClone){const p=wearProfile(key);root.traverseVisible(o=>{
  if(!o.isMesh || o.visible===false || !o.material)return;
  o.material=Array.isArray(o.material)?o.material.map(m=>weatherMaterial(m,p,onClone)):weatherMaterial(o.material,p,onClone);
});return p;}
