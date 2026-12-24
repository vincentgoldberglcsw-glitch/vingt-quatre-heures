import * as THREE from 'three';
// Opt-in asset contact sheet: render real meshes and material references from the current game.
// No new house geometry, no mockups, no changes to the running scene.
export function showHouseSheet(samples){
 const entries=[...samples].filter(([_,g])=>g.parent);if(!entries.length)throw Error('No built houses available');
 const panel=document.createElement('section');panel.style.cssText='position:fixed;inset:0;z-index:2147483647;overflow:auto;background:#e8e5df;color:#252520;padding:16px;font:15px system-ui;touch-action:pan-y';
 const header=document.createElement('h2');header.textContent='Alameda | residential texture pass A';panel.append(header);
 const note=document.createElement('p');note.textContent='Actual game meshes and materials · isolated review lighting · after pass only';panel.append(note);
 const close=document.createElement('button');close.textContent='Return to game';close.onclick=()=>panel.remove();panel.append(close);
 const sheet=document.createElement('canvas'),W=720,H=420,G=24;sheet.width=W*2+G*3;sheet.height=94+entries.length*(H+65)+G;const ctx=sheet.getContext('2d');
 ctx.fillStyle='#e8e5df';ctx.fillRect(0,0,sheet.width,sheet.height);ctx.fillStyle='#242420';ctx.font='bold 34px sans-serif';ctx.fillText('ALAMEDA — HOUSE TEXTURE PASS A',G,42);ctx.font='20px sans-serif';ctx.fillText('Actual game assets · front and oblique views · isolated lighting',G,72);
 sheet.style.cssText='display:block;width:100%;max-width:1488px;height:auto;margin-top:16px;';panel.append(sheet);document.body.append(panel);
 let renderer;const shots=[];
 try{
 renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'default'});renderer.setSize(W,H,false);renderer.setPixelRatio(1);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 for(const [i,[label,source]] of entries.entries()){
  const sc=new THREE.Scene();sc.background=new THREE.Color(0xbfc9c7);
  sc.add(new THREE.HemisphereLight(0xfff6e2,0x857e6a,2.1));const sun=new THREE.DirectionalLight(0xfff1d6,2.4);sun.position.set(-12,22,18);sc.add(sun);
  source.updateWorldMatrix(true,true);const inverse=source.matrixWorld.clone().invert(),root=new THREE.Group();
  source.traverse(o=>{if(!o.isMesh||!o.geometry||!o.material||!o.visible)return;const m=new THREE.Mesh(o.geometry,o.material);m.matrixAutoUpdate=false;m.matrix.multiplyMatrices(inverse,o.matrixWorld);root.add(m);});sc.add(root);root.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(root);const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()),s=Math.max(size.x,size.y,size.z,1);
  const base=new THREE.Mesh(new THREE.PlaneGeometry(s*5,s*5),new THREE.MeshStandardMaterial({color:0xa6a394,roughness:1}));base.rotation.x=-Math.PI/2;base.position.y=bounds.min.y-.04;sc.add(base);
  const y=94+i*(H+65);ctx.fillStyle='#242420';ctx.font='bold 25px sans-serif';ctx.fillText(String(i+1).padStart(2,'0')+'  '+label,G,y+28);
  for(const [j,angle] of [0,.70].entries()){
   const half=s*.72,cam=new THREE.OrthographicCamera(-half*W/H,half*W/H,half,-half,.1,s*12);
   cam.position.copy(center).add(new THREE.Vector3(Math.sin(angle)*s*2,s*.55,Math.cos(angle)*s*2));cam.lookAt(center);renderer.render(sc,cam);
   const x=G+j*(W+G);ctx.drawImage(renderer.domElement,x,y+40,W,H);
  }
  base.geometry.dispose();base.material.dispose();
 }
 const save=document.createElement('a');save.textContent='Save JPEG contact sheet';save.download='alameda-house-texture-pass-a.jpg';save.href=sheet.toDataURL('image/jpeg',.93);save.style.cssText='display:inline-block;margin:0 16px;color:#254d67;font-weight:bold';close.after(save);
 }catch(e){note.textContent='Rendering failed: '+e.message;console.error(e);}
 finally{if(renderer){renderer.dispose();renderer.forceContextLoss();}}
}
