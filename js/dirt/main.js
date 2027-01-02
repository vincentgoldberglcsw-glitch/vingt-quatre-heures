import {createEntranceSign} from './entrance-sign.js';
import {makeNeonDamage} from './neon-sign-damage.js';
import {sandstone, terrainMaps, desertLight, dressGround} from './desert.js';
import {boulder, ledge, rockMaterial} from './rocks.js';
import {makeWrecks} from './wrecks.js';
import {makeMillipedes, makeBurrows} from './crawlers.js';
import {dirt, development} from '../vehicle-access.js';
import {resolution, sizeInstrument} from '../resolution.js';
// Dylan's Off Road Track, stage 1: the Sherp and the Defender on a dirt loop. Kept apart from js/game.js.
// The scenery round the loop is in scenery.js.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {dressVehicle} from '../offroad/dress-core.js';
import {p917 as build917} from '../offroad/p917.js';
import {carabo as graveCarabo} from '../offroad/carabo-restart.js';
import {countachRestart as graveLP400} from '../offroad/lp400-restart.js';
import {boxer512 as graveBB} from '../offroad/studio-wedges.js';
import {DIRT_MODELS} from '../offroad/dirt-models.js';
import {makeTrack, noise, HALF, PIT, CLIFF, EDGE_X, EDGE_Z} from './track.js';
import {makeScenery} from './scenery.js';
import {makeDesk} from './desk.js';
import {makeShoe} from './shoe.js';
import {makeSwarms} from './swarm.js';
import {makePlayground} from './playground.js';
import {makePit} from './pit.js';
import {makeGiantScorpion, SCORPION} from './giant-scorpion.js';
import {gulp as gulpSound, spit as spitSound} from './gulp.js';
import {makeToxicFauna} from './toxic-fauna.js';
import {createWinged,poseWinged} from '../wildlife/avian.js';
import {createWinged as createReconstructedVulture,poseWinged as poseReconstructedVulture} from '../wildlife/black-vulture-review.js';
import {makeBurgerSystem,outsideVehicle} from './burger-cargo.js';
import {finalEncounters} from './final-encounters.js';
import {desertCloud} from './mushroom-cloud.js';
import {makeRedRock} from './redrock.js';
import {bigfootRider} from './bigfoot.js';
import {createRival} from './rival.js';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = (a, b) => a + Math.random() * (b - a);
const T=makeTrack(),baseGround=T.ground,parkingPads=[];
const ground=(x,z)=>{let y=baseGround(x,z);for(const p of parkingPads){const dx=x-p.x,dz=z-p.z,u=Math.abs(dx*p.cos-dz*p.sin),v=Math.abs(dx*p.sin+dz*p.cos);if(u>p.w+1||v>p.l+1)continue;const f=1-clamp(Math.max(u-p.w,v-p.l,0),0,1);y=Math.max(y,baseGround(x,z)+(p.top-baseGround(x,z))*f);}return y;};

const mobileDirt=matchMedia('(pointer: coarse)').matches||/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
const launchParams = new URLSearchParams(location.search);
const safeDirt = mobileDirt || launchParams.get('safe') === '1';
const directDirtDemo = safeDirt && launchParams.has('go');
const renderer = new THREE.WebGLRenderer({antialias: !safeDirt,powerPreference:safeDirt?'low-power':'high-performance',precision:safeDirt?'mediump':'highp'});
// Safari may return null for diagnostic logs, particularly after context loss.
const dirtGL=renderer.getContext();
for(const name of ['getProgramInfoLog','getShaderInfoLog']){
  const read=dirtGL[name].bind(dirtGL);
  try{dirtGL[name]=(...args)=>read(...args)??'';}catch(_){}
}
function dirtGraphicsFailure(){
  const url=new URL(location.href);
  if(url.searchParams.get('safe')!=='1'){url.searchParams.set('safe','1');location.replace(url.href);return;}
  const panel=document.getElementById('load')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'load'}));
  panel.style.cssText='position:fixed;inset:0;z-index:100;background:#1a120b;color:#fff0d2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;text-align:center;font:600 16px Arial';
  panel.textContent='Graphics stopped. Close other game tabs, then try again.';
  const retry=document.createElement('a');retry.href=location.href;retry.textContent='TRY AGAIN';retry.style.cssText='padding:14px 26px;background:#41301e;color:#fff0d2;border:1px solid #d4ab75;border-radius:5px;text-decoration:none';panel.appendChild(retry);
}
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();dirtGraphicsFailure();});
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = !safeDirt; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .1, 3000);
function resizeTrack() {
  const w = innerWidth, h = innerHeight;
  if (!w || !h) return;
  // Apply the new scale and viewport together so rotation never allocates an intermediate buffer.
  renderer.setDrawingBufferSize(w, h, Math.min(resolution(1.5),safeDirt?.75:1.5,safeDirt?Math.sqrt((launchParams.get('safe')==='1'?280000:420000)/Math.max(1,w*h)):Infinity));
  renderer.domElement.style.width = w + 'px';
  renderer.domElement.style.height = h + 'px';
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
resizeTrack();
addEventListener('resize', resizeTrack);
if(!safeDirt){const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();try{scene.environment=pmrem.fromScene(room,.04).texture;}finally{room.dispose();pmrem.dispose();}}
scene.environmentIntensity = .45;
// Alameda's clear daylight preset, with the sun facing the dirt course.
const SUNDIR = new THREE.Vector3(.5, .4, -.45).normalize();
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{sun:{value:SUNDIR},hz:{value:new THREE.Color()},zn:{value:new THREE.Color()},night:{value:0},cov:{value:.7},dayk:{value:1},fl:{value:0},dk:{value:0},drift:{value:0}},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 sun,hz,zn;uniform float night,cov,dayk,fl,dk,drift;
   float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.07+3.1;a*=.5;}return s;}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hz,zn,pow(y,.42));
   float s=max(dot(v,sun),0.);c+=vec3(1.,.87,.68)*(pow(s,6.)*.10+pow(s,60.)*.55+pow(s,1500.)*24.)*dayk*(1.-cov*.9);
   c+=step(.9945,h(floor(v.xz/(max(v.y,0.)+.25)*150.)))*night*(1.-cov)*smoothstep(0.,.15,v.y)*1.4;
   vec2 q=v.xz/(max(v.y,0.)+.19)*1.75+vec2(drift,drift*.4);
   vec2 warp=vec2(n(q*.73+vec2(12.,3.)),n(q*.69+vec2(-4.,9.)))-.5;
   q+=warp*.82;float cover=clamp(cov,0.,1.2);float edge=.63-cover*.27;
   float cl=fbm(q+vec2(2.,7.));float m=smoothstep(edge-.055,edge+.10,cl)*smoothstep(.005,.13,v.y);
   float toward=fbm(q+sun.xz*.30+vec2(2.,7.));float lit=clamp(.45+(cl-toward)*3.5,0.,1.);
   float thickness=smoothstep(edge,edge+.25,cl);float rim=(1.-thickness)*pow(s,8.)*m*dayk;
   vec3 shadow=mix(vec3(.29,.35,.43),vec3(.18,.20,.24),dk);
   vec3 bright=mix(vec3(.90,.94,1.02),vec3(1.13,1.04,.93),pow(s,5.)*.45);
   vec3 cc=mix(shadow,bright,clamp(lit*.78+(1.-thickness)*.36,0.,1.));
   cc=mix(cc,shadow,thickness*dk*.63)*mix(.09,1.,dayk);cc+=rim*vec3(.50,.35,.18);
   float high=fbm(v.xz/(max(v.y,0.)+.38)*4.2+vec2(-drift*.3,13.));
   c=mix(c,vec3(.79,.84,.91)*mix(.06,1.,dayk),smoothstep(.57,.78,high)*.22*smoothstep(.05,.35,v.y)*(1.-cover*.5));
   c=mix(c,cc,m*.95);
   c=pow(max(c,0.),vec3(.4545));   // the haze on the ground is drawn through the display curve: so is the sky, or the two never meet
   c+=fl*vec3(.75,.8,1.)*(.15+.45*m);gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(1500,32,16),skyMat);scene.add(sky);
const uSky = skyMat.uniforms, cloud = new THREE.Color(0xa9aaa6);
uSky.cov.value = .12;
uSky.hz.value.setHex(0xd6d4c6).lerp(cloud, .12 * .8);
uSky.zn.value.setHex(0x6f98bd).lerp(cloud, .12 * .55);
const HAZE = uSky.hz.value.clone().multiplyScalar(1 - .14 * .12).getHex();
scene.fog = new THREE.Fog(HAZE, 150, 1900);
renderer.toneMappingExposure = 1.08;
const hemi=new THREE.HemisphereLight(0xbcd3e2,0x6a6a44,1.1);scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 3.5 * 1.25);
sun.castShadow = !safeDirt; sun.shadow.mapSize.set(safeDirt?512:2048,safeDirt?512:2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06;
Object.assign(sun.shadow.camera, {left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 300}); scene.add(sun, sun.target);

// ---------- the ground ----------
let desertSurface;
{
  const {H, D, I, X0, Z0, CELL, NX, NZ} = T.grid, lane = new Float32Array(NX * NZ).fill(99), P = new Float32Array(NX * NZ * 3), C = new Float32Array(NX * NZ * 3), U = new Float32Array(NX * NZ * 2), road = new Float32Array(NX * NZ), idx = [];
  const sand = new THREE.Color(0xb58a66), pale = new THREE.Color(0xccab88), dirt = new THREE.Color(0xab7c58), rut = new THREE.Color(0x8d5b3a), rock = new THREE.Color(0x9a623f), wet = new THREE.Color(0x8a5c3c), c = new THREE.Color();
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const n = j * NX + i, x = X0 + i * CELL, z = Z0 + j * CELL, d = D[n];
    P.set([x, H[n], z], n * 3); U.set([x / 6, z / 6], n * 2);
    c.copy(sand).lerp(pale, noise(x / 42, z / 42)); c.multiplyScalar(.83+.24*noise(x/9,z/11)+.11*noise(x/2.8,z/3.1));
    const slope = i && j && i < NX - 1 && j < NZ - 1 ? Math.hypot(H[n + 1] - H[n - 1], H[n + NX] - H[n - NX]) / (2 * CELL) : 0;
    c.lerp(rock, clamp((slope - .23) * 1.5, 0, 1)); if(d>HALF+5){const wash=Math.abs(Math.sin((x+.42*z)/13+3*noise(x/51,z/48)));c.lerp(dirt,Math.pow(1-wash,5)*.31);c.multiplyScalar(.94+.08*Math.sin(H[n]*.82+noise(x/19,z/21)*2));}
    { const pr = Math.hypot(x - PIT.x, z - PIT.z), t = clamp(1 - pr / (PIT.R + 5), 0, 1);                       // the funnel: darker, damper sand in rings towards the mouth
      if (t > 0) { c.lerp(wet, Math.min(1, t * 1.1)); c.multiplyScalar((1 - .72 * clamp(1 - pr / (PIT.R * .6), 0, 1)) * (1 + .16 * Math.sin(pr * 2.1) * t)); } }
    if (d < HALF + 2) { const edge = clamp((HALF + 2 - d) / 2.5, 0, 1); const t = clamp(edge + .30 * (noise(x/3.8,z/4.6)-.5) * Math.sin(Math.PI*edge), 0, 1); c.lerp(dirt, t); c.lerp(rut, t * clamp(1 - Math.abs(Math.abs(d - 3.4) - 1.1) / 1.3, 0, 1) * (.55 + noise(x / 9, z / 9) * .45)); }
    road[n] = Math.max(clamp((HALF + 5.5 - d) / 4, 0, 1), clamp((PIT.R + 9 - Math.hypot(x - PIT.x, z - PIT.z)) / 6, 0, 1));
    if (d < HALF + 4) { const s = T.S[I[n]]; lane[n] = (x - s.x) * s.tz - (z - s.z) * s.tx; }   // metres left of the middle of the dirt, for the tyre tracks
    C.set([c.r, c.g, c.b], n * 3);
    if (i < NX - 1 && j < NZ - 1) idx.push(n, n + NX, n + 1, n + 1, n + NX, n + NX + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('road', new THREE.BufferAttribute(road, 1)); g.setAttribute('lane', new THREE.BufferAttribute(lane, 1)); g.setIndex(idx); g.computeVertexNormals();
  const tex = desertSurface = terrainMaps(mobileDirt);
  const m = new THREE.Mesh(g, dressGround(new THREE.MeshStandardMaterial({vertexColors: true, map: tex.albedo, bumpMap: tex.relief, bumpScale: .16, roughness: .99, envMapIntensity: .19}), tex)); m.receiveShadow = true; scene.add(m);
}
const looseStones = [];
// marker stakes down both edges, a chequered start line, and loose stones for a sense of speed
{
  const dummy = new THREE.Object3D(), put = (mesh, k, x, y, z, ry = 0, s = 1) => { dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); mesh.setMatrixAt(k, dummy.matrix); };
  const n = Math.floor(T.N / 9), stakes = [0xb5271c, 0xf0ead8].map(col => new THREE.InstancedMesh(new THREE.BoxGeometry(.14, 1, .14), new THREE.MeshStandardMaterial({color: col, roughness: .8}), n));
  for (let k = 0; k < n; k++) { const s = T.S[k * 9]; stakes.forEach((m, side) => { const o = (side ? -1 : 1) * (HALF + .6), x = s.x + s.tz * o, z = s.z - s.tx * o; put(m, k, x, ground(x, z) + .5, z, Math.atan2(s.tx, s.tz)); }); }
  stakes.forEach(m => { m.castShadow = true; scene.add(m); });
  const pebbleGeo=boulder(71,{detail:2,planes:7,sharp:18,beds:2,squash:.66});pebbleGeo.scale(.5,.5,.5);const stones = new THREE.InstancedMesh(pebbleGeo, new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:false,envMapIntensity:.18}), 1400);
  for (let k = 0; k < 1400;) { const x = R(-215, 215), z = R(-165, 165); if (T.dist(x, z) < HALF + 3) continue; const y = ground(x,z)+.08, ry = R(0,6), scale = Math.random() < .04 ? R(2,4.5) : R(.25,1.1);
    looseStones.push({mesh:stones, i:k, x,y,z,ry, s:scale, radius:.45*scale});
    put(stones,k++,x,y,z,ry,scale); }
  stones.castShadow = stones.receiveShadow = true; scene.add(stones);
  const s = T.S[0], sq = 1.5, a = new THREE.InstancedMesh(new THREE.PlaneGeometry(sq, sq).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({color: 0xf2eee0, polygonOffset: true, polygonOffsetFactor: -4}), 24), b = a.clone(); b.material = new THREE.MeshStandardMaterial({color: 0x1b1714, polygonOffset: true, polygonOffsetFactor: -4}); b.instanceMatrix = a.instanceMatrix.clone();
  let na = 0, nb = 0;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { const o = -HALF + sq / 2 + i * sq, f = (j - .5) * sq, x = s.x + s.tz * o + s.tx * f, z = s.z - s.tx * o + s.tz * f, m = (i + j) % 2 ? a : b; put(m, m === a ? na++ : nb++, x, ground(x, z) + .09, z, Math.atan2(s.tx, s.tz)); }
  a.count = na; b.count = nb; scene.add(a, b);
}

// ---------- dust ----------
const PUFFS = [];
{
  // Billowing puffs: soft, lumpy clouds rather than a small blurred disc, in four shapes so they never repeat side by side.
  const shapes=[0,1,2,3].map(v=>{const n=128,cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),im=x.createImageData(n,n);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n*2-1,w=j/n*2-1,r=Math.hypot(u,w),a=Math.atan2(w,u),f=.5*noise(u*2.6+v*9+20,w*2.6+20)+.3*noise(u*6+v*5+40,w*6+40)+.2*noise(u*13+60,w*13+v*7+60),edge=.62+.30*noise(Math.cos(a)*1.7+v*4+9,Math.sin(a)*1.7+9),o=Math.max(0,1-r/edge),k=(j*n+i)*4,l=205+90*(f-.5)-45*w;
      im.data.set([l,l,l,255*Math.min(1,Math.pow(o,.55)*(.55+1.3*f))*Math.min(1,(1-r)*6>0?(1-r)*6:0)],k);}
    x.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;});

  for (let i = 0; i < (safeDirt?120:680); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: shapes[i % 4], rotation: i * 2.4, color: 0xd2aa78, transparent: true, depthWrite: false, opacity: 0})); s.visible = false; s.userData = {life: 0, max: 1, vx: 0, vy: 0, vz: 0, size: 1, o: 0}; scene.add(s); PUFFS.push(s); }
}
let puffAt = 0, impactShake=0, progressiveDamage=true, blastCount=0;
const blastRock=boulder(91,{detail:2,planes:6,sharp:26,beds:2,fresh:.5}),blastRockMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});
const blastLight=new THREE.PointLight(0xffa14b,0,28,2);scene.add(blastLight);let blastFlash=0;
const LOOSE = [], UP = new THREE.Vector3(0, 1, 0), tq = new THREE.Quaternion(), tv = new THREE.Vector3();   // pieces that come off a vehicle (below)
function puff(x, y, z, vx, vz, size, life, o, col) { const s = PUFFS[puffAt++ % PUFFS.length], u = s.userData; s.position.set(x, y, z); s.material.color.setHex(col || 0xd2aa78); Object.assign(u, {life, max: life, vx, vy: R(.6, 2), vz, size, o}); s.visible = true; }
function dust(dt) { for (const s of PUFFS) { if (!s.visible) continue; const u = s.userData; u.life -= dt; if (u.life <= 0) { s.visible = false; continue; } const k = 1 - u.life / u.max; s.position.x += u.vx * dt; s.position.y += u.vy * dt; s.position.z += u.vz * dt; s.scale.setScalar(u.size * (.6 + k * 2.6)); s.material.opacity = u.o * (1 - k) * Math.min(1, k * 8) * clamp((s.position.distanceTo(camera.position) - .8 - s.scale.x * .3) / 4, 0, 1); } }   // thins out round the lens, so a chase view sees the car through its own dust

// ---------- scenery ----------
const redRockKit=sandstone(scene,T,safeDirt,desertSurface);
const updateLight=desertLight(scene,T,sun,hemi,uSky,SUNDIR);
const scenery = makeScenery(scene, T, {sunDir: SUNDIR, haze: HAZE, looseStones, onHit: (o, v) => {if(o.boulder&&!o.gravel&&!o.bugs){o.bugs=1;if(Math.random()<.4)swarms.burst(o.x,o.z);}if(o.blast)canisterBlast(o.blast);if(o.rockDust)rockDust(o);if(v)bump(v);}});
const wrecks=makeWrecks(scene,ground,{puff,bump:v=>bump(v)});
function rockDust(o){for(let i=0;i<16;i++)puff(o.x+R(-1,1)*o.s,o.y+R(0,.8)*o.s,o.z+R(-1,1)*o.s,R(-3,3),R(-3,3),R(.8,1.9),R(.7,1.7),.42,0xb98a66);}
updateLight.attachCollisions?.(scenery);
const toxicFauna=makeToxicFauna(scene,T,scenery);
// Reuse the exact Realm I corbeaux preset and articulated feather rig.
const vultures=[],vultureScavenge={x:0,z:0,weight:0};
function spawnVultures(p){if(vultures.length)return;for(let i=0;i<6;i++){let rig,model=p,pose=poseWinged;try{if(launchParams.get('vulture')!=='legacy'&&p.body.style==='black_vulture'){model={...p,body:{...p.body,vultureLOD:safeDirt?'low':'high'}};rig=createReconstructedVulture(model);pose=poseReconstructedVulture;}}catch(e){console.warn('Vulture reconstruction fallback',e);}if(!rig){model=p;rig=createWinged(p);}const center=T.S[Math.floor(T.N*(i<3?.33:.69))];scene.add(rig.group);vultures.push({rig,p:model,pose,center,phase:i*2.39996,period:23+i*1.7,age:0});}}
fetch(new URL('../../assets/wildlife/presets/BIRD_R1_CorbeauxVulture_10.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('vulture preset');return r.json();}).then(spawnVultures).catch(e=>{
  console.warn('Using embedded Realm I vulture preset',e);spawnVultures({body:{length:.65,height:.53,width:.27,tailLength:.16,headReach:.25,legFraction:.3,coat:'26282b',light:'646469',accent:'171719',style:'black_vulture',winged:true,wingspan:1.48},rigTuning:{jointLimitsDeg:{shoulder:85}}});
});
function flyVultures(dt,t){
  // A recent fallen crawler draws the roaming flock; the cemetery trio keeps its original film.
  let fallen=null,nearest=65;const roam=vultures[3]?.center;
  if(mode==='drive'&&roam&&!cemeteryFilm)for(const c of scenery.crawlers||[]){if(!(c.crushed>0)||!Number.isFinite(c.deadX)||!Number.isFinite(c.deadZ))continue;const d=Math.hypot(c.deadX-roam.x,c.deadZ-roam.z);if(d<nearest){nearest=d;fallen=c;}}
  const sw=1-Math.exp(-Math.min(.05,dt)*1.8);
  if(fallen){if(vultureScavenge.weight<.01){vultureScavenge.x=fallen.deadX;vultureScavenge.z=fallen.deadZ;}vultureScavenge.x+=(fallen.deadX-vultureScavenge.x)*sw;vultureScavenge.z+=(fallen.deadZ-vultureScavenge.z)*sw;}
  vultureScavenge.weight+=((fallen?1:0)-vultureScavenge.weight)*sw;
  for(const [i,v] of vultures.entries()){v.age+=dt;const q=v.rig.group;
    const grave=encounters.cemeteryScene,near=i<3;
    if(near){const shot=cemeteryFilm?.t??-1,r=grave.ridge,dx=grave.grave.x-r.x,dz=grave.grave.z-r.z,len=Math.hypot(dx,dz)||1,off=(i-1)*1.16,px=r.x+dz/len*off,pz=r.z-dx/len*off,perch=cemeteryFilm?{x:px,z:pz,y:Math.max(ground(px,pz)+.1,r.y-Math.abs(off)*.10)}:grave.perches[i%grave.perches.length],dist=Math.hypot(P.x-perch.x,P.z-perch.z),rest=(!perch.rig||perch.rig.root.visible)&&(shot>=0?shot<5.4:mode==='desk'||dist>11)&&(shot>=0||v.age%28<19);
      if(rest){q.position.set(perch.x,perch.y,perch.z);q.rotation.set(0,Math.atan2(grave.grave.x-perch.x,grave.grave.z-perch.z)+(cemeteryFilm?[-.34,.12,.46][i]:0),0);v.pose(v.rig,{flying:false,height:0,state:'Perched',blend:0,phase:i*.12,time:t},v.p,dt);continue;}
      v.center=grave.grave;
      if(shot>=5.4&&shot<9.0){const u=Math.min(1,(shot-5.4)/3.6),a=i*1.9;const x=perch.x+(grave.grave.x-perch.x)*u+Math.sin(a)*u*11,z=perch.z+(grave.grave.z-perch.z)*u+Math.cos(a)*u*11,y=Math.max(ground(x,z)+.8,perch.y+u*11);q.position.set(x,y,z);q.rotation.set(0,Math.atan2(grave.grave.x-perch.x,grave.grave.z-perch.z)+.25*i,-.15);v.pose(v.rig,{flying:true,height:10,state:'Flight',blend:0,flightPhase:shot*8+i,phase:shot,time:t},v.p,dt);continue;}
    }
    // Outside the locked cemetery cinematic, each trio shares a circling thermal and
    // descends as a loose flock, with phase offsets and height stagger to keep wings apart.
    const flock=i<3?0:1,slot=i%3,period=28+flock*5,cycle=(v.age+flock*8)%period,low=cycle>period-6,blend=low?Math.sin(Math.PI*(cycle-period+6)/6)**2:0;
    const a=v.age*.29+slot*Math.PI*2/3+flock*.9,rad=25+2*Math.sin(v.phase),sc=flock?vultureScavenge.weight:0,tx=P.x+(vultureScavenge.x-P.x)*sc,tz=P.z+(vultureScavenge.z-P.z)*sc,cx=v.center.x+(tx-v.center.x)*blend*.75,cz=v.center.z+(tz-v.center.z)*blend*.75;
    const x=cx+Math.cos(a)*rad*(1-blend*.67),z=cz+Math.sin(a)*rad*(1-blend*.67),y=ground(x,z)+3+(18+2*slot)*(1-blend)+slot*.55+Math.sin(a*2)*.7;
    const yaw=Math.atan2(-Math.sin(a),Math.cos(a));const safe=outsideVehicle(P,car,x,z,v.p.body.wingspan*.55,y);q.position.set(safe.x,y,safe.z);q.rotation.set(-.17*Math.sin(cycle*1.1)*blend,yaw,-.30*(1-blend)+.16*Math.sin(a*3),'YXZ');
    v.flightPhase=(v.flightPhase||0)+dt*(low?7:.9);
    v.pose(v.rig,{flying:true,height:20,state:'Flight',blend:0,flightPhase:v.flightPhase,phase:v.age,time:t},v.p,dt);
  }
}

// ---------- vehicles ----------
// top in m/s (the owner's figures: Sherp 120 mph, Defender 150 mph); acc and grip in m/s2; lift lets the body ride over its wheels
const VEHICLES = [
  // Speed Vegas, vehicle 01 of the owner's storyboard. Quick, soft and long-legged over the jumps; a provisional tune, not a measured one.
  {key: 'trophy', name: 'SPEED VEGAS · TROPHY TRUCK', top: 62.6, acc: 21, grip: 17, turn: 1.6, skid: false, spring: 46, damp: 5.4, pitch: 1.7, sqmax: .30, low: .42, travel: 2.1, v12: 1, exh: [[-.4, .74, -2.5], [.4, .74, -2.5]],
    paints: [['BLACK / GOLD', {base: '#e9b220'}]]},
  // The Beast, vehicle 04, unlimited class: more engine than Speed Vegas, looser at the back. Also a provisional tune.
  {key: 'beast', name: 'THE BEAST · UNLIMITED RACER', top: 67, acc: 24, grip: 15.5, turn: 1.65, skid: false, spring: 46, damp: 5.0, pitch: 1.9, sqmax: .32, low: .36, travel: 2.1, v12: 1, exh: [[-.4, .74, -2.5], [.4, .74, -2.5]],
    paints: [['CHARCOAL / ACID GREEN', {base: '#2c3134'}]]},
  // The two storyboard buggies, vehicles 02 and 03, on one tube frame. The Baja buggy is light and turns in hard; the sand rail has more push and, on paddles, less side grip. Provisional tunes.
  {key: 'baja', name: 'BAJA BUGGY', top: 53.6, acc: 20, grip: 17.5, turn: 1.85, skid: false, spring: 52, damp: 5.6, pitch: 1.7, sqmax: .30, low: .42, travel: 1.7, exh: [[-.3, .9, -2.2], [.3, .9, -2.2]],
    paints: [['DESERT YELLOW', {base: '#f0b81c'}]]},
  {key: 'rail', name: 'SAND RAIL', top: 55.9, acc: 23, grip: 14.5, turn: 1.95, skid: false, spring: 48, damp: 5.0, pitch: 2.0, sqmax: .32, low: .34, travel: 1.7, exh: [[-.3, .9, -2.2], [.3, .9, -2.2]],
    paints: [['ORANGE / WHITE', {base: '#db5117'}]]},
  {key: 'sherp', name: 'SHERP N 1200', top: 53.65, acc: 17, grip: 17, turn: 1.9, skid: true, low: .46, exh: [[.55, 1.35, -1.9]], spring: 75, damp: 6.5, pitch: 1.5,
    paints: [['MATTE BLACK', {base: '#34363a'}], ['YELLOW', {base: '#e8b52a'}], ['OLIVE', {base: '#5e6438'}], ['ORANGE', {base: '#e0602a'}]]},
  {key: 'd130', name: 'LAND ROVER DEFENDER 130', top: 67.06, acc: 16, grip: 16, turn: 1.5, skid: false, spring: 62, damp: 6.5, pitch: 1.2, low: .5, exh: [[-.55, .45, -2.9]], ws: 1.2, ww: 1.5, lift: .3, travel: 1.7,
    paints: [['CONISTON GREEN', {mp: 'green'}], ['ARIZONA SAND', {mp: 'sand'}], ['ALPINE WHITE', {mp: 'white'}]]},
  {key: 'lm002', name: 'LAMBORGHINI LM002', top: 58, acc: 18, grip: 18, turn: 1.55, skid: false, spring: 88, damp: 9.5, pitch: 1.15, low: .6, v12: 1, exh: [[-.5, .38, -2.6], [.5, .38, -2.6]],
    paints: [['DESERT WHITE', {base: '#e8e0c6'}], ['ROSSO', {base: '#b3201a'}], ['BRONZE', {mp: 'bronze'}], ['BLACK', {mp: 'black'}], ['OLD SAND (MATT)', {mp: 'aged'}]]},
  // Meyers Manx: ~1,350 lb, 95-105 mph, tail-happy and nimble (owner's spec sheet, 2026-12-15)
  {key: 'manx', name: 'MEYERS MANX', top: 45.5, acc: 20, grip: 15, turn: 2.0, skid: false, spring: 70, damp: 5.5, pitch: 1.55, low: .5, travel: 1.4, exh: [[-.62, .43, -1.62]],
    paints: [["DYLAN’S LIVERY", {mp: 'dylan'}], ['TANGERINE METAL-FLAKE', {mp: 'tangerine'}], ['YELLOW', {mp: 'yellow'}], ['LIME METAL-FLAKE', {mp: 'lime'}], ['BLUE', {mp: 'blue'}], ['PURPLE', {mp: 'purple'}], ['ORANGE', {mp: 'orange'}], ['LEFT ON THE BEACH (MATT)', {mp: 'aged'}]]},
  // Existing photo-based model, new driving rig. Handling is provisional, not a measured specification.
  {key:'firetruck',name:'LAND ROVER · CHESHIRE FIRE BRIGADE',top:27,acc:5.5,grip:8,turn:1.25,skid:false,spring:70,damp:8,pitch:1.15,low:.48,exh:[[.48,.42,-2.55]],paints:[['CHESHIRE FIRE BRIGADE RED',{base:'#c4130c'}]]},
  // JMD 728: provisional heavy commercial road-vehicle driving tune, not verified factory data.
  {key:'greentruck',name:'VINTAGE GREEN TRANSPORT · JMD 728',top:22,acc:3.4,grip:6.2,turn:.86,skid:false,spring:82,damp:12,pitch:.80,low:.52,travel:.60,exh:[[.73,.54,-1.02]],paints:[['GREEN / SILVER',{base:'#225b39'}]]},
  {key:'cane',name:'SUGARCANE HAULAGE TRUCK · MODEL TEST',top:19,acc:1.5,grip:5.1,turn:.65,skid:false,spring:88,damp:14,pitch:.65,low:.38,travel:.38,exh:[[.9,.75,1.8]],paints:[['FADED WHITE / RED',{base:'#8f2a21'}]]},
  {key:'fury',name:'1971 PLYMOUTH FURY POLICE · MODEL TEST',top:52.78,acc:4.5,grip:7.6,turn:.94,skid:false,spring:63,damp:9,pitch:1.2,low:.50,travel:.55,exh:[[.75,.31,-2.5],[-.75,.31,-2.5]],paints:[['5 PCT FOREST GREEN',{base:'#1b3b2b'}]]},
  // Hummer H1 wagon, lifted on mud tyres: heavy, wide and sure-footed (owner 2026-12-19)
  {key: 'h1', name: 'HUMMER H1 WAGON', top: 49, acc: 15, grip: 18, turn: 1.4, skid: false, spring: 90, damp: 9, pitch: 1.1, low: .55, travel: 1.7, lift: .1, exh: [[-.45, .6, -2.5]],
    paints: [['SAND-SILVER', {mp: 'sand'}], ['MILITARY GREEN', {mp: 'green'}], ['BLACK', {mp: 'black'}], ['WHITE', {mp: 'white'}], ['ORANGE', {mp: 'orange'}]]},
  // Provisional driving tunes for the four added vehicles: they have not been measured (owner 2026-12-20).
  {key: 'lr', name: 'LAND ROVER SERIES I · 80 INCH', top: 33, acc: 10, grip: 12, turn: 1.45, skid: false, spring: 62, damp: 6.5, pitch: 1.25, low: .5, travel: 1.5, exh: [[-.4, .4, -1.75]],
    paints: [['BRONZE GREEN', {mp: 'green'}], ['POPPY RED', {mp: 'red'}], ['LIGHT GREY', {mp: 'grey'}]]},
  {key: 'gulf', name: 'GULF · JW AUTOMOTIVE TRANSPORTER', top: 24, acc: 3.4, grip: 6, turn: .72, skid: false, spring: 90, damp: 13, pitch: .7, low: .42, travel: .5, exh: [[.9, .6, -4.6]],
    paints: [['GULF BLUE / ORANGE', {base: '#7fb7d9'}]]},
  {key: 'dump', name: 'GREEN TIPPER · DUMP TRUCK', top: 23, acc: 3.8, grip: 6.4, turn: .9, skid: false, spring: 80, damp: 11, pitch: .85, low: .5, travel: .6, exh: [[.8, .6, -2.2]],
    paints: [['GREEN', {base: '#4a6b3a'}]]},
  {key: 'gas', name: 'GAS CYLINDER DELIVERY TRUCK', top: 29, acc: 3.2, grip: 6, turn: .8, skid: false, spring: 85, damp: 12, pitch: .8, low: .48, travel: .55, exh: [[.9, .6, -3.5]],
    paints: [['WHITE / GALVANISED', {base: '#e4e4de'}]]},
  // Owner-approved R05; provisional game handling, no changes to other vehicles.
  {key:'scg',name:'SCG BOOT',top:48,acc:16,grip:16,turn:1.65,skid:false,spring:74,damp:7,pitch:1.45,low:.52,travel:1.35,exh:[[-.65,1.24,-2.23],[.65,1.24,-2.23]],paints:[['RED / BLACK',{base:'#b91d19'}]]}];
// The trucks (owner 2026-12-20): plenty of engine for the hills and the jumps, loose and wobbly on soft springs, thick black smoke,
// and the sugarcane load spills on a hard landing. Everything here is a provisional tune, not a measured figure.
const TRUCK = {greentruck: {top: 34}, cane: {top: 30}, gulf: {top: 31}, dump: {top: 36}, gas: {top: 33}, firetruck: {top: 32}};
for (const v of VEHICLES) if (TRUCK[v.key]) Object.assign(v, {truck: 1, acc: 11, grip: 9.5, turn: 1.1, spring: 26, damp: 2.4, pitch: 2.6, wob: 2.4, sqmax: .42, travel: 1.5, smoke: 1}, TRUCK[v.key]);
// What Dylan offers at the desk. Each button in offroad.html names its vehicle (data-key), so a label can never point at another truck.
const CHOICES = [...document.querySelectorAll('#desk .row button')].map(b => VEHICLES.findIndex(v => v.key === b.dataset.key));
let hiGear = false;
function setGear(on) { hiGear = on;
  const touchGear = document.querySelector('#tc [data-t="KeyG"]');
  if (touchGear) touchGear.textContent = on ? 'HIGH' : 'LOW';
  const b = document.getElementById('gear'); if (b) { b.setAttribute('aria-pressed', String(on)); b.querySelector('em').textContent = on ? 'ON' : 'OFF'; } }
let vi = 0, pi = VEHICLES.map(v=>v.key==='sherp'?1:0), car = null;
const burgers=makeBurgerSystem(scene,ground);
const released917=[];
function clear917(){for(const a of released917)scene.remove(a.root);released917.length=0;}
function load917(D){
  const C=dressVehicle('k',{build:build917,paint:()=> 'gulf',lamp:[.7,.35,2]}, {},{shine(){},casual:true});
  const root=new THREE.Group(), wheels=C.wheels.map(w=>{const p=new THREE.Group();p.position.copy(w.at);p.add(w.node);root.add(p);return {p,r:w.r};});
  C.seat(false);root.add(C.root);root.position.set(0,1.15,-2.95);D.root.add(root);
  return {root,wheels,t:-1,done:false,vy:0};
}
function transporterTick(dt){
  const a=car?.gulfCargo;
  if(a&&a.t>=0&&!a.done){
    a.t+=dt;car.D.openTransporter(clamp(a.t/.55,0,1),clamp((a.t-.45)/.5,0,1));
    if(a.t>1.0){
      const roll=Math.min(8.0,(a.t-1)*4.6),z=-2.95-roll;
      a.root.position.z=z;const rear=z-1.24,front=z+1.06;
      const rampHeight=q=>1.15*clamp((q+8.45)/3.08,0,1);
      const yr=rampHeight(rear),yf=rampHeight(front);
      a.root.position.y=(yr+yf)*.5;a.root.rotation.x=-Math.atan2(yf-yr,2.30);
      for(const w of a.wheels)w.p.rotation.x-=4.6*dt/w.r;
      if(roll>=8){scene.attach(a.root);a.done=true;
        a.vx=P.vx-Math.sin(P.h)*5.5;a.vz=P.vz-Math.cos(P.h)*5.5;a.h=P.h;a.vy=0;released917.push(a);}
    }
  }
  for(const b of released917){
    const sp=Math.hypot(b.vx,b.vz);if(sp<.08&&b.rest)continue;
    b.root.position.x+=b.vx*dt;b.root.position.z+=b.vz*dt;
    const x=b.root.position.x,z=b.root.position.z,fx=Math.sin(b.h),fz=Math.cos(b.h);
    const rear=ground(x-fx*1.24,z-fz*1.24),front=ground(x+fx*1.06,z+fz*1.06),gy=(rear+front)*.5+.03;
    b.vy-=18*dt;b.root.position.y+=b.vy*dt;
    if(b.root.position.y<=gy){b.root.position.y=gy;b.vy=0;b.rest=true;b.root.rotation.set(-Math.atan2(front-rear,2.3),b.h,0,'YXZ');const k=Math.exp(-1.15*dt);b.vx*=k;b.vz*=k;}
    for(const w of b.wheels)w.p.rotation.x+=(b.vx*fx+b.vz*fz)*dt/w.r;
  }
}
let houseShot=0;
const houseCaption=document.createElement('div');houseCaption.textContent='DYLAN: “WHAT THE HECK!”';
houseCaption.style.cssText='display:none;position:fixed;bottom:19%;left:0;right:0;text-align:center;font:bold 18px Arial;color:#fff1d5;text-shadow:0 2px 5px #000;z-index:5;pointer-events:none';document.body.append(houseCaption);
function houseReaction(dt){
  if(!sw&&desk.smash(P,car,fling)){houseShot=3.8;impactShake=Math.max(impactShake,1.1);P.vx*=.58;P.vz*=.58;for(let i=0;i<14;i++)puff(desk.position.x+R(-2.5,2.5),desk.position.y+R(.2,2.1),desk.position.z+R(-1.7,1.7),R(-4,4),R(-4,4),R(.7,1.6),R(.9,2),.5,0xb59a7c);
    try{const voice=new SpeechSynthesisUtterance('What the heck!');voice.pitch=1.35;voice.rate=1.0;window.speechSynthesis.speak(voice);}catch{}
  }
  houseShot=desk.reactionTick(dt,P);
  houseCaption.style.display=houseShot>1.0&&houseShot<3.55?'block':'none';
}
function houseCamera(){
  if(houseShot<=0)return;
  const blend=clamp(Math.min((3.8-houseShot)/.35,houseShot/.65),0,1),h=desk.hostWorld(),target=h.clone().lerp(new THREE.Vector3(P.x,P.y+.9,P.z),.5);
  const d=Math.hypot(P.x-h.x,P.z-h.z),fx=Math.sin(P.h),fz=Math.cos(P.h),r=Math.max(10,d*.7+7);
  const eye=target.clone().add(new THREE.Vector3(fz*r-fx*5,Math.max(4,d*.22),-fx*r-fz*5));
  eye.y=Math.max(eye.y,ground(eye.x,eye.z)+1.5);
  const q=camera.quaternion.clone();camera.position.lerp(eye,blend);camera.up.set(0,1,0);camera.lookAt(target);camera.quaternion.copy(q.slerp(camera.quaternion,blend));camera.fov=lerp(camera.fov,66,blend);camera.updateProjectionMatrix();
}
function makeRig(index,seated,food=true) {
  const V = VEHICLES[index], [pname, opt] = V.paints[pi[index]], D = dressVehicle(V.key, DIRT_MODELS[V.key], opt, {shine() {}, casual: true, dirtDamage:true});
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.add(D.root);
  const wheels = D.wheels.map(w => { const pivot = new THREE.Group(), spin = new THREE.Group(); const ws = V.ws || 1, at = w.at.clone(); at.y *= ws; at.x += Math.sign(at.x) * (V.ws ? .06 : 0); pivot.position.copy(at); if (V.ws) spin.scale.set(V.ww, ws, ws); spin.add(w.node); pivot.add(spin); root.add(pivot); return {pivot, spin, at, front: w.front, r: w.r * ws}; });
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  D.seat(seated); scene.add(root); body.position.y=V.lift||0;const burgerLoad=food&&V.key==='greentruck'?burgers.load(D.root):null;
  root.updateMatrixWorld(true); const bounds = new THREE.Box3().setFromObject(D.root), front = Math.max(1.15, bounds.max.z);   // the nose, for the bonnet and bumper views
  return {V,D,root,body,wheels,burgerLoad,inside:false,front,length:front-bounds.min.z,collisionHalf:(bounds.max.z-bounds.min.z)*.5,collisionCenter:(bounds.max.z+bounds.min.z)*.5,collisionWidth:Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))+.12,collisionHeight:bounds.max.y+.3,camY:Math.max(1.75,bounds.max.y+.55+(V.lift||0)),pname};
}
function buildCar(keepDebris=false){if(!keepDebris){clearLoose();burgers.clear();clear917();}if(car)scene.remove(car.root);car=makeRig(vi,true);if(car.V.key==='gulf')car.gulfCargo=load917(car.D);$('veh').textContent=car.V.name+' · '+car.pname;}

// ---------- driving ----------
const P = {x: 0, z: 0, y: 0, h: 0, vx: 0, vz: 0, vy: 0, air: 0, steer: 0, pitch: 0, roll: 0, vp: 0, vr: 0, sq: 0, vsq: 0, stuck: 0};
let first = true;
function place(k) { P.dustBounce=false;pitLocked=false; P.stuck = 0; lastK = k; const s = T.S[k]; Object.assign(P, {x: s.x, z: s.z, y: ground(s.x, s.z), h: Math.atan2(s.tx, s.tz), vx: 0, vz: 0, vy: 0, air: 0, steer: 0, pitch: 0, roll: 0, vp: 0, vr: 0, sq: 0, vsq: 0}); first = true; }
function recoverRoad(){const k0=T.nearest(P.x,P.z),r=Math.max(2,car.collisionHalf||2,car.collisionWidth||1)+.75;let best=-1;for(let j=0;j<100;j+=2){for(const sign of [1,-1]){const k=(k0+sign*j+T.N)%T.N,s=T.S[k];if(Math.hypot(s.x-PIT.x,s.z-PIT.z)>PIT.R*1.65+5&&scenery.free(s.x,s.z,r)){best=k;break;}}if(best>=0)break;}if(best<0)best=lastK;const s=T.S[best],rev=Math.sin(P.h)*s.tx+Math.cos(P.h)*s.tz<0;place(best);if(rev)P.h+=Math.PI;P.anchorX=P.x;P.anchorZ=P.z;say('BACK ON TRACK');}
const keys = {};
let sensitivity=1;
try {const saved=Number(localStorage.getItem('vqh-sens'));if(saved>=.1 && saved<=1)sensitivity=saved;} catch {}
function adjustSteering(step){
  sensitivity=clamp(Math.round((sensitivity+step)*10)/10,.1,1);
  try { localStorage.setItem('vqh-sens',sensitivity); } catch {}
  say('STEERING '+Math.round(sensitivity*100)+'%');
}
const auto = {on: false};   // drives itself round, for testing: window.__dirt.auto.on=true
function input() {
  if (auto.on) {
    const k = T.nearest(P.x, P.z), s = T.S[(k + 14) % T.N], want = Math.atan2(s.x - P.x, s.z - P.z), e = Math.atan2(Math.sin(want - P.h), Math.cos(want - P.h));
    auto.t = Math.hypot(P.vx, P.vz) < 1.2 ? (auto.t || 0) + 1 / 120 : 0; auto.n = (auto.n || 0) + (auto.t > 1 && auto.t < 1.01 ? 1 : 0);   // stuck for a second: back away, wheel turned the other way
    if (auto.t > 1 && auto.t < 3.4) return {st: -clamp(e * 2.4, -1, 1), gas: 0, brk: 1, rev: 0};
    return {st: clamp(e * 2.4, -1, 1), gas: Math.hypot(P.vx, P.vz) < (auto.v || 22) ? 1 : 0, brk: 0, rev: 0};
  }
  if (mode === 'desk' || sw) return {st: 0, gas: 0, brk: 0, rev: 0};
  const T_ = window.TOUCH;
  return {st: sensitivity * (T_ && T_.active ? T_.st : (keys.ArrowLeft || keys.KeyA ? 1 : 0) - (keys.ArrowRight || keys.KeyD ? 1 : 0)),
    gas: keys.ArrowUp || keys.KeyW ? 1 : 0, brk: keys.ArrowDown || keys.KeyS || keys.Space ? 1 : 0, rev: keys.KeyX ? 1 : 0};
}
const GRAV = 22;                              // heavier than life, so a jump is short and lands hard
// the sand-pit: swallowed, then back on the dirt where you left off
let sw = null, lastK = 0, lastTick = 0, pitCaptures=0, pitLocked=false;
const pitExitK=T.nearest(-27,-42);
const fade = document.createElement('div'); fade.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:4;transition:opacity .7s'; document.body.appendChild(fade);
// owner 2026-12-27: he chews, thinks better of it, and spits you out: high into the air, tumbling, and down on the dirt beyond the pit
const SPIT_AT=2.5;
function swallowStep(dt) {
  sw.t += dt; const floor = ground(PIT.x, PIT.z);
  if (sw.t < SPIT_AT) { const k = Math.min(1, dt * 2.4), up = sw.t > 1.9 ? (sw.t - 1.9) * 3 : 0;
    P.x += (PIT.x - P.x) * k; P.z += (PIT.z - P.z) * k; P.vx = P.vz = P.vy = 0; P.air = 0; P.h += dt * 1.8; P.steer = 0;
    P.y += (floor + .9 - Math.max(0, sw.t - .9) * 7 - P.y) * Math.min(1, dt * 2.6); if (up) P.x += Math.sin(sw.t * 60) * .06 * up;
    if (Math.random() < dt * 40) puff(P.x + R(-2, 2), floor + .8, P.z + R(-2, 2), R(-3, 3), R(-3, 3), R(1.5, 3 + up * 3), R(.9, 1.6), .45); return; }
  if (!sw.fly) { const s = T.S[pitExitK]; sw.fly = 1; sw.u = 0; sw.y0 = floor + .4; const y1 = ground(s.x, s.z); sw.vy = Math.sqrt(2 * GRAV * (Math.max(y1, sw.y0) + 22 - sw.y0));   /* always 22 m clear of the rim, however deep the pit */ sw.D = (sw.vy + Math.sqrt(sw.vy * sw.vy + 2 * GRAV * (sw.y0 - y1))) / GRAV; sw.x0 = PIT.x; sw.z0 = PIT.z; sw.x1 = s.x; sw.z1 = s.z; sw.y1 = y1; sw.h0 = P.h; sw.h1 = Math.atan2(s.tx, s.tz); while (sw.h1 < sw.h0 + 3) sw.h1 += Math.PI * 2;
    spitSound(AC, thump); say('SPAT OUT!'); for (let i = 0; i < 70; i++) { const a = R(0, 6.28), v = R(1, 9); puff(PIT.x + Math.cos(a) * R(0, 3), floor + 1, PIT.z + Math.sin(a) * R(0, 3), Math.cos(a) * v, Math.sin(a) * v, R(6, 24), R(1, 2.4), .7); } }
  sw.u = Math.min(sw.D, sw.u + dt); const u = sw.u, k = u / sw.D, e = k * k * (3 - 2 * k);
  P.x = sw.x0 + (sw.x1 - sw.x0) * k; P.z = sw.z0 + (sw.z1 - sw.z0) * k; P.y = sw.y0 + sw.vy * u - GRAV * u * u / 2; P.h = sw.h0 + (sw.h1 - sw.h0) * e; P.air = 1; P.steer = 0;
  sw.p = -Math.PI * 4 * e; sw.r = Math.sin(k * Math.PI) * Math.sin(u * 3.1) * .9;   // two full somersaults, level again by the time he lands
  if (Math.random() < dt * 30 * (1 - k)) puff(P.x + R(-1, 1), P.y - .4, P.z + R(-1, 1), R(-1, 1), R(-1, 1), R(-2, 1), R(.8, 1.5), .6);
  if (u >= sw.D) { const s = T.S[pitExitK]; sw = null; place(pitExitK); P.y += .5; P.air = 1; P.vy = -7; P.vx = s.tx * 11; P.vz = s.tz * 11; thump(1.5); for (let i = 0; i < 26; i++) { const a = R(0, 6.28), v = R(3, 8); puff(P.x + Math.cos(a), P.y, P.z + Math.sin(a), Math.cos(a) * v, Math.sin(a) * v, R(.5, 3), R(1, 1.8), .6); } }
}
function swallow() {
  if (sw) return; pitCaptures++; pitLocked=false; sw = {t: 0}; gulpSound(AC, thump);
}
// The chassis rides on the average of the ground beneath it, so ripples smaller than the vehicle are taken by the wheels, not the whole car.
function rideHeight(x,z,fx,fz){let h=0;for(const a of [-1.7,0,1.7])for(const b of [-.9,.9])h+=ground(x+fx*a+fz*b,z+fz*a-fx*b);h/=6;return Math.max(h,ground(x,z)-.35);}
function step(dt) {
  if (sw) { swallowStep(dt); return; }
  const V = car.V, I = input(), fx = Math.sin(P.h), fz = Math.cos(P.h);
  let f = P.vx * fx + P.vz * fz, l = P.vx * fz - P.vz * fx;                     // forward and sideways (left) speed
  P.steer += (I.st - P.steer) * Math.min(1, dt * 8);
  const off = T.dist(P.x, P.z) > HALF + 1;
  if (!P.air) {
    const slope = (ground(P.x + fx * 1.5, P.z + fz * 1.5) - ground(P.x - fx * 1.5, P.z - fz * 1.5)) / 3;
    let a = 0;
    // trucks get a bit more pull (owner 2026-12-20); HIGH GEAR (G) doubles the top speed of any vehicle and adds power to get there
    const severity=progressiveDamage?Math.min(1,Math.max(0,((car.hardHits||0)-6)/8)):0;
    const pull = V.acc * (V.acc < 6 ? 1.45 : 1) * (hiGear ? 1.6 : 1)*(1-.38*severity), top = V.top * (hiGear ? 2 : 1)*(1-.28*severity);
    if (I.gas) a += pull * (1 - clamp(f / (top * (off ? .6 : 1)), 0, 1) ** 2);
    if (I.brk) { if (f > .5) a -= 17; else a -= f > -9 ? V.acc * .6 : 0; }        // brake, then back up
    if (I.rev && f > -9) a -= V.acc * .7;
    a -= 14 * clamp(slope, -.7, .7) * .27 * (V.truck ? .12 : 1);                                       // strong enough to climb the big incline without bogging down
    f += a * dt;
    f -= (.35 + f * f * .0009 + (off ? .8 : 0)) * Math.sign(f) * dt;
    if (!I.gas && !I.brk && !I.rev && Math.abs(f) < .5 && Math.abs(slope) < .12) f = 0;
    // the Sherp skid-steers, so it can turn on the spot; the Defender needs to be rolling
    const roll = V.skid ? (f < -1 ? -1 : 1) : clamp(f / 7, -1, 1), want = P.steer * V.turn * roll / (1 + Math.abs(f) / (V.skid ? 34 : 30));
    const hard = Math.min(1, V.grip / Math.max(1, Math.abs(want * f)));
    P.h += want * (.45 + .55 * hard) * dt;
    if(severity&&Math.abs(f)>2){P.h+=(car.damageSide*.19+Math.sin(performance.now()*.012)*.14)*severity*dt*Math.min(1,Math.abs(f)/10);}
    // the tyres take the sideways speed away, but only so fast: go in too hot and it slides
    const slide = P.vx * Math.cos(P.h) - P.vz * Math.sin(P.h);
    f = P.vx * Math.sin(P.h) + P.vz * Math.cos(P.h) + (f - (P.vx * fx + P.vz * fz));
    l = Math.sign(slide) * Math.max(0, Math.abs(slide) - V.grip * (off ? .88 : 1) * dt) * Math.exp(-1.6 * dt);
    const gx = Math.sin(P.h), gz = Math.cos(P.h); P.vx = gx * f + gz * l; P.vz = gz * f - gx * l;
  }
  P.x += P.vx * dt; P.z += P.vz * dt;
  const e = Math.hypot(P.x / EDGE_X, P.z / EDGE_Z);                                   // the far edge of the basin: it takes away only the speed that is carrying you out
  if (e > 1) { P.x /= e; P.z /= e; let nx = P.x / (EDGE_X * EDGE_X), nz = P.z / (EDGE_Z * EDGE_Z); const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl; const out = P.vx * nx + P.vz * nz; if (out > 0) { P.vx -= nx * out * 1.35; P.vz -= nz * out * 1.35; if(out>1.5&&performance.now()>(P.fenceCooldown||0)){P.fenceCooldown=performance.now()+650;scenery.fenceShock?.(P.x,P.z,nx,nz);fenceBuzz();bump(Math.min(.8,out*.05));say('ELECTRIC FENCE');} } }
  // the sand slides towards the mouth of the pit; a vehicle near the rim has the power to climb out, one in the throat does not
  { const mx = P.x - PIT.x, mz = P.z - PIT.z, md = Math.hypot(mx, mz) || 1;
    if(md<PIT.R && P.y<ground(P.x,P.z)+2.8){if(!pitLocked){pitLocked=true;say('SINKING SAND');} }
    if(pitLocked){const nx=-mx/md,nz=-mz/md,spd=Math.min(19,7+(PIT.R-md)*.9),a=1-Math.exp(-dt*4.8);P.vx+=(nx*spd-P.vx)*a;P.vz+=(nz*spd-P.vz)*a;P.h+=Math.atan2(Math.sin(Math.atan2(nx,nz)-P.h),Math.cos(Math.atan2(nx,nz)-P.h))*dt*2;P.stuck=0;if(Math.random()<dt*40)puff(P.x+R(-1,1),ground(P.x,P.z)+.3,P.z+R(-1,1),R(-2,2),R(-2,2),R(1,2),R(.5,1.2),.6);if(md<PIT.mouth+1.2){swallow();return;}}
    else if(md<PIT.R*1.65){const pull=52*(1-md/(PIT.R*1.65))*dt;P.vx-=mx/md*pull;P.vz-=mz/md*pull;}
    if(md<PIT.mouth&&P.y<ground(P.x,P.z)+2.8){swallow();return;} }
  if (!(++lastTick % 24) && T.dist(P.x, P.z) < HALF && Math.hypot(P.x - PIT.x, P.z - PIT.z) > PIT.R + 4) lastK = T.nearest(P.x, P.z);

  scenery.collide(P, car); wrecks.collide(P, car);
  if(entranceDamage&&!sw)entranceDamage.collide(P,car,dt);
  houseReaction(dt); // fixed-step impact detection, including high-speed contacts

  // Time actual displacement, not wheel speed: opposing contacts can leave the engine running in place.
  const pulling = !!I.gas !== !!(I.rev || I.brk);
  if(!pulling||pitLocked||encounters.cliffPull){P.stuck=0;P.anchorX=P.x;P.anchorZ=P.z;}
  else if(!Number.isFinite(P.anchorX)||Math.hypot(P.x-P.anchorX,P.z-P.anchorZ)>1.05){P.anchorX=P.x;P.anchorZ=P.z;P.stuck=0;}
  else if(!P.air||Math.abs(P.y-ground(P.x,P.z))<.8){P.stuck+=dt;if(P.stuck>1.6){recoverRoad();return;}}
  else if(P.air>4&&Math.hypot(P.vx,P.vz)<1){recoverRoad();return;}

  // height: follow the ground, and fly off a crest when it drops away faster than the vehicle can fall
  const gy = rideHeight(P.x, P.z, fx, fz), speed = Math.hypot(P.vx, P.vz);
  if (first) { P.y = gy; P.vy = 0; }
  else if (P.air) {
    P.vy -= GRAV * dt; P.y += P.vy * dt; P.air += dt;
    if (P.y <= gy) { const hit = clamp(-P.vy - 2, 0, 16); P.y = gy; P.vy = 0; if (P.air > .18) { P.vsq -= hit * .22 * (car.V.truck ? 2 : 1); damageImpact(hit,true); if(hit>6){impactShake=Math.max(impactShake,hit*.13);for(let j=0;j<8;j++){const m=new THREE.Mesh(blastRock,blastRockMat),r=R(.05,.16);m.scale.setScalar(r);m.position.set(P.x+R(-1.3,1.3),gy+.2,P.z+R(-1.3,1.3));scene.add(m);LOOSE.push({m,rad:r,flat:false,vx:R(-5,5),vy:R(2,7),vz:R(-5,5),wx:R(-5,5),wy:R(-5,5),wz:R(-5,5),rest:0,bounces:0});}while(LOOSE.length>260)dropLoose(LOOSE.shift());} thump(hit / 10); for (let i = 0; i < 6; i++) puff(P.x + R(-2, 2), gy + .3, P.z + R(-2, 2), R(-3, 3), R(-3, 3), R(1, 1.8), R(.6, 1.1), .38); } P.air = 0; if(P.dustBounce){P.dustBounce=false;P.air=.025;P.vy=Math.min(6,hit*.45);P.y=gy+.08;} }
  } else {
    const vg = (gy - P.y) / dt;
    const soon = .16;                                                          // little ripples are soaked up by the springs: only a real drop lets go of the ground
    if (speed > 11 && ground(P.x + P.vx * soon, P.z + P.vz * soon) < P.y + P.vy * soon - GRAV * soon * soon / 2 - .42) { P.air = dt; P.vy -= GRAV * dt; P.y += P.vy * dt; } else { P.vy = clamp(vg, -25, 14); P.y = gy; }
  }
}

const dustWheelCenter=new THREE.Vector3();
function pose(dt, t) {
  const V = car.V, fx = Math.sin(P.h), fz = Math.cos(P.h), speed = P.vx * fx + P.vz * fz;
  // the ground under each wheel, in the vehicle's frame
  const at = car.wheels.map(w => ground(P.x + fx * w.at.z + fz * w.at.x, P.z + fz * w.at.z - fx * w.at.x));
  let zf = 0, zb = 0, f = 0, b = 0, lf = 0, rt = 0, zz = 0, xx = 0, nf=0, nb=0;
  car.wheels.forEach((w, i) => { if (w.at.z > 0) { f += at[i]; zf += w.at.z; nf++; } else { b += at[i]; zb += w.at.z; nb++; } if (w.at.x > 0) lf += at[i]; else rt += at[i]; zz += Math.abs(w.at.z); xx += Math.abs(w.at.x); });
  const n = car.wheels.length / 2, wb = zf / nf - zb / nb, tw = 2 * xx / car.wheels.length;
  let tp = -Math.atan((f / nf - b / nb) / wb), tr = Math.atan((lf - rt) / n / tw);
  if (P.air > .12) { tp = clamp(-Math.atan2(P.vy, Math.max(8, Math.abs(speed))) * .5, -.3, .3); tr = 0; }
  if (first) { P.pitch = tp; P.roll = tr; }
  const soft = P.air > .12 ? 3 : 8;
  P.pitch += (tp - P.pitch) * Math.min(1, dt * soft); P.roll += (tr - P.roll) * Math.min(1, dt * soft);
  // the body bobs, squats and leans on its springs over the wheels
  P.vsq += (-P.sq * V.spring - P.vsq * V.damp * 1.5 + (P.air ? 0 : (noise(P.x * .7, P.z * .7) - .5) * Math.min(Math.abs(speed), 30) * .11 * V.pitch)) * dt; P.sq = clamp(P.sq + P.vsq * dt, -(V.sqmax || .22), V.sqmax || .22);
  car.root.position.set(P.x, P.y, P.z); car.root.rotation.set(P.pitch, P.h, P.roll, 'YXZ'); if (sw && sw.fly) car.root.rotation.set(sw.p, P.h, sw.r, 'YXZ');
  car.body.position.y = P.sq + (V.lift || 0); car.body.rotation.set(P.vsq * .012 * V.pitch, 0, clamp(P.steer * speed * .0022, -.06, .06) * V.pitch + (V.wob ? Math.sin(t * 2.7) * .03 * V.wob * clamp(Math.abs(speed) / 14, 0, 1) : 0));
  const wreckLevel=progressiveDamage?Math.min(1,Math.max(0,((car.hardHits||0)-6)/8)):0;
  if(wreckLevel>0){
    const side=car.damageSide||1,moving=Math.min(1,Math.abs(speed)/8);
    car.body.position.y-=.10*wreckLevel;
    car.body.rotation.z+=side*.15*wreckLevel+Math.sin(t*11)*.12*wreckLevel*moving;
    car.body.rotation.x+=Math.sin(t*7)*.045*wreckLevel*moving;
    if(Math.random()<dt*14*wreckLevel){puff(P.x+fx*car.front*.4,P.y+Math.max(.6,car.collisionHeight*.55),P.z+fz*car.front*.4,R(-.4,.4),R(-.4,.4),R(.8,1.6),R(.5,1.1),.42*wreckLevel,0x46423b);}
  }
  // Match the actual chassis transform (YXZ), not the average terrain height.
  // Suspension displacement is local Y; its world vertical projection includes both tilts.
  const cp = Math.cos(P.pitch), sp = Math.sin(P.pitch), sr = Math.sin(P.roll);
  const vertical = Math.max(.25, cp * Math.cos(P.roll));
  car.wheels.forEach((w, i) => {
    // Keep the original wheel mounts, travel limits and airborne droop.
    const plane = P.y - sp * w.at.z + cp * sr * w.at.x;
    const limit = .25 * (V.travel || 1);
    const travel = P.air > .12 ? -.16 : clamp((at[i] - plane) / vertical, -limit, limit);
    w.pivot.position.y = w.at.y + travel;
    w.pivot.rotation.y = (!V.skid && w.front ? P.steer * .5 / (1 + Math.abs(speed) / 30) : 0)+(wreckLevel&&i===0?.17*wreckLevel*Math.sin(t*10):0);
    w.pivot.rotation.z=wreckLevel&&i===0?(car.damageSide||1)*.26*wreckLevel+Math.sin(t*13)*.09*wreckLevel:0;
    w.spin.rotation.x += (speed + (V.skid ? -Math.sign(w.at.x) * P.steer * 4 : 0)) / w.r * dt;
  });
  car.D.tail.emissiveIntensity = keys.ArrowDown || keys.Space || keys.KeyS ? 5 : 1.4;
  // Dust follows the loaded, trailing tyres, not fixed offsets beneath the chassis.
  const s = Math.hypot(P.vx, P.vz);
  if (!P.air && s > 2.5) {
    const dx=P.vx/s,dz=P.vz/s,reverse=speed<-.5,side=clamp(P.vx*fz-P.vz*fx,-14,14);
    for(const w of car.wheels){
      if((reverse?w.at.z<=0:w.at.z>=0)||Math.random()>=dt*Math.min(mobileDirt?32:48,s*2.1))continue;
      dustWheelCenter.copy(w.pivot.position).applyQuaternion(car.root.quaternion).add(car.root.position);
      const cx=dustWheelCenter.x,cz=dustWheelCenter.z;
      const gap=dustWheelCenter.y-w.r-ground(cx,cz);
      if(!Number.isFinite(gap)||gap>Math.max(.18,w.r*.18))continue;
      const x=cx-dx*.35,z=cz-dz*.35,off=T.dist(x,z)>HALF+1,y=ground(x,z);
      const out=Math.sign(w.at.x)*R(.2,1)*Math.min(4.2,s*.2),lx=fz*out,lz=-fx*out;   // thrown outward as well as back, so it stands either side of the car
      puff(x,y+.14,z,dx*s*.10+lx+fz*side*.10+R(-.7,.7),dz*s*.10+lz-fx*side*.10+R(-.7,.7),R(1.1,2)*(off?1.25:1),R(mobileDirt?1.4:1.5,mobileDirt?2.5:2.8),clamp(s/30,.16,.62),off?0xe6bd90:0xdcaa78);
      // Roost: clods and sand flung up and back off the tyre, more when it is sliding. Then the wake: big soft banks that hang over the track.
      const slip=Math.abs(side);
      if(s>8&&Math.random()<.22+.05*slip){puff(x,y+.3,z,-dx*s*.22+fz*side*.3+R(-1,1),-dz*s*.22-fx*side*.3+R(-1,1),R(.5,.9),R(.6,1.1),.8,0xb5794a);PUFFS[(puffAt-1)%PUFFS.length].userData.vy=R(2,4.5);}
      if(s>10&&Math.random()<(mobileDirt?.10:.24)){puff(x+lx*.5,y+.9,z+lz*.5,dx*s*.16+lx*1.1+R(-.8,.8),dz*s*.16+lz*1.1+R(-.8,.8),R(2.6,4.4),R(3,5),clamp((s+slip*2)/62,.16,.42),0xeccaa0);}
    }
  }
  // exhaust: a little light grey-blue smoke from the pipe, more under throttle
  { const ex = car.V.exh || [[.5, .5, -2.3]], gas = keys.ArrowUp || keys.KeyW || auto.on ? 1 : 0;
    const sm = V.smoke || 0;   // the trucks burn thick black diesel smoke
    if (Math.random() < dt * (7 + gas * 14) * (1 + sm * 3)) for (const [ex_, ey, ez] of ex) { const x = P.x + fx * ez + fz * ex_, z = P.z + fz * ez - fx * ex_; puff(x, P.y + ey, z, -fx * (1 + gas * 2) + R(-.3, .3), -fz * (1 + gas * 2) + R(-.3, .3), R(.35, .6) * (1 + gas * .6) * (1 + sm * .9), R(mobileDirt?.7:.85, mobileDirt?1.3:1.55) * (1 + sm * .5), Math.min(.6, (.1 + gas * .13) * (1 + sm * 1.8)), sm ? 0x2b2d30 : 0xaab3bd); } }
}

// ---------- camera ----------
// The Alameda game's seven views, in the same order on C: close chase, far chase, cockpit, driver, bonnet, bumper, orbit.
const CAMS = ['CLOSE CHASE', 'WIDE CHASE', 'COCKPIT', '', 'BONNET', '', 'CINEMATIC ORBIT'];
let cam = 0, camH = 0, orbA = 0; const look = new THREE.Vector3(), tmp = new THREE.Vector3(), lerp = (a, b, t) => a + (b - a) * t;
const toast = document.createElement('div');
toast.style.cssText = 'position:fixed;left:0;right:0;top:64px;text-align:center;z-index:3;pointer-events:none;font:700 15px "Franklin Gothic Medium","Arial Narrow",Arial,sans-serif;letter-spacing:.22em;color:#f6efdc;text-shadow:0 1px 4px #000,0 0 10px rgba(0,0,0,.6);opacity:0;transition:opacity .35s';
document.body.appendChild(toast); let toastT = 0;
function say(t) { toast.textContent = t; toast.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => toast.style.opacity = 0, 900); }
function view(dt) {
  if(sw&&sw.fly){/* follow him up: from beside the pit, looking up, then swinging round to where he comes down */const k=sw.u/sw.D,dx=sw.x1-sw.x0,dz=sw.z1-sw.z0,l=Math.hypot(dx,dz)||1,q=k*k*(3-2*k),sx=dz/l*(17+6*Math.sin(k*Math.PI)),sz=-dx/l*(17+6*Math.sin(k*Math.PI)),x=lerp(sw.x0,sw.x1,q*.92)+sx,z=lerp(sw.z0,sw.z1,q*.92)+sz;tmp.set(x,Math.max(ground(x,z)+2.2,sw.y0+3+(P.y-sw.y0)*.42),z);if(!sw.cam){sw.cam=1;sw.cp=camera.position.clone();sw.cl=new THREE.Vector3(P.x,P.y+.7,P.z);}sw.cp.lerp(tmp,1-Math.exp(-dt*3.2));camera.position.copy(sw.cp);sw.cl.lerp(tmp.set(P.x,P.y+.5,P.z),1-Math.exp(-dt*11));camera.up.set(0,1,0);camera.lookAt(sw.cl);camera.fov=52;camera.updateProjectionMatrix();return;}
  if(sw){const a=sw.t*.35,x=PIT.x+Math.sin(a)*Math.max(7,15-sw.t*2),z=PIT.z+Math.cos(a)*Math.max(7,15-sw.t*2);camera.position.set(x,Math.max(ground(x,z)+1.4,P.y+7),z);camera.up.set(0,1,0);camera.lookAt(P.x,P.y+.7,P.z);camera.fov=57;camera.updateProjectionMatrix();return;}
  if(car.D.cabGone&&(cam===2||cam===3))cam=1;
  const inside = cam === 2 || cam === 3, driver = cam === 3;
  car.D.view(inside, P.steer * 1.5);
  if (first) camH = P.h;
  const s = Math.hypot(P.vx, P.vz), speedK = clamp(s / 105, 0, 1);
  const time = performance.now() / 1000;
  camH += Math.atan2(Math.sin(P.h - camH), Math.cos(P.h - camH)) * Math.min(1, dt * 4.5);
  const fx = Math.sin(P.h), fz = Math.cos(P.h), ck = car.D.cockpit;
  if (inside) {
    const eye = ck.eye; car.root.updateMatrixWorld(true);
    camera.position.copy(car.body.localToWorld(tmp.set(eye[0], eye[1] + (driver ? .035 : 0), eye[2] + (driver ? .19 : 0))));
    camera.fov = driver ? Math.max(55, ck.fov - 10) : ck.fov; camera.up.set(0, 1, 0).applyQuaternion(car.root.quaternion);
    camera.position.y += Math.sin(time * 37) * .004 * s / 60;
    const target = ck.look || [eye[0], eye[1] - 4.5, 30];
    car.body.localToWorld(look.set(target[0] + P.steer * (ck.look ? .3 : 3), target[1], target[2]));
  } else if (cam === 4 || cam === 5) {   // bonnet and bumper: sized to the actual vehicle
    const hood = cam === 4, cab = ['cane', 'greentruck', 'firetruck', 'd130', 'sherp', 'h1', 'lr', 'gulf', 'dump', 'gas'].includes(car.V.key), hgt = hood ? ck.hood || Math.max(.58, ck.eye[1] * (cab ? .79 : .82)) : .34, fr = car.front;
    car.root.updateMatrixWorld(true); camera.up.set(0, 1, 0);
    camera.position.copy(car.body.localToWorld(tmp.set(0, hgt, hood ? fr * (cab ? .83 : .54) : fr + .14)));
    camera.fov = lerp(hood ? 64 : 69, hood ? 74 : 83, speedK);
    camera.position.y += Math.sin(time * 31) * .003 * s / 60;
    car.body.localToWorld(look.set(-P.steer * .5, hgt - (hood ? .6 : .22), fr + 34));
  } else if (cam === 6) {   // orbit: the camera sweeps slowly all the way round the vehicle, rising and falling
    orbA += dt * .35; const r = Math.max(8.2, car.length * 2), a = P.h + Math.PI + orbA, x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r;
    camera.up.set(0, 1, 0); camera.position.set(x, Math.max(P.y + 2.6 + Math.sin(orbA * .5) * 1.3, ground(x, z) + 1.2), z);
    camera.fov = lerp(camera.fov, 50, .1); look.set(P.x + fx * 1.5, P.y + .7, P.z + fz * 1.5);
  } else {
    const far = cam === 1, back = Math.max(far ? 10.2 : 6.1, car.length * (far ? 1.65 : 1.42));
    const up = far ? Math.max(3, car.camY) : car.camY, ahead = far ? 4 : 9;
    const slope = P.air ? 0 : -Math.sin(P.pitch);
    const x = P.x - Math.sin(camH) * back, z = P.z - Math.cos(camH) * back;
    const y = P.y + up - slope * 7.4 + Math.sin(time * 31) * .008 * s / 60;
    camera.position.set(x, Math.max(y, ground(x, z) + 1.2), z);
    camera.fov = far ? lerp(58, 68, speedK) : lerp(56, 74, speedK);
    camera.up.set(0, 1, 0);
    look.set(P.x + fx * ahead, P.y + car.camY * .42 + slope * 9, P.z + fz * ahead);
  }
  if(impactShake>0){const a=impactShake;camera.position.x+=Math.sin(time*48)*a*.16;camera.position.y+=Math.sin(time*63)*a*.11;impactShake=Math.max(0,impactShake-dt*3);}
  camera.lookAt(look); camera.updateProjectionMatrix();
  sun.target.position.set(P.x, P.y, P.z); sun.position.copy(sun.target.position).addScaledVector(SUNDIR, 120);
  if (window.__cam) { camera.position.set(...window.__cam.p); camera.lookAt(...window.__cam.t); }   // test hook: fixed camera
}

// the hot sun dazzles when you drive towards it
const flare = document.createElement('div'), ahead = new THREE.Vector3(), sunAt = new THREE.Vector3();
flare.style.cssText = 'position:fixed;left:0;top:0;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;pointer-events:none;z-index:2;mix-blend-mode:screen;background:radial-gradient(circle,rgba(255,244,214,.85) 0,rgba(255,214,150,.38) 7%,rgba(255,190,110,.13) 22%,rgba(255,180,100,0) 48%)';
document.body.appendChild(flare);
function glare() {
  camera.updateMatrixWorld(); camera.getWorldDirection(ahead);
  const k = uSky.dayk.value * clamp((ahead.dot(SUNDIR) - .3) / .55, 0, 1); flare.style.opacity = k.toFixed(3); if (!k) return;
  sunAt.copy(camera.position).addScaledVector(SUNDIR, 100).project(camera);
  flare.style.transform = 'translate(' + ((sunAt.x + 1) / 2 * innerWidth).toFixed(0) + 'px,' + ((1 - sunAt.y) / 2 * innerHeight).toFixed(0) + 'px)';
}

// ---------- sound ----------
let AC = null, eng = null;
let paused = false; const pauseEl = document.createElement('div');
pauseEl.style.cssText = 'position:fixed;inset:0;z-index:4;display:none;align-items:center;justify-content:center;flex-direction:column;gap:8px;background:rgba(10,6,3,.35);color:#f6efdc;font:700 44px "Franklin Gothic Medium","Arial Narrow",Arial,sans-serif;letter-spacing:.3em;text-shadow:0 2px 12px #000;pointer-events:none';
pauseEl.innerHTML = 'PAUSE<small style="font-size:14px;letter-spacing:.2em;opacity:.85">P / PAUSE TO RESUME</small>'; document.body.appendChild(pauseEl);
function setPause(on) { if (mode !== 'drive') on = false; paused = on; pauseEl.style.display = on ? 'flex' : 'none'; if (AC) on ? AC.suspend() : AC.resume(); }
function startSound() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    const g = AC.createGain(), lp = AC.createBiquadFilter(); g.gain.value = 0; lp.type = 'lowpass'; lp.connect(g); g.connect(AC.destination);
    const o = ['sawtooth', 'square'].map((type, i) => { const q = AC.createOscillator(); q.type = type; q.frequency.value = 40; const a = AC.createGain(); a.gain.value = i ? .5 : 1; q.connect(a); a.connect(lp); q.start(); return q; });
    const sub = AC.createOscillator(), sg = AC.createGain(); sub.type = 'sine'; sub.frequency.value = 30; sg.gain.value = 1.6; sub.connect(sg); sg.connect(lp); sub.start(); o.push(sub); eng = {g, lp, o};
  } catch (e) { AC = null; }
}
function sound(gas) {
  if (!eng) return;
  if (mode === 'desk' || sw || cemeteryFilm) { eng.g.gain.setTargetAtTime(.0, AC.currentTime, .15); return; }
  const s = Math.hypot(P.vx, P.vz), low = car.V.low || .55, gear = Math.min(4, s / 14 | 0), rev = .25 + (s - gear * 14) / 14 * .75, f = (38 + rev * 62 + gear * 6) * low + (P.air && gas ? 40 : 0), t = AC.currentTime;
  eng.o[0].frequency.setTargetAtTime(f, t, .08); eng.o[1].frequency.setTargetAtTime(f * (car.V.v12 ? 1.5 : .502), t, .08); eng.o[2].frequency.setTargetAtTime(f * (car.V.v12 ? .5 : 1), t, .08);
  eng.lp.frequency.setTargetAtTime(130 + rev * 260 + gas * 240 + (car.V.v12 ? 120 : 0), t, .1); eng.g.gain.setTargetAtTime(.06 + gas * .045, t, .1);
}
function fenceBuzz(){if(!AC||AC.state!=='running')return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(115,t);o.frequency.linearRampToValueAtTime(68,t+.28);g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.001,t+.34);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.36);}
function thump(v) {
  if (!AC || v <= .05) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(30, t + .25);
  g.gain.setValueAtTime(Math.min(.5, v * .4), t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .32);
}
document.addEventListener('visibilitychange', () => { if (AC) (document.hidden || paused) ? AC.suspend() : AC.resume(); });

// ---------- keys and the loop ----------
addEventListener('keydown', e => {
  if (e.target?.tagName === 'SELECT') return;
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if(mapBig&&['Escape','KeyP','KeyM'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)closeMap();return;} if(mapBig)return;
  startSound(); if(cemeteryFilm){if(e.code==='Escape'||e.code==='Space'){e.preventDefault();endCemeteryFilm();}return;} keys[e.code] = true; if (e.repeat) return;
  if (mode === 'desk') {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') move(-1); else if (e.code === 'ArrowRight' || e.code === 'KeyD') move(1);
    else if (e.code === 'Digit1' || e.code === 'Numpad1') start(0); else if (e.code === 'Digit2' || e.code === 'Numpad2') start(1); else if (e.code === 'Digit3' || e.code === 'Numpad3') start(2); else if (e.code === 'Digit4' || e.code === 'Numpad4') start(3); else if (e.code === 'Digit5' || e.code === 'Numpad5') start(4);
    else if (e.code === 'Enter' || e.code === 'Space') start(sel); else if (e.code === 'Escape') location.href = './';
    return;
  }
  if(e.code==='BracketLeft'||e.code==='BracketRight')adjustSteering(e.code==='BracketLeft'?-.1:.1);
  else if (e.code === 'KeyV') toDesk();
  else if (e.code === 'KeyK') { pi[vi] = (pi[vi] + 1) % car.V.paints.length; buildCar(); }
  else if (e.code === 'KeyC' && !paused) { cam = ({0:1,1:2,2:4,4:6,6:0})[cam] ?? 0; say(CAMS[cam]); }
  else if (e.code === 'KeyP') setPause(!paused);
  else if(e.code==='KeyJ')setDamageMode(!progressiveDamage);
  else if(e.code==='KeyL')setRival(!rivalOn);
  else if (e.code === 'KeyG') { setGear(!hiGear); say(hiGear ? 'HIGH GEAR' : 'LOW GEAR'); }
  else if (e.code === 'KeyR') {if(!sw&&!pitLocked)recoverRoad();}
  else if (e.code === 'Escape') location.href = './';
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
addEventListener('pointerdown', startSound);
window.VQH = {state: 'desk', home: false};   // js/touch.js shows the phone controls only while 'race'

// ---------- Dylan's desk: which vehicle would you like? ----------
const desk = makeDesk(scene, T, ground), pit = makePit(scene, ground);
scenery.clearWay((x,z,r)=>Math.hypot(x-SCORPION.x,z-SCORPION.z)<SCORPION.r+r);
const giant = makeGiantScorpion(scene, T, {solid:scenery.parkedSolid, mobile:safeDirt});   // owner 2027-01-01: the storyboard scorpion, over the pit
// Keep the established introduction and existing gameplay. Independently placed neon entrance.
let entranceDamage=null;
if(launchParams.get('entrance')==='1'){
 const entranceS=T.S[((-120%T.N)+T.N)%T.N];
 const x=entranceS.x+entranceS.tz*20,z=entranceS.z-entranceS.tx*20;
 const entranceSign=createEntranceSign();entranceSign.position.set(x,ground(x,z),z);
 entranceSign.rotation.y=Math.atan2(-entranceS.tx,-entranceS.tz)+.23;scene.add(entranceSign);
 entranceDamage=makeNeonDamage({scene,root:entranceSign,ground,puff,bump,safe:safeDirt,
  shock:(at,d)=>scenery.fenceShock(at.x,at.z,-d.x,-d.z,at.y),
  audio:(kind,level)=>{
   if(!AC||AC.state!=='running')return;
   const t=AC.currentTime;
   if(kind==='metal')thump(level);
   else fenceBuzz();
   const len=Math.floor(AC.sampleRate*(kind==='metal'?.32:.11)),buf=AC.createBuffer(1,len,AC.sampleRate),a=buf.getChannelData(0);
   for(let j=0;j<len;j++)a[j]=(Math.random()*2-1)*Math.exp(-j/len*6);
   const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
   n.buffer=buf;f.type='bandpass';f.frequency.value=kind==='metal'?850:3400;f.Q.value=kind==='metal'?1.3:.7;
   g.gain.value=level*.15;n.connect(f);f.connect(g);g.connect(AC.destination);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect();};n.start(t);
  }});
}

let mode = 'desk', sel = 0;
const menu = $('desk'), cards = [...menu.querySelectorAll('[data-key]')];

// Owner-approved temporary test drives: keep the release list unchanged for the other games.
function allowed(i) { return Number.isInteger(i) && i>=0 && i<CHOICES.length && !!DIRT_MODELS[VEHICLES[CHOICES[i]]?.key]; }
// The complete release-approved fleet is physically parked beside the registration deck.
const parked=new Map(), parkForward=new THREE.Vector3(Math.sin(desk.yaw),0,Math.cos(desk.yaw)), parkAcross=new THREE.Vector3(Math.cos(desk.yaw),0,-Math.sin(desk.yaw));
let parkedActive=-1, introTime=0;
const parkCenter=desk.position.clone().addScaledVector(parkForward,-3);
const introCaption=document.createElement('div');introCaption.style.cssText='position:fixed;z-index:30;left:0;right:0;bottom:8%;text-align:center;color:#fff4d5;text-shadow:0 2px 5px #000;font:700 18px Arial;pointer-events:none';document.body.append(introCaption);
const introSkip=document.createElement('button');introSkip.textContent='SKIP INTRO';introSkip.style.cssText='position:fixed;z-index:31;right:15px;bottom:15px;border:1px solid #e5bd85;color:#fff0d2;background:#29180dcc;padding:10px;border-radius:5px';document.body.append(introSkip);
function finishIntro(){document.body.classList.add('paddock-ready');introTime=24;desk.present(24);introSkip.style.display='none';introCaption.style.display='none';menu.style.visibility='visible';showroomReady=false;}introSkip.onclick=finishIntro;
const showroomEye=new THREE.Vector3(), showroomLook=new THREE.Vector3(), goalEye=new THREE.Vector3(), goalLook=new THREE.Vector3();
let showroomReady=false;
function setParking(i){
  const rig=parked.get(i);if(!rig)return;
  rig.root.visible=true;rig.launched=false;for(const c of rig.colliders)c.hit=0;
}
const ledgeMat=rockMaterial({side:THREE.DoubleSide});
// The vehicles stand on natural sandstone ledges, cut from the same beds as the towers (owner 2026-12-26).
function makeHardstand(p,w,l,top,seed,yaw){const m=new THREE.Mesh(ledge(p,w,l,top,yaw,baseGround,seed,mobileDirt),ledgeMat);m.name='Rock ledge';m.castShadow=m.receiveShadow=true;scene.add(m);}
function buildLineup(only=null){
  const choices=CHOICES.map((_,i)=>i).filter(allowed),rad=Math.max(31.5,choices.length*2.25);
  for(const [j,i] of choices.entries()){
    if(parked.has(i)||(only!==null&&i!==only))continue;
    const rig=makeRig(CHOICES[i],false,false);rig.root.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(rig.root),half=Math.max(1.35,(bounds.max.x-bounds.min.x)/2);
    const theta=-1.30+2.60*j/Math.max(1,choices.length-1);
    const p=parkCenter.clone().addScaledVector(parkAcross,Math.sin(theta)*rad).addScaledVector(parkForward,-Math.cos(theta)*rad);
    const yaw=desk.yaw-theta,forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),across=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
    const w=Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))+.45,l=Math.max(Math.abs(bounds.min.z),Math.abs(bounds.max.z))+.65;
    const heights=[];for(const u of [-w,0,w])for(const v of [-l,0,l])heights.push(baseGround(p.x+across.x*u+forward.x*v,p.z+across.z*u+forward.z*v));
    const top=Math.max(...heights)+.16;
    parkingPads.push({x:p.x,z:p.z,w,l,top,cos:Math.cos(yaw),sin:Math.sin(yaw)});
    makeHardstand(p,w,l,top,i+1,yaw);scenery.clearWay((x,z,r)=>Math.hypot(x-p.x,z-p.z)<Math.max(w,l)*.5+2.4+r);p.y=top-.015-Math.min(...rig.wheels.map(w=>w.at.y-w.r));   // stands on its tyres: a box round a turned wheel reaches lower than the wheel does
    rig.root.position.copy(p);rig.root.rotation.y=yaw;rig.root.updateMatrixWorld(true);
    rig.colliders=[];for(let z=bounds.min.z+half;z<=bounds.max.z-half;z+=Math.max(1,half*1.4)){const a=p.clone().addScaledVector(forward,z);rig.colliders.push(scenery.parkedSolid(a.x,a.z,half,rig.camY));}
    if(!rig.colliders.length)rig.colliders.push(scenery.parkedSolid(p.x,p.z,half,rig.camY));
    for(const c of rig.colliders)c.onImpact=(P,sp)=>{if(rig.launched||!rig.root.visible||sp<2.4)return false;
      rig.root.visible=true;const wreck=rig.root.clone(true);wreck.position.copy(rig.root.position);wreck.quaternion.copy(rig.root.quaternion);rig.root.visible=false;rig.launched=true;for(const q of rig.colliders)q.hit=1;
      const w=wrecks.add(wreck,bounds,P.vx,P.vz);if(VEHICLES[CHOICES[i]].key==='gas'){releaseCanisters(wreck,P.vx,P.vz);say('GAS CANISTERS!');}
      P.vx*=.62;P.vz*=.62;bump(.6);return true;};
    parked.set(i,rig);
  }
}
function paddockIntro(dt){
  introTime=Math.min(24,introTime+dt);desk.present(introTime);
  menu.style.visibility='hidden';
  introCaption.style.display='block';
  if(introTime<6.2){
    introCaption.style.bottom='12%';introCaption.style.fontSize='clamp(18px,4.5vw,44px)';introCaption.style.letterSpacing='.12em';
    if(openingTitleShown)introCaption.style.display='none';
    if(introCaption.dataset.phase!=='title'){introCaption.dataset.phase='title';introCaption.innerHTML='DYLAN’S OFF-ROAD EXPERIENCE<span style="display:block;font-size:.56em;letter-spacing:.17em;margin-top:.65em;color:#efc17e">ENTER AT YOUR OWN RISK!</span>'; }
  }else{
    introCaption.style.bottom='8%';introCaption.style.fontSize='18px';introCaption.style.letterSpacing='.03em';
    introCaption.textContent=introTime<8?'':introTime<12?'DYLAN: Welcome to my off-road experience!':introTime<21?'Come on — I’ll show you the cars.':'Here they are! Pick whichever one you want.';
  }
  if(introTime<21){desk.introductionCamera(camera,introTime);}
  else{
    const eye=parkCenter.clone().addScaledVector(parkForward,22);eye.y=ground(eye.x,eye.z)+21;
    const target=parkCenter.clone().addScaledVector(parkForward,-12);target.y=ground(target.x,target.z)+1.5;
    camera.position.lerp(eye,1-Math.exp(-dt*2.1));camera.up.set(0,1,0);camera.lookAt(target);camera.fov=62;camera.updateProjectionMatrix();
  }
  if(introTime>=24)finishIntro();
}
function lineupCamera(dt){
  const rig=parked.get(sel);if(!rig)return;
  const p=rig.root.position,dist=Math.max(9,rig.length*1.25)*Math.max(1,.78/camera.aspect);
  const yaw=rig.root.rotation.y,forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),across=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));goalEye.copy(p).addScaledVector(forward,dist).addScaledVector(across,dist*.5);goalEye.y=Math.max(p.y,ground(goalEye.x,goalEye.z))+Math.max(3,rig.camY*1.55);
  goalLook.copy(p).addScaledVector(across,-.65);goalLook.y+=rig.camY*.48;
  if(!showroomReady){showroomEye.copy(goalEye);showroomLook.copy(goalLook);showroomReady=true;}
  const a=1-Math.exp(-Math.max(0,dt)*2.8);showroomEye.lerp(goalEye,a);showroomLook.lerp(goalLook,a);
  camera.position.copy(showroomEye);camera.up.set(0,1,0);camera.lookAt(showroomLook);camera.fov=62;camera.updateProjectionMatrix();
}
function move(step) {
  for(let n=1;n<=cards.length;n++){const i=(sel+n*step+cards.length*2)%cards.length;if(allowed(i)){pick(i);break;}}
}
cards.forEach((c,i) => {
  if (dirt.includes(VEHICLES[CHOICES[i]]?.key)) return;
  c.disabled = !allowed(i);
  const badge = document.createElement('strong');
  badge.textContent = allowed(i) ? development + ' · TEST DRIVE' : development;
  c.append(badge);
});
// Racers and trucks share the paddock; the desk shows one class at a time, and stepping past the end of one opens the other.
const tabs = [...menu.querySelectorAll('[data-class]')];
function showClass(g) { for (const c of cards) c.classList.toggle('away', c.dataset.group !== g); for (const b of tabs) b.setAttribute('aria-selected', String(b.dataset.class === g)); }
for (const b of tabs) b.onclick = () => { if (cards[sel].dataset.group !== b.dataset.class) pick(cards.findIndex((c, i) => c.dataset.group === b.dataset.class && allowed(i))); b.blur(); };
function pick(i) {
  if (!allowed(i)) return;
  sel = clamp(i, 0, CHOICES.length - 1); showClass(cards[sel].dataset.group); if(safeDirt&&mode==='desk'&&!directDirtDemo)buildLineup(sel); cards.forEach((c, n) => c.classList.toggle('on', n === sel));
  const c = cards[sel]; $('info').textContent = c.querySelector('b').textContent + ' — ' + c.querySelector('span').textContent;
  c.scrollIntoView({block: 'nearest', inline: 'nearest'});
}
function start(i) {
  if (mode !== 'desk' || !allowed(i)) return;if(introTime<24)finishIntro(); pick(i); vi = CHOICES[sel]; mode = 'drive'; document.body.classList.remove('atdesk','paddock-ready'); menu.style.display = 'none'; $('chg').style.display = 'block'; $('gear').classList.add('driving'); window.VQH.state = 'race';
  buildCar(); car.root.visible=true;const rig=parked.get(sel);place(T.N-30);
  if(rig){parkedActive=sel;rig.root.visible=false;for(const c of rig.colliders)c.hit=1;P.x=rig.root.position.x;P.z=rig.root.position.z;P.y=ground(P.x,P.z);P.h=rig.root.rotation.y;lastK=T.nearest(P.x,P.z);}
}
function toDesk() { if(directDirtDemo){location.href='offroad.html'+(launchParams.get('safe')==='1'?'?safe=1':'');return;} if(cemeteryFilm)endCemeteryFilm();desk.resetDamage();houseShot=0;houseCaption.style.display='none';clear917();stunt=null;stuntCloud.stop();setPause(false); mode = 'desk'; sw = null; fade.style.opacity = 0; car.root.visible = false;for(const i of parked.keys())setParking(i);parkedActive=-1;clearLoose();showroomReady=false;finishIntro(); document.body.classList.add('atdesk'); menu.style.display = 'flex'; $('chg').style.display = 'none'; $('gear').classList.remove('driving'); window.VQH.state = 'desk'; pick(CHOICES.indexOf(vi)); }
cards.forEach((c,n)=>c.addEventListener('click',()=>{startSound();pick(n);}));
$('driveSelected').addEventListener('click',()=>{startSound();start(sel);});
$('prevParked').addEventListener('click',()=>move(-1));$('nextParked').addEventListener('click',()=>move(1));
let swipe=null;renderer.domElement.addEventListener('pointerdown',e=>{if(mode==='desk'&&!cemeteryFilm&&e.isPrimary){swipe={id:e.pointerId,x:e.clientX,y:e.clientY};try{renderer.domElement.setPointerCapture(e.pointerId);}catch(_){}}});renderer.domElement.addEventListener('pointerup',e=>{if(!swipe||swipe.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(mode==='desk'&&!cemeteryFilm&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25){if(introTime<24)finishIntro();move(dx<0?1:-1);}});renderer.domElement.addEventListener('pointercancel',()=>swipe=null);
$('chg').addEventListener('click', toDesk);
$('gear').addEventListener('click', () => { setGear(!hiGear); say(hiGear ? 'HIGH GEAR' : 'LOW GEAR'); });
function setDamageMode(on){progressiveDamage=on;$('damageMode').querySelector('em').textContent=on?'ON':'OFF';$('damageMode').setAttribute('aria-pressed',String(on));if(mode==='drive')say(on?'PROGRESSIVE DAMAGE ON':'PROGRESSIVE DAMAGE OFF');}
$('damageMode').addEventListener('click',()=>setDamageMode(!progressiveDamage));
for(const id of ['damageMode','gear','rival'])$(id).addEventListener('click',e=>e.currentTarget.blur());   // or Space (brake) would press it again

const q = new URLSearchParams(location.search);
const requested=VEHICLES.findIndex(v=>v.key===q.get('veh'));if(allowed(CHOICES.indexOf(requested)))vi=requested;
const stuntCloud=desertCloud(scene);
let stunt=null;
const graveDonors={carabo:{build:graveCarabo,paint:()=> 'verde',lamp:[.6,.32,2.15]},lp400:{build:graveLP400,paint:()=> 'rosso',lamp:[.55,.32,1.98]},bb:{build:graveBB,paint:()=> 'rosso',lamp:[.6,.6,2.05]}};
function graveRig(key){const index=VEHICLES.findIndex(v=>v.key===key);if(index>=0&&DIRT_MODELS[key])return makeRig(index,false,false);
 const def=graveDonors[key];if(!def)return null;try{const D=dressVehicle(key,def,{}, {shine() {},casual:false,dirtDamage:false}),root=new THREE.Group();root.add(D.root);D.seat(false);
 for(const w of D.wheels){const p=new THREE.Group();p.position.copy(w.at);p.add(w.node);root.add(p);}
 root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(root);return {root,collisionHalf:(b.max.z-b.min.z)*.5,collisionWidth:Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),collisionHeight:b.max.y};
 }catch(e){console.warn('Graveyard donor unavailable',key,e);return null;}}
const encounters=finalEncounters(scene,T,scenery,graveRig,fling,canisterBlast,()=>beginStunt('tnt'),bump,()=>beginStunt('cliff'),(v,t)=>{impactShake=Math.max(impactShake,v);if(t){say(t);thump(.8);}else thump(v*.4);});
const shoe=makeShoe(scene,T,scenery,{puff,rumble:v=>{impactShake=Math.max(impactShake,v);thump(v*.5);}});   // owner 2026-12-26: drive through the old shoe house
const millipedes=makeMillipedes(scene,T,{ground,puff,mobile:mobileDirt,squish(){thump(.5);say('SQUISH!');}});
const swarms=makeSwarms(scene,{ground,say:t=>say(t),puff,mobile:mobileDirt,audio:()=>AC});   // owner 2026-12-27: insects under the rocks
const playground=makePlayground(scene,{ground,scenery,puff,say:t=>say(t),bump:v=>bump(v),thump:v=>thump(v),mobile:mobileDirt,sites:encounters.sites,audio:()=>AC});   // owner 2026-12-27: the bog, the geysers and the smash yard
const burrows=makeBurrows(scene,T,scenery,{ground,puff,swarm:(x,z)=>swarms.burst(x,z,true),bump:v=>v&&bump(v),say,mobile:mobileDirt,sites:encounters.sites});
const redRock=makeRedRock(scene,T,scenery,redRockKit,encounters.sites,safeDirt,[{x:parkCenter.x,z:parkCenter.z,r:52}]);
// The forest goes in after everything else has found its place; jumps keep a clear run-off.
scenery.growForest((x,z)=>Math.hypot(x-parkCenter.x,z-parkCenter.z)<38||Math.hypot(x-SCORPION.x,z-SCORPION.z)<SCORPION.r+8||Math.hypot(x-CLIFF.x,z-CLIFF.z)<44||encounters.sites.some(q=>Math.hypot(x-q.x,z-q.z)<(q.type==='jump'?10:q.type==='cemetery'?34:11)),safeDirt);
const bigfoot=bigfootRider({scene,T,ground,bump,say});   // owner 2026-12-22: the toy trike, riding laps
// ---------- one rival who laps, chases, takes damage and comes back (L turns him off) ----------
/* owner 2026-12-27: an optional rival who is a moderate nuisance: he comes for you in short bouts, nudges, cuts across your nose, then peels away and leaves you be */const RIVAL_BACK=14;let rivalSaid=0;let rivalOn=!safeDirt,rival=null,rivalRig=null,rivalOut=0;
function rivalSpawn(){
  const free=(x,z,r)=>scenery.free(x,z,r),near=T.nearest(P.x,P.z);
  for(let j=0;j<T.N;j+=6){const k=(near+110+j)%T.N,s=T.S[k];if(Math.hypot(s.x-PIT.x,s.z-PIT.z)<PIT.R+12||!free(s.x,s.z,3.4))continue;
    rival=createRival({track:T,ground,free,pit:PIT,edgeX:EDGE_X,edgeZ:EDGE_Z,spawn:{x:s.x,z:s.z,h:Math.atan2(s.tx,s.tz)},half:rivalRig.collisionHalf,width:rivalRig.collisionWidth});rivalOut=0;return;}
}
const t0Rival=()=>performance.now()/1000;
function rivalHorn(q){if(!AC)return;const v=Math.max(0,1-Math.hypot(P.x-q.x,P.z-q.z)/60)*.09,t=AC.currentTime;if(v<=0)return;for(const[d,f]of[[0,392],[.16,392],[.32,523]]){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v,t+d+.01);g.gain.setValueAtTime(v,t+d+.1);g.gain.linearRampToValueAtTime(0,t+d+.14);o.connect(g);g.connect(AC.destination);o.start(t+d);o.stop(t+d+.16);}}
function rivalHide(){rival=null;rivalOut=0;if(rivalRig)rivalRig.root.visible=false;}
function rivalTick(dt,open){
  if(!rivalOn||mode!=='drive'){if(rivalRig?.root.visible)rivalHide();return;}
  if(!rivalRig){const i=VEHICLES.findIndex(v=>v.key===(car.V.key==='manx'?'lm002':'manx')),was=pi[i];try{pi[i]=Math.min(2,VEHICLES[i].paints.length-1);rivalRig=makeRig(i,true,false);}catch(e){console.warn('Rival left out:',e);rivalOn=false;return;}finally{pi[i]=was;}}
  if(!rival)rivalSpawn();if(!rival)return;
  const q=rival.q,was=q.dead,hit=rival.step(dt,open&&!P.air?P:null,{half:car.collisionHalf,width:car.collisionWidth,height:car.collisionHeight,center:car.collisionCenter});
  if(q.taunt&&t0Rival()-rivalSaid>9){rivalSaid=t0Rival();rivalHorn(q);}q.taunt=0;
  if(hit.contact>2){bump(Math.min(.7,hit.contact*.035));for(let i=0;i<4;i++)puff(q.x+R(-1,1),q.y+.6,q.z+R(-1,1),R(-2,2),R(-2,2),R(.8,1.8),R(.7,1.4),.35);}
  if(q.dead){if(!was)say('RIVAL OUT!');rivalOut+=dt;if(Math.random()<dt*7)puff(q.x+Math.sin(q.h),q.y+1.1,q.z+Math.cos(q.h),R(-.3,.3),R(-.3,.3),R(1.2,2.4),R(1,2),.5);if(rivalOut>RIVAL_BACK&&Math.hypot(P.x-q.x,P.z-q.z)>45){rivalSpawn();say('RIVAL IS BACK');}}
  const r=rivalRig;r.root.visible=true;r.root.position.set(q.x,q.y,q.z);r.root.rotation.set(q.pitch,q.h,q.roll,'YXZ');
  const sp=Math.hypot(q.vx,q.vz);for(const w of r.wheels){w.spin.rotation.x+=sp*dt/w.r;if(w.front)w.pivot.rotation.y=q.steer*.42;}
  if(sp>7&&!q.air&&Math.random()<dt*(mobileDirt?9:24))puff(q.x-Math.sin(q.h)*r.collisionHalf,q.y+.3,q.z-Math.cos(q.h)*r.collisionHalf,-q.vx*.1,-q.vz*.1,R(1,2.2),R(1.3,2.8),.42,0xdcaa78);
}
function setRival(on){rivalOn=on;$('rival').textContent=on?'RIVAL · ON':'RIVAL · OFF';$('rival').setAttribute('aria-pressed',String(on));if(!on)rivalHide();if(mode==='drive')say(on?'RIVAL ON':'RIVAL OFF');}
$('rival').addEventListener('click',()=>setRival(!rivalOn));if(!rivalOn)setRival(false);
// A location-triggered cutaway; the existing paddock intro and driving state are preserved.
let cemeteryFilm=null,cemeterySeen=false,gravePreviewPending=q.get('graveyard')==='1',openingPending=!q.get('go')&&q.get('intro')!=='0'&&!gravePreviewPending,openingWait=0,openingTitleShown=false;
const graveOverlay=document.createElement('div');graveOverlay.style.cssText='display:none;position:fixed;inset:0;z-index:45;pointer-events:none;border-top:clamp(14px,7vh,50px) solid #171510;border-bottom:clamp(14px,7vh,50px) solid #171510;box-sizing:border-box';
const graveTitle=document.createElement('div');graveTitle.style.cssText='position:absolute;bottom:5%;left:0;right:0;text-align:center;color:#f1dec0;text-shadow:0 2px 6px #000;font:700 clamp(15px,3vw,28px) Georgia,serif;letter-spacing:.17em';graveTitle.textContent='THE CAR GRAVEYARD';
const graveSkip=document.createElement('button');graveSkip.textContent='SKIP';graveSkip.style.cssText='position:absolute;right:14px;top:10px;pointer-events:auto;color:#f9e6c3;background:#211c15;border:1px solid #cfaa76;border-radius:4px;padding:8px 12px';graveSkip.onclick=()=>{const opening=cemeteryFilm?.opening;endCemeteryFilm();if(opening)finishIntro();};graveOverlay.append(graveTitle,graveSkip);document.body.append(graveOverlay);
const graveReplay=document.createElement('button');graveReplay.textContent='CAR GRAVEYARD';graveReplay.id='graveReplay';graveReplay.style.cssText='position:fixed;display:none;top:max(110px,calc(env(safe-area-inset-top) + 98px));left:max(12px,env(safe-area-inset-left));z-index:22;color:#ffeed0;background:#2b2015e8;border:1px solid #d1aa73;border-radius:5px;padding:7px;font:700 11px Arial';graveReplay.onclick=()=>{if(mode==='drive'&&!paused&&!sw&&!stunt&&!pitLocked&&!P.air)beginCemeteryFilm();};document.body.append(graveReplay);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const graveWalker=desk.cinematicWalker();
function beginCemeteryFilm(opening=false){
 if(cemeteryFilm)return;document.body.classList.add('grave-film');
 const g=encounters.cemeteryScene,r=g.ridge,dir=new THREE.Vector3(g.grave.x-r.x,0,g.grave.z-r.z).normalize();if(dir.lengthSq()<.1)dir.set(0,0,1);
 scenery.clearVultureView(r,dir);
 if(!opening)cemeterySeen=true;cemeteryFilm={opening,t:0,eye:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov,state:window.VQH.state,menuVis:menu.style.visibility,skipDisplay:introSkip.style.display,captionDisplay:introCaption.style.display};
 for(const k in keys)keys[k]=false;window.VQH.state='cinematic';menu.style.visibility='hidden';introSkip.style.display='none';introCaption.style.display='none';graveOverlay.style.display='block';graveTitle.textContent=opening?'DYLAN’S OFF-ROAD EXPERIENCE':'THE CAR GRAVEYARD';graveTitle.style.fontSize='clamp(15px,3vw,28px)';graveTitle.style.bottom='5%';graveTitle.style.opacity=opening?'1':'0';graveReplay.style.display='none';acc=0;
}
function endCemeteryFilm(){
 const s=cemeteryFilm;if(!s)return;scenery.restoreVultureView();graveOverlay.style.borderWidth='';graveOverlay.style.borderTopWidth='clamp(14px,7vh,50px)';graveOverlay.style.borderBottomWidth='clamp(14px,7vh,50px)';graveOverlay.style.borderLeftWidth='0';graveOverlay.style.borderRightWidth='0';document.body.classList.remove('grave-film');graveWalker.hide();cemeteryFilm=null;graveOverlay.style.display='none';window.VQH.state=s.state;menu.style.visibility=s.menuVis;introSkip.style.display=s.skipDisplay;introCaption.style.display=s.captionDisplay;
 camera.position.copy(s.eye);camera.quaternion.copy(s.rot);camera.fov=s.fov;camera.updateProjectionMatrix();uSky.fl.value=0;updateLight(0,mode==='desk'?desk.position:P);for(const k in keys)keys[k]=false;acc=0;
}
// Title aperture grows from 16:9 to 2.35:1 while the lens opens; no camera path change.
function openingAperture(u,smooth){
 const ratio=16/9+(2.35-16/9)*smooth((u-1.9)/2.3),w=innerWidth,h=innerHeight;
 const frameW=Math.min(w,h*ratio),frameH=Math.min(h,w/ratio),bx=Math.max(0,(w-frameW)/2),by=Math.max(0,(h-frameH)/2);
 graveOverlay.style.borderStyle='solid';graveOverlay.style.borderColor='#171510';graveOverlay.style.borderWidth=by+'px '+bx+'px';
 // Preserve the initial horizontal composition even on portrait phones.
 const gain=1+(16/9/Math.min(w/h,ratio)-1)*(1-smooth((u-4.2)/3.8));
 camera.fov=2*Math.atan(Math.tan(camera.fov*Math.PI/360)*gain)*180/Math.PI;
}
// Independent pre-paddock title, reuse existing perched vultures.
function openingTitleCamera(s,dt,u,dir,side,smooth,ridge){
 const behind=new THREE.Vector3(ridge.x,ridge.y+.68,ridge.z).addScaledVector(dir,-8.7).addScaledVector(side,.23);
 const gate=new THREE.Vector3(ridge.x,ridge.y+.78,ridge.z).addScaledVector(dir,2).addScaledVector(side,.58);
 if(!s.wide){desk.introductionCamera(camera,0);s.wide={pos:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov};}
 const eye=new THREE.Vector3(),target=new THREE.Vector3();
 if(u<4.2){const k=smooth((u-1.9)/2.3);eye.copy(behind).lerp(gate,k);target.copy(eye).addScaledVector(dir,30);target.y=eye.y+.12-.8*k;camera.position.copy(eye);camera.up.set(0,1,0);camera.lookAt(target);camera.fov=32+8*k;}
 else{const k=smooth((u-4.2)/3.8),a=gate.clone(),b=gate.clone().lerp(s.wide.pos,.35),c=gate.clone().lerp(s.wide.pos,.78);b.y=Math.max(a.y,s.wide.pos.y)+24;c.y=Math.max(s.wide.pos.y+12,ground(c.x,c.z)+10);const m=1-k;eye.copy(a).multiplyScalar(m*m*m).addScaledVector(b,3*m*m*k).addScaledVector(c,3*m*k*k).addScaledVector(s.wide.pos,k*k*k);eye.y=Math.max(eye.y,ground(eye.x,eye.z)+1.2);camera.position.copy(eye);target.copy(eye).addScaledVector(dir,25);target.y-=1.2;camera.lookAt(target);camera.quaternion.slerp(s.wide.rot,k);camera.fov=40+(s.wide.fov-40)*k;}
 openingAperture(u,smooth);camera.updateProjectionMatrix();updateLight(dt,camera.position);
 const bk=1-smooth((u-4.2)/3);sun.target.position.copy(camera.position);sun.position.copy(camera.position).addScaledVector(dir,110).add(new THREE.Vector3(0,38,0));hemi.intensity*=.3+.7*(1-bk);uSky.dayk.value*=.87+.13*(1-bk);
 graveTitle.innerHTML='DYLAN’S OFF-ROAD EXPERIENCE<span style="display:block;font-size:.57em;letter-spacing:.14em;margin-top:.5em;color:#efc17e">ENTER AT YOUR OWN RISK!</span>';
 graveTitle.style.fontSize='clamp(19px,4.4vw,48px)';graveTitle.style.bottom='9%';graveTitle.style.opacity=String(1-smooth((u-1.9)/1.2));
 if(u>=8){openingTitleShown=true;endCemeteryFilm();desk.introductionCamera(camera,0);graveTitle.textContent='THE CAR GRAVEYARD';graveTitle.style.fontSize='clamp(15px,3vw,28px)';graveTitle.style.bottom='5%';}
}
function cemeteryCamera(dt,t){
 const s=cemeteryFilm,g=encounters.cemeteryScene,grave=g.grave,ridge=g.ridge;s.t+=dt;const u=s.t;
 const dir=new THREE.Vector3(grave.x-ridge.x,0,grave.z-ridge.z).normalize();if(dir.lengthSq()<.1)dir.set(0,0,1);
 const side=new THREE.Vector3(dir.z,0,-dir.x),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 if(s.opening){openingTitleCamera(s,dt,u,dir,side,smooth,ridge);return;}
 const aisle=g.aisle,travel=aisle.dir,yaw=Math.atan2(travel.x,travel.z),cross=new THREE.Vector3(travel.z,0,-travel.x);
 const start=aisle.start.clone().addScaledVector(travel,Math.max(0,(u-6.2))*.78);
 const actor=graveWalker.walk(start.x,start.z,yaw,Math.max(0,u-6.2));
 const actorLook=actor.clone().add(new THREE.Vector3(0,.87,0)),eye=new THREE.Vector3(),target=new THREE.Vector3();
 // Backlit backs of the birds, with a straight path through the gap to the right of the centre bird.
 const behind=new THREE.Vector3(ridge.x,ridge.y+.53,ridge.z).addScaledVector(dir,-8.3).addScaledVector(side,.58);
 const gate=new THREE.Vector3(ridge.x,ridge.y+.61,ridge.z).addScaledVector(dir,1.8).addScaledVector(side,.58);
 const trackEye=actor.clone().addScaledVector(travel,9.4).addScaledVector(cross,2.25);trackEye.y=ground(trackEye.x,trackEye.z)+1.22;
 if(u<4.2){
   const k=smooth(u/4.2);eye.copy(behind).lerp(gate,k);
   target.copy(eye).addScaledVector(dir,16);target.y=eye.y-.05-.6*k;camera.fov=26+10*k;
 }else if(u<9.0){
   const k=smooth((u-4.2)/4.8),p0=gate.clone(),p1=gate.clone().addScaledVector(dir,12),p2=trackEye.clone().addScaledVector(dir,-9);
   p1.y=Math.max(p1.y,ground(p1.x,p1.z)+2.8);p2.y=Math.max(p2.y,ground(p2.x,p2.z)+1.6);
   const m=1-k;eye.copy(p0).multiplyScalar(m*m*m).addScaledVector(p1,3*m*m*k).addScaledVector(p2,3*m*k*k).addScaledVector(trackEye,k*k*k);
   target.copy(eye).addScaledVector(dir,16);target.y=eye.y-.4;target.lerp(actorLook,smooth((u-4.2)/2.8));camera.fov=36-14*smooth((u-6)/3);
 }else{
   const k=smooth((u-9)/7);eye.copy(trackEye).addScaledVector(travel,-2.8*k).addScaledVector(cross,1.5*k);
   eye.y=ground(eye.x,eye.z)+1.2;target.copy(actorLook).addScaledVector(cross,.34*k).addScaledVector(travel,-.12*k);camera.fov=22+3*k;
 }
 eye.y=Math.max(eye.y,ground(eye.x,eye.z)+.38);camera.position.copy(eye);camera.up.set(0,1,0);camera.lookAt(target);camera.updateProjectionMatrix();
 updateLight(dt,target);sun.target.position.copy(target);
 const backlight=1-smooth((u-4.2)/4);sun.position.copy(target).addScaledVector(SUNDIR,120).lerp(target.clone().addScaledVector(dir,110).add(new THREE.Vector3(0,38,0)),backlight);
 uSky.cov.value=.66;uSky.dayk.value*=.86;sun.intensity*=.82;hemi.intensity*=.25+.75*(1-backlight);scene.fog.near=75;scene.fog.far=520;
 const flash=calm?0:Math.max(0,1-Math.abs(u-5.38)/.22);uSky.fl.value=flash*.55;sun.intensity+=flash*1.5;
 g.wind(t);if(u>4&&Math.floor(u*12)!==Math.floor((u-dt)*12)){const x=actor.x+R(-6,6),z=actor.z+R(-5,5);puff(x,ground(x,z)+.12,z,2.4,.45,R(.8,1.9),1.9,.17,0xc7aa7e);}dust(dt);
 graveTitle.style.opacity=String(smooth((u-10)/2)*(1-smooth((u-14.5)/1.5)));
 if(u>=16)endCemeteryFilm();
}
function beginStunt(kind){
 if(stunt||sw)return;
 const k=T.nearest(P.x,P.z),f=Math.sin(P.h),g=Math.cos(P.h);
 stunt={kind,t:0,land:0,k:(k+28)%T.N,x:P.x,y:P.y,z:P.z,h:P.h,vx:kind==='cliff'?P.vx*.5:f*9,vz:kind==='cliff'?Math.max(8,P.vz):g*9,vy:kind==='cliff'?0:30,roll:0,pitch:0,prev:cam};
 P.air=.2;cam=1;impactShake=2;say(kind==='cliff'?'THE CLIFF IS GOING!':'KABOOM!');
}
function stuntPieces(){
 car.root.updateMatrixWorld(true);const pieces=[];
 car.root.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.visible||pieces.length>=45)return;const b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),size=b.getSize(new THREE.Vector3()),obj=new THREE.Group(),clone=m.clone(false);obj.position.copy(c);new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z).multiply(m.matrixWorld).decompose(clone.position,clone.quaternion,clone.scale);obj.add(clone);pieces.push({obj,r:Math.max(.05,Math.min(.65,size.y*.35)),flat:false});});
 fling(pieces,0,0,2.4);
 const pos=car.root.position,mat=new THREE.MeshStandardMaterial({color:0x493f34,metalness:.6,roughness:.65});
 for(let i=0;i<72;i++){const m=new THREE.Mesh(blastRock,mat),r=R(.035,.18),a=R(0,6.283),v=R(4,18);m.scale.set(r,R(.25,.8)*r,r*R(1,3));m.position.copy(pos).add(new THREE.Vector3(R(-1.2,1.2),R(.3,2),R(-2,2)));scene.add(m);LOOSE.push({m,rad:r,flat:false,vx:Math.cos(a)*v,vy:R(3,17),vz:Math.sin(a)*v,wx:R(-9,9),wy:R(-9,9),wz:R(-9,9),rest:0,bounces:0});}
 while(LOOSE.length>260)dropLoose(LOOSE.shift());car.root.visible=false;
}
function stuntTick(dt){
 const s=stunt;s.t+=dt;
 if(!s.land){s.vy-=22*dt;s.y+=s.vy*dt;s.x+=s.vx*dt;s.z+=s.vz*dt;const fall=s.kind==='cliff'?Math.min(1,s.t/1.6):1;s.roll+=dt*(s.kind==='cliff'?1.1*fall:2.9);s.pitch+=dt*(s.kind==='cliff'?1.5*fall:2.1);
   if(s.kind==='cliff'){s.z=Math.min(CLIFF.landingZ,s.z);if(s.z<CLIFF.lipZ+1.5){const edge=ground(s.x,s.z)+.05-Math.min(3,s.t*2.2);if(s.y<edge){s.y=edge;s.vy=Math.max(s.vy,-2);}}}
   else {const e=Math.hypot(s.x/228,s.z/178);if(e>.97){s.x*=.97/e;s.z*=.97/e;s.vx*=.6;s.vz*=.6;}}
   P.x=s.x;P.y=s.y;P.z=s.z;P.h=s.h;P.vx=s.vx;P.vz=s.vz;P.vy=s.vy;
   car.root.position.set(s.x,s.y,s.z);car.root.rotation.set(s.pitch,s.h,s.roll,'YXZ');
   if(s.t>.35&&s.vy<0&&s.y<=ground(s.x,s.z)&&(s.kind!=='cliff'||s.z>CLIFF.lipZ+5)){s.y=ground(s.x,s.z);P.y=s.y;car.root.position.y=s.y;s.land=s.t;stuntPieces();canisterBlast(new THREE.Vector3(s.x,s.y+.6,s.z));if(s.kind==='cliff')stuntCloud.start(s.x,s.y,s.z);impactShake=2.8;say('KABOOM!');}
 }
 const zoom=Math.min(1,s.t*1.4),d=(s.kind==='cliff'?65:42)*zoom+13;
 const eye=s.kind==='cliff'?new THREE.Vector3(CLIFF.x-27,0,CLIFF.landingZ+25):new THREE.Vector3(s.x-d*.75,s.y+d*.48,s.z-d*.68);const deep=s.kind==='cliff'&&(s.land||s.y<8);if(deep)eye.set(CLIFF.x-15,0,CLIFF.landingZ+16);if(s.kind==='cliff')eye.y=Math.max(ground(eye.x,eye.z)+4,deep?ground(eye.x,eye.z)+12:s.y-3);const target=new THREE.Vector3(s.x,s.y+(s.land&&s.kind==='cliff'?9:1),s.z);
 if(s.kind==='cliff'&&!s.cut){s.cut=true;camera.position.copy(eye);}camera.position.lerp(eye,Math.min(1,dt*4));camera.up.set(0,1,0);camera.lookAt(target);camera.fov=s.kind==='cliff'?52:62;camera.updateProjectionMatrix();
 blastFlash=Math.max(0,blastFlash-dt*3.8);blastLight.intensity=blastFlash*180;
 looseStep(dt);dust(dt);stuntCloud.tick(dt);
 if(s.land&&s.t-s.land>(s.kind==='cliff'?5.8:2.6)){const k=s.k,old=s.prev;stunt=null;buildCar(true);place(k);cam=old;car.root.visible=true;say('BACK ON TRACK');}
}
if(!directDirtDemo){buildLineup(safeDirt?CHOICES.indexOf(vi):null);buildCar();car.root.visible=false;}menu.style.visibility='hidden'; place(T.N - 30); document.body.classList.add('atdesk'); pick(CHOICES.indexOf(vi));
if(!openingPending&&!gravePreviewPending)finishIntro();
if (q.get('go')) {finishIntro();const selected=q.has('veh')?CHOICES.indexOf(requested):+q.get('go') - 1;start(allowed(selected)?selected:sel);
 if(mode==='drive'&&q.get('demo')==='snake'){const site=encounters.sites.find(p=>p.label==='SNAKE');if(site){const k=T.nearest(site.x,site.z),p=T.S[k],dx=site.x-p.x,dz=site.z-p.z,d=Math.hypot(dx,dz)||1;place(k);P.x=site.x-dx/d*12;P.z=site.z-dz/d*12;P.y=ground(P.x,P.z);P.h=Math.atan2(dx,dz);say('SNAKE · VEGETATION TEST');}}
 if(mode==='drive'&&q.get('demo')==='tour'){auto.on=true;auto.v=16;say('DEMO · DESERT TOUR');}
}
let last = performance.now(), acc = 0;
const H = 1 / 120;
function advance(dt, t) {
  if(!paused)updateLight(dt,mode==='desk'?(parked.get(sel)?.root.position||desk.position):P);
  toxicFauna.tick(dt,P,mode!=='desk'&&!sw,car);
  if((gravePreviewPending||openingPending)&&vultures.length){const opening=openingPending&&!gravePreviewPending;openingPending=false;gravePreviewPending=false;beginCemeteryFilm(opening);$('load')?.remove();}
  if(!paused)flyVultures(dt,t);
  if(cemeteryFilm){cemeteryCamera(dt,t);return;}
  if((openingPending||gravePreviewPending)&&mode==='desk'){openingWait+=dt;if(openingWait<4)return;openingPending=false;gravePreviewPending=false;$('load')?.remove();}
  encounters.cemeteryScene.wind(t);graveReplay.style.display='none';   /* 2026-12-26: the graveyard film no longer starts from the driving screen */
  if (mode === 'desk') {
    if(introTime>6)encounters.prepare?.(1);
    desk.update(dt,t);pit.update(dt,t,0);giant.update(dt,t,null);if(introTime<24){try{paddockIntro(dt);scenery.escort?.(introTime>=9.5,desk.hostWorld(),desk.hostHeading(),t);}catch(e){console.warn('Intro skipped:',e);finishIntro();lineupCamera(dt);}}else{lineupCamera(dt);}const focus=introTime<24?desk.position:(parked.get(sel)?.root.position||desk.position);sun.target.position.set(focus.x,0,focus.z); sun.position.copy(sun.target.position).addScaledVector(SUNDIR, 120); dust(dt); glare(); return;
  }
  scenery.escort?.(false,null,0,t);
  if (paused) {
    if(!mapBig&&!stunt&&!sw){
      car.D.view(false,0);
      const a=P.h+Math.PI+t*.18,r=Math.max(20,car.length*2.6),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;
      camera.position.set(x,Math.max(P.y+5.5+Math.sin(t*.18)*.8,ground(x,z)+3.2),z);
      camera.up.set(0,1,0);camera.lookAt(P.x,P.y+1.1,P.z);camera.fov=60;camera.updateProjectionMatrix();
    }
    return;
  }
  if(stunt){stuntTick(dt);return;}
  stuntCloud.tick(dt);
  blastFlash=Math.max(0,blastFlash-dt*3.8);blastLight.intensity=blastFlash*180;
  acc += dt; while (acc >= H) { step(H); acc -= H; }
  pit.update(dt, t, sw ? (sw.fly ? Math.max(0, 1 - sw.u * 2) : Math.min(1, sw.t / 1.2)) : pitLocked ? .75 : 0, P, car); giant.update(dt, t, P, sw && sw.fly ? 1 : 0);
  entranceDamage?.tick(dt); looseStep(dt); wrecks.tick(dt); millipedes.tick(dt,P,car,!sw&&!stunt); swarms.tick(dt,P);playground.tick(dt,P,car,!sw&&!stunt&&!pitLocked&&mode==='drive',t);burrows.tick(dt,P,!sw&&!stunt&&!pitLocked,t); pose(dt, t); transporterTick(dt); dust(dt); scenery.update(dt, P, t); encounters.tick(dt,P,!sw&&!pitLocked,t,car);shoe.tick(dt,P);burgers.tick(dt,P,car);bigfoot.tick(dt,P,car,!sw&&!pitLocked&&!stunt);rivalTick(dt,!sw&&!pitLocked&&!stunt);if(!stunt){view(dt);const shot=encounters.cloudView();if(shot){const dx=P.x-shot.x,dz=P.z-shot.z,len=Math.hypot(dx,dz)||1,dirX=len>1?dx/len:Math.sin(P.h),dirZ=len>1?dz/len:Math.cos(P.h);const linearBlend=Math.min(1,Math.max(0,shot.t/.8),Math.max(0,(6-shot.t)/.65)),blend=linearBlend*linearBlend*(3-2*linearBlend);if(blend>0){const q=camera.quaternion.clone(),eye=new THREE.Vector3(shot.x+dirX*340-dirZ*100,shot.y+110,shot.z+dirZ*340+dirX*100);camera.position.lerp(eye,blend);camera.up.set(0,1,0);camera.lookAt(new THREE.Vector3(shot.x,shot.y+100,shot.z));camera.quaternion.copy(q.slerp(camera.quaternion,blend));camera.fov=lerp(camera.fov,68,blend);camera.updateProjectionMatrix();}}} glare(); first = false;
}
// Expandable course atlas. All coordinates come from the actual gameplay objects.
// Temporarily disabled by owner; retain map implementation for later review.
const COURSE_MAP_ENABLED=false;
const pitMap=document.createElement('canvas');pitMap.width=440;pitMap.height=420;pitMap.tabIndex=0;pitMap.setAttribute('role','button');pitMap.setAttribute('aria-label','Expand course map');
pitMap.style.cssText='position:fixed;height:auto;background:#16120bf2;border:1px solid #d8ad70;border-radius:8px;z-index:20;cursor:pointer;touch-action:manipulation';if(COURSE_MAP_ENABLED)document.body.append(pitMap);
function layoutCourseMap(big){const touch=document.body.classList.contains('touch');Object.assign(pitMap.style,{width:big?'min(91vw,70vh,650px)':'min(195px,36vw,48vh)',top:big?'50%':'auto',right:'auto',left:big?'50%':'max(12px,env(safe-area-inset-left))',bottom:big?'auto':touch?'max(12px,env(safe-area-inset-bottom))':'max(44px,env(safe-area-inset-bottom))',transform:big?'translate(-50%,-50%)':'none'});}
layoutCourseMap(false);
const mapResume=document.createElement('button');mapResume.type='button';mapResume.textContent='RESUME DRIVING';mapResume.style.cssText='display:none;position:fixed;z-index:60;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);min-height:48px;min-width:190px;padding:10px 18px;border:2px solid #ffe1a9;border-radius:8px;background:#9d4820;color:#fff8e8;font:800 15px Arial;touch-action:manipulation;cursor:pointer';if(COURSE_MAP_ENABLED)document.body.append(mapResume);
let mapBig=false;function closeMap(){if(!mapBig)return;mapBig=false;layoutCourseMap(false);mapResume.style.display='none';pitMap.setAttribute('aria-label','Expand course map');for(const k in keys)keys[k]=false;setPause(false);}
function toggleMap(){if(!COURSE_MAP_ENABLED||mode!=='drive'||cemeteryFilm)return;if(mapBig){closeMap();return;}mapBig=true;for(const k in keys)keys[k]=false;setPause(true);pauseEl.style.display='none';layoutCourseMap(true);mapResume.style.display='block';pitMap.setAttribute('aria-label','Close course map');}
mapResume.onclick=closeMap;
pitMap.onclick=toggleMap;pitMap.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();toggleMap();}});addEventListener('keydown',e=>{if(COURSE_MAP_ENABLED&&e.code==='KeyM'&&mode==='drive'&&!e.repeat){e.preventDefault();toggleMap();}});
const mc=pitMap.getContext('2d'),ms=Math.min(200/EDGE_X,135/EDGE_Z),mx=x=>220+x*ms,mz=z=>164+z*ms;
const mapPalette={mystery:'#bfa4e8',cemetery:'#ffd37a',jump:'#f1c86c',cliff:'#ff6c47',power:'#70d9ef',wind:'#d9c59c',creature:'#8fce78',minor:'#a6a29b'};
function drawPitMap(){
 if(cemeteryFilm){pitMap.style.display='none';mapResume.style.display='none';return;}
 if(mode!=='drive'){if(mapBig)closeMap();pitMap.style.display='none';return;}
 pitMap.style.display='block';mc.clearRect(0,0,440,420);mc.textAlign='left';mc.fillStyle='#ffdfac';mc.font='bold 17px sans-serif';mc.fillText('DYLAN’S COURSE MAP',16,24);
 mc.strokeStyle='#74674c';mc.lineWidth=1.5;mc.setLineDash([5,4]);mc.beginPath();mc.ellipse(mx(0),mz(0),EDGE_X*ms,EDGE_Z*ms,0,0,Math.PI*2);mc.stroke();mc.setLineDash([]);
 mc.strokeStyle='#a99575';mc.lineWidth=10;mc.lineJoin='round';mc.beginPath();T.S.forEach((p,i)=>i?mc.lineTo(mx(p.x),mz(p.z)):mc.moveTo(mx(p.x),mz(p.z)));mc.closePath();mc.stroke();mc.strokeStyle='#c5b28f';mc.lineWidth=2;mc.stroke();
 for(const p of [{x:PIT.x,z:PIT.z,radius:PIT.R,label:'MONSTER PIT',type:'cliff'},{...CLIFF,label:'DANGER CLIFF',type:'cliff'}]){mc.fillStyle='#ff54252b';mc.strokeStyle='#ff7455';mc.lineWidth=1.7;mc.beginPath();mc.arc(mx(p.x),mz(p.z),p.radius*ms,0,Math.PI*2);mc.fill();mc.stroke();}
 const list=[{x:PIT.x,z:PIT.z,label:'MONSTER PIT',type:'cliff'},{x:desk.position.x,z:desk.position.z,label:'SKULL OFFICE',type:'landmark'},...encounters.sites,...scenery.powerSites(),...encounters.windSites()];
 if(mapBig)list.push(...encounters.creatureSites(),...scenery.scorpions.map(p=>({...p,label:'SCORPION',type:'creature'})));
 const labels=[];
 for(const p of list){if(!Number.isFinite(p.x)||!Number.isFinite(p.z))continue;const x=mx(p.x),y=mz(p.z),minor=p.type==='minor'||p.type==='creature',power=p.type==='power';mc.fillStyle=p.done?'#595959':mapPalette[p.type]||(p.label==='FAT MAN'||p.label==='LITTLE BOY'||p.label==='TNT'?'#ff935d':'#f4efdf');mc.beginPath();mc.arc(x,y,p.type==='cemetery'?6.5:minor?1.8:power?3:4.5,0,Math.PI*2);mc.fill();
   if((mapBig||p.type==='cemetery')&&!minor&&!power&&p.type!=='wind'&&p.label!=='SNAKE'){labels.push({x,y,label:p.label});}}
 if(labels.length){mc.font='bold 11px sans-serif';const used=[];for(const p of labels){const w=mc.measureText(p.label).width+4;let x=Math.min(435-w,p.x+6),y=p.y-5;for(let i=0;i<5&&used.some(q=>Math.abs(q.y-y)<12&&x<q.x+q.w&&x+w>q.x);i++)y+=12;used.push({x,y,w});mc.strokeStyle='#16120b';mc.lineWidth=3;mc.strokeText(p.label,x,y);mc.fillStyle='#f2eadb';mc.fillText(p.label,x,y);}}
 mc.save();mc.translate(mx(P.x),mz(P.z));mc.rotate(-P.h);mc.fillStyle='#fff';mc.strokeStyle='#16120b';mc.lineWidth=2;mc.beginPath();mc.moveTo(0,9);mc.lineTo(-6,-6);mc.lineTo(6,-6);mc.closePath();mc.stroke();mc.fill();mc.restore();
 mc.fillStyle='#fff0ce';mc.font='bold 13px sans-serif';mc.fillText('YOU ▲',16,320);const near=list.filter(p=>p.type!=='minor'&&p.type!=='power'&&p.type!=='creature'&&p.type!=='wind').map(p=>({p,d:Math.hypot(P.x-p.x,P.z-p.z)})).sort((a,b)=>a.d-b.d).slice(0,2);mc.fillText(near.map(a=>a.p.label+' '+Math.round(a.d)+'m').join('  ·  '),76,320);
 const legend=[['#ff6c47','Danger'],['#f1c86c','Jump'],['#70d9ef','Transformer'],['#d9c59c','Dust devil'],['#8fce78','Wildlife'],['#f4efdf','Landmark']];mc.font='12px sans-serif';legend.forEach(([c,label],i)=>{const x=18+i%3*141,y=344+Math.floor(i/3)*21;mc.fillStyle=c;mc.beginPath();mc.arc(x,y-4,4,0,Math.PI*2);mc.fill();mc.fillStyle='#ece4d5';mc.fillText(label,x+10,y);});
 mc.fillStyle='#ffdfac';mc.font='bold 15px sans-serif';mc.textAlign='center';mc.fillText(mapBig?'RESUME DRIVING BELOW · TAP MAP TO CLOSE':'TAP MAP · EXPAND',220,407);
}
function frame(now) {if(COURSE_MAP_ENABLED)drawPitMap();
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
  advance(dt, now / 1000); if (!paused) sound(input().gas);
  sky.position.copy(camera.position);
  uSky.drift.value += dt * .006;
  if (mode === 'drive') {
    // Use the engine sound's five speed bands for the simulated tach and lever.
    const speed = Math.hypot(P.vx, P.vz), band = Math.min(4, Math.floor(speed / 14));
    const reverse = P.vx * Math.sin(P.h) + P.vz * Math.cos(P.h) < 0;
    drawGau(speed * 2.237, 900 + 7100 * Math.min(1, speed / 14 - band), speed < .1 ? 0 : reverse ? -1 : band + 1);
  }
  if(dirtGL.isContextLost()){dirtGraphicsFailure();return;} try{renderer.render(scene,camera);}catch(e){console.error(e);dirtGraphicsFailure();return;} requestAnimationFrame(frame);
}
// Alameda instrument artwork and animated shift gate.
const GAU=$('gau'),GX=GAU.getContext('2d'),SHF=$('shf'),SHX=SHF.getContext('2d');
const DSH={bg:null,d:0,x:0,y:0,t:0,g:null};
/* owner 2026-12-04: a more lifelike silver case: polished steel catching the sky above and the road below, brushed rings, a bevel and sharp glints */
function dshSteel(g,a,stops){if(!g.createConicGradient)return swMetal(g,-90,-90,90,90);const q=g.createConicGradient(a,0,0);for(let k=0;k<stops.length;k++)q.addColorStop(k/(stops.length-1),stops[k]);return q;}
/* owner 2026-12-04: the rims of the stopwatches and the gear plate are black enamel, fifty years in use: flaked at the edges, crowns and pushers down to a tarnished silver, finely scratched.
   Seeded, and drawn once into the cached backgrounds. shape draws the bare metal; wear takes the paint off. */
function wornEnamel(g,x0,y0,w,h,seed,shape,sheen,wear){const d=DSH.d||1;let s=seed*7919+11;const rn=()=>(s=s*16807%2147483647)/2147483647;
  const mk=()=>{const e=document.createElement('canvas');e.width=Math.ceil(w*d);e.height=Math.ceil(h*d);const q=e.getContext('2d');q.setTransform(d,0,0,d,-x0*d,-y0*d);return[e,q];},put=(q,e)=>q.drawImage(e,x0,y0,e.width/d,e.height/d);
  const[m,mg]=mk();shape(mg);mg.globalCompositeOperation='source-atop';mg.fillStyle='rgba(188,184,172,.42)';mg.fillRect(x0,y0,w,h);
  for(let i=0;i<150;i++){const x=x0+rn()*w,y=y0+rn()*h,r=1.5+rn()*rn()*w*.085,col=['104,80,46','58,58,52','128,108,74','236,233,222'][rn()*4|0],q=mg.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+col+',.5)');q.addColorStop(1,'rgba('+col+',0)');mg.fillStyle=q;mg.fillRect(x-r,y-r,r*2,r*2);}
  for(let i=0;i<w*h/9;i++){mg.fillStyle=rn()<.5?'rgba(40,32,20,.28)':'rgba(255,252,240,.22)';mg.fillRect(x0+rn()*w,y0+rn()*h,.6,.6);}
  const[p,pg]=mk();put(pg,m);pg.globalCompositeOperation='source-atop';pg.fillStyle='rgba(10,10,11,.93)';pg.fillRect(x0,y0,w,h);sheen(pg);
  // one ragged flake of lost paint, long along a: a brown tarnished lip round bare metal
  const chip=(x,y,a,len,wid)=>{const n=9+(rn()*6|0),V=[];for(let i=0;i<n;i++){const t=(i+rn()*.7)/n*6.2832,f=.35+rn()*.95;V.push([Math.cos(t)*len*f,Math.sin(t)*wid*f]);}
    pg.save();pg.translate(x,y);pg.rotate(a);for(const[op,col,grow]of[['source-atop','rgba(104,86,62,.8)',.75],['destination-out','#000',0]]){pg.globalCompositeOperation=op;pg.fillStyle=col;pg.beginPath();V.forEach(([u,v],i)=>pg[i?'lineTo':'moveTo'](u+Math.sign(u)*grow,v+Math.sign(v)*grow));pg.closePath();pg.fill();}pg.restore();};
  // a hair scratch: through the paint
  const scratch=(x,y,a,l,o)=>{pg.globalCompositeOperation='destination-out';pg.strokeStyle='rgba(0,0,0,'+o.toFixed(2)+')';pg.lineWidth=.3+rn()*.35;pg.beginPath();pg.moveTo(x,y);pg.quadraticCurveTo(x+Math.cos(a)*l*.5+(rn()-.5)*2,y+Math.sin(a)*l*.5+(rn()-.5)*2,x+Math.cos(a)*l,y+Math.sin(a)*l);pg.stroke();};
  wear(pg,chip,scratch,rn);put(g,m);put(g,p);}
function dshMetal(g,R){   /* owner 2026-12-12: plain round dials, no stopwatch crown, pushers or hanging loop */
  swRing(g,R,dshSteel(g,-2.2,['#f8fafc','#9ea3aa','#e9ebee','#6a6e75','#585b60','#b9bdc3','#ffffff','#8a8f96','#6a6d73','#d8dbdf','#8c9097','#f8fafc']));
  g.lineWidth=.45;for(let r=R*.945;r<R*.995;r+=.8){g.strokeStyle=((r*7)|0)%2?'rgba(255,255,255,.28)':'rgba(20,22,28,.2)';g.beginPath();g.arc(0,0,r,0,7);g.stroke();}
  swRing(g,R*.94,dshSteel(g,.95,['#ffffff','#8b9097','#6a6d72','#cfd3d8','#8d9298','#f4f6f8','#70747a','#56585c','#aeb2b8','#ffffff']));swRing(g,R*.9,'#55565a');swRing(g,R*.885,dshSteel(g,-.6,['#dfe2e6','#8a8e95','#f7f9fb','#64676d','#b4b8be','#dfe2e6']));}
function dshCase(g,R){g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=R*.2;g.shadowOffsetY=R*.07;swRing(g,R,'#0b0b0c');g.restore();
  const arc=(q,r,a0,a1,w,c)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.arc(0,0,r,a0,a1);q.stroke();};
  wornEnamel(g,-R*1.15,-R*1.62,R*2.3,R*2.77,R|0,q=>dshMetal(q,R),q=>{   // the lacquer's own highlights, so the black still reads as a rounded case
      q.lineCap='round';arc(q,R*.993,0,6.2832,.8,'rgba(215,215,208,.3)');arc(q,R*.94,0,6.2832,1,'rgba(0,0,0,.9)');arc(q,R*.93,2.9,5.4,1,'rgba(225,228,232,.34)');arc(q,R*.893,0,6.2832,1.6,'rgba(0,0,0,.9)');arc(q,R*.878,.1,2.4,.9,'rgba(225,222,212,.3)');
      for(const[a,s,w,o]of[[-2.75,1.15,.026,.1],[-2.5,.62,.012,.34],[.6,.5,.014,.17]]){arc(q,R*.968,a,a+s,R*w,'rgba(235,240,246,'+o+')');}},
    (q,chip,scratch,rn)=>{const on=(r,a,len,wid)=>chip(Math.cos(a)*r,Math.sin(a)*r,a+1.5708+(rn()-.5)*.35,len,wid);
      for(const[r,n,sz]of[[.997,24,1.2],[.941,13,.85],[.888,8,.62]])for(let k=0;k<n;k++){const a=rn()*6.2832,big=.35+rn()*rn()*1.2;on(R*r,a,R*.034*sz*big,R*.013*sz*big);for(let j=rn()*6|0;j>0;j--)on(R*(r-rn()*.016),a+(rn()-.5)*.2,R*(.003+rn()*.011),R*(.002+rn()*.005));}
      for(const[a0,span,n]of[[.45,.55,16],[2.55,.42,12],[-2.3,.22,7]]){q.globalCompositeOperation='destination-out';q.strokeStyle='rgba(0,0,0,.3)';q.lineWidth=R*.028;q.lineCap='round';q.beginPath();q.arc(0,0,R*.98,a0,a0+span);q.stroke();   // where a thumb has rubbed it for years
        for(let k=0;k<n;k++){const t=rn(),e=Math.sin(t*3.1416);on(R*(.993-rn()*.028),a0+t*span,R*(.015+rn()*.036*e),R*(.005+rn()*.019*e));}}
      for(const[a,w,h]of[[0,.13,.2],[.62,.07,.17],[-.62,.07,.17]]){q.save();q.rotate(a);const top=-R-R*h*1.35,hh=R*h*.85,ww=R*w;
        q.globalCompositeOperation='destination-out';q.fillStyle='rgba(0,0,0,.42)';q.fillRect(-ww,top,ww*2,hh*.22);for(let x=-ww*.8;x<=ww*.81;x+=ww*.2){if(rn()<.8){q.fillStyle='rgba(0,0,0,'+(.2+rn()*.5).toFixed(2)+')';q.fillRect(x-.5,top+rn()*hh*.3,.9,hh*(.25+rn()*.65));}}q.restore();
        const at=(u,v,len,wid,t)=>chip(Math.cos(a)*u-Math.sin(a)*v,Math.sin(a)*u+Math.cos(a)*v,a+t,len,wid);
        for(let k=0;k<17;k++)at((rn()-.5)*ww*1.9,top+rn()*hh*.2,ww*(.14+rn()*.3),ww*(.07+rn()*.13),(rn()-.5)*.3);for(let k=0;k<9;k++)at((rn()<.5?-1:1)*ww*(.82+rn()*.18),top+rn()*hh,hh*(.08+rn()*.18),ww*.07,1.5708);at((rn()-.5)*ww,top+hh,ww*.24,ww*.07,0);}
      for(let k=0;k<26;k++){const a=Math.PI*(.84+rn()*1.32),r=R*(.23+(rn()-.35)*.03);chip(Math.cos(a)*r,-R*1.27+Math.sin(a)*r,a+1.5708,R*(.006+rn()*.026),R*(.003+rn()*.008));}
      for(let k=0;k<R*1.5;k++){const a=rn()*6.2832,r=R*(.89+rn()*.11);scratch(Math.cos(a)*r,Math.sin(a)*r,a+1.5708+(rn()-.5)*1.1,1.5+rn()*rn()*R*.13,.15+rn()*.5);}
      for(let k=0;k<40;k++)scratch((rn()-.5)*R*.5,-R*(1.08+rn()*.42),rn()*6.3,1+rn()*6,.2+rn()*.5);});
  g.lineCap='round';for(const[a,s,w,o]of[[-2.4,.34,.01,.75],[-1.2,.1,.008,.55]]){g.strokeStyle='rgba(255,255,255,'+o+')';g.lineWidth=R*w;g.shadowColor='#fff';g.shadowBlur=R*.05;g.beginPath();g.arc(0,0,R*.968,a,a+s);g.stroke();g.shadowBlur=0;}
  g.strokeStyle='rgba(0,0,0,.75)';g.lineWidth=1;g.beginPath();g.arc(0,0,R,0,7);g.stroke();}
// the black frame of the gear plate: flaked at the corners and edges, where the plate has been knocked and handled
function dshRim(g,w,h){const B=7.5,path=q=>{q.beginPath();q.roundRect(-w/2,-h/2,w,h,13);q.roundRect(-w/2+B,-h/2+B,w-B*2,h-B*2,7);};
  wornEnamel(g,-w/2,-h/2,w,h,w|0,q=>{path(q);q.fillStyle=swMetal(q,-w/2,-h/2,w*.45,h*.6);q.fill('evenodd');},q=>{path(q);const l=q.createLinearGradient(-w/2,-h/2,w/2,h/2);l.addColorStop(0,'rgba(235,238,242,.22)');l.addColorStop(.4,'rgba(255,255,255,0)');l.addColorStop(1,'rgba(235,225,205,.1)');q.fillStyle=l;q.fill('evenodd');
      q.strokeStyle='rgba(220,218,208,.32)';q.lineWidth=.8;q.beginPath();q.roundRect(-w/2+1.2,-h/2+1.2,w-2.4,h-2.4,12);q.stroke();},
    (q,chip,scratch,rn)=>{const edge=(inset,len,wid)=>{const side=rn()*4|0,t=(rn()-.5),flat=side<2,x=flat?t*(w-22):(side===2?-1:1)*(w/2-inset),y=flat?(side?1:-1)*(h/2-inset):t*(h-22);chip(x,y,(flat?0:1.5708)+(rn()-.5)*.3,len,wid);return[x,y,flat];};
      for(let k=0;k<22;k++){const b=.35+rn()*rn()*1.3,[x,y,f]=edge(rn()*1.2,4*b,1.7*b);for(let j=rn()*5|0;j>0;j--)chip(x+(rn()-.5)*(f?14:4),y+(rn()-.5)*(f?4:14),rn()*3,.4+rn()*1.3,.3+rn()*.7);}
      for(let k=0;k<12;k++)edge(B-.3,1+rn()*3.5,.5+rn()*1.1);
      for(const[sx,sy,m]of[[-1,-1,.8],[1,-1,.55],[-1,1,.6],[1,1,1.3]])for(let k=0;k<13*m;k++){const t=rn(),a=Math.atan2(sy,sx)+(t-.5)*1.5;chip(sx*(w/2-13)+Math.cos(a)*(13-rn()*4),sy*(h/2-13)+Math.sin(a)*(13-rn()*4),a+1.5708,1+rn()*4.5*m,.6+rn()*1.9*m);}
      for(let k=0;k<110;k++){const side=rn()*4|0,flat=side<2,t=rn()-.5;scratch(flat?t*w:(side===2?-1:1)*(w/2-rn()*B),flat?(side?1:-1)*(h/2-rn()*B):t*h,rn()<.7?(flat?0:1.5708)+(rn()-.5)*.8:rn()*6.3,1.5+rn()*9,.2+rn()*.5);}});
  g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=.9;g.beginPath();g.roundRect(-w/2+B,-h/2+B,w-B*2,h-B*2,7);g.stroke();
  // the bare face has aged too: faint tarnish and a few scratches
  let s=1970;const rn=()=>(s=s*16807%2147483647)/2147483647;g.save();g.beginPath();g.roundRect(-w/2+B,-h/2+B,w-B*2,h-B*2,7);g.clip();for(let i=0;i<30;i++){const x=(rn()-.5)*w,y=(rn()-.5)*h,r=4+rn()*18,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(112,88,52,.17)');q.addColorStop(1,'rgba(112,88,52,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);}
  g.lineWidth=.35;for(let i=0;i<45;i++){const x=(rn()-.5)*w,y=(rn()-.5)*h,a=rn()*6.3,l=2+rn()*13;g.strokeStyle=rn()<.5?'rgba(255,255,255,.5)':'rgba(45,40,32,.35)';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}g.restore();}
function dshDial(g,R,mx,step,label,unit,red){dshCase(g,R);const D=R*.855,q=g.createRadialGradient(0,-D*.35,D*.1,0,0,D);q.addColorStop(0,'#262628');q.addColorStop(1,'#060607');swRing(g,D,q);const A=v=>-Math.PI*.75+v/mx*Math.PI*1.5;
  if(red){g.strokeStyle='#b8321e';g.lineWidth=D*.09;g.beginPath();g.arc(0,0,D*.91,A(red)-Math.PI/2,A(mx)-Math.PI/2);g.stroke();}
  g.strokeStyle='#eadfc0';for(let k=0;k<=mx/step*5;k++){const a=A(k*step/5),mj=k%5===0,r=D*(mj?.8:.89);g.lineWidth=D*(mj?.028:.012);g.beginPath();g.moveTo(Math.sin(a)*D*.96,-Math.cos(a)*D*.96);g.lineTo(Math.sin(a)*r,-Math.cos(a)*r);g.stroke();}
  g.fillStyle='#f1e6c6';g.textAlign='center';g.textBaseline='middle';const fine=mx>100;g.font='700 '+(D*(fine?.122:.165)).toFixed(1)+'px "Arial Narrow",Arial';for(let n=0;n<=mx;n+=step){const a=A(n),k=fine?.66:.62;g.fillStyle=red&&n>red?'#ff7a5c':'#f1e6c6';g.fillText(n,Math.sin(a)*D*k,-Math.cos(a)*D*k);}g.fillStyle='#f1e6c6';
  swMaker(g,D,-D*.35);g.font='700 '+(D*.14).toFixed(1)+'px Arial';g.fillText(label,0,D*.5);g.fillStyle='#c9b98e';g.font='600 '+(D*.085).toFixed(1)+'px Arial';g.fillText(unit,0,D*.68);}
const DSH_P={'-1':[-1,-1],0:[0,0],1:[-1,1],2:[0,-1],3:[0,1],4:[1,-1],5:[1,1]};
function dshPlate(g,w,h){g.fillStyle=swMetal(g,0,0,w*.9,h*1.2);g.beginPath();g.roundRect(-w/2,-h/2,w,h,13);g.fill();g.save();g.clip();for(let y=-h/2;y<h/2;y+=1.4){g.fillStyle=((y+h)*7|0)%3?'rgba(255,255,255,.13)':'rgba(30,30,36,.14)';g.fillRect(-w/2,y,w,.6);}g.restore();g.strokeStyle='rgba(20,20,24,.8)';g.lineWidth=1.2;g.beginPath();g.roundRect(-w/2,-h/2,w,h,13);g.stroke();dshRim(g,w,h);
  for(const sx of[-1,1])for(const sy of[-1,1]){g.save();g.translate(sx*(w/2-13),sy*(h/2-13));swRing(g,3.6,'#55585d');swRing(g,2.8,swMetal(g,-3,-3,3,3));g.strokeStyle='#26282c';g.lineWidth=1;g.beginPath();g.moveTo(-2,-1.5);g.lineTo(2,1.5);g.stroke();g.restore();}
  const sl=(x0,y0,x1,y1)=>{for(const[lw,c]of[[13,'#8d9095'],[10.5,'#050506']]){g.strokeStyle=c;g.lineWidth=lw;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}};const X=33,Y=33;
  for(const x of[-X,0,X])sl(x,-Y,x,Y);sl(-X,0,X,0);g.strokeStyle='#050506';g.lineWidth=10.5;for(const x of[-X,0,X]){g.beginPath();g.moveTo(x,-Y);g.lineTo(x,Y);g.stroke();}
  g.fillStyle='#17181a';g.font='700 11px "Arial Narrow",Arial';g.textAlign='center';g.textBaseline='middle';for(const[k,t]of[[-1,'R'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']]){const p=DSH_P[k];g.fillText(t,p[0]*X,p[1]*(Y+15));}}
/* owner 2026-12-04: the figures as on a 1970s flip clock: white numerals on black leaves split across the middle; a leaf drops when its figure changes */
function drawGau(mph,rpm,gear){const d=Math.min(2,devicePixelRatio||1),W=432,H=304;
  sizeInstrument(GAU,W,H,d);sizeInstrument(SHF,150,170,d);
  if(!DSH.bg||DSH.d!==d){DSH.d=d;const e=DSH.bg=document.createElement('canvas');e.width=W*d;e.height=H*d;const g=e.getContext('2d');g.setTransform(d,0,0,d,0,0);g.save();g.translate(308,180);dshDial(g,118,240,20,'MPH','SPEED',175);g.restore();g.save();g.translate(86,180);dshDial(g,79,10,1,'RPM','x 1000',8);g.restore();
    const p=DSH.pl=document.createElement('canvas');p.width=150*d;p.height=170*d;const h=p.getContext('2d');h.setTransform(d,0,0,d,0,0);h.translate(75,88);dshPlate(h,136,148);}
  const c=GX;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W*d,H*d);c.drawImage(DSH.bg,0,0);c.setTransform(d,0,0,d,0,0);
  for(const[x,v,mx,R_]of[[308,mph,240,118],[86,rpm/1000,10,79]]){const D=R_*.855;c.save();c.translate(x,180);swHand(c,-Math.PI*.75+clamp(v/mx,0,1)*Math.PI*1.5,D*.88,D*.07,D*.22,'#e0452a');swRing(c,D*.085,dshSteel(c,-1,['#fff','#6a6e75','#e8eaee','#3c3f45','#fff']));swRing(c,D*.025,'#141414');swGlass(c,R_);c.restore();}
  /* the lever: it goes back to the middle rail, across, and into the new gear */
  const now=performance.now(),dt=Math.min(.1,(now-DSH.t)/1000);DSH.t=now;const tg=DSH_P[gear]||DSH_P[0];let step=dt*9;
  while(step>1e-4){const ax=Math.abs(tg[0]-DSH.x),ay=Math.abs(tg[1]-DSH.y);if(ax>.001){if(Math.abs(DSH.y)>.001){const s=Math.min(step,Math.abs(DSH.y));DSH.y-=Math.sign(DSH.y)*s;step-=s;}else{const s=Math.min(step,ax);DSH.x+=Math.sign(tg[0]-DSH.x)*s;step-=s;}}else if(ay>.001){const s=Math.min(step,ay);DSH.y+=Math.sign(tg[1]-DSH.y)*s;step-=s;}else break;}
  {const s=SHX;s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,150*d,170*d);s.drawImage(DSH.pl,0,0);s.setTransform(d,0,0,d,0,0);}
  {const c=SHX;c.save();c.translate(75,88);const kx=DSH.x*33,ky=DSH.y*33,bx=kx*1.12,by=ky*.86-13;
  c.lineCap='round';c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=9;c.beginPath();c.moveTo(kx+3,ky+3);c.lineTo(bx+9,by+14);c.stroke();swRing(c,0,'#000');c.strokeStyle=swMetal(c,kx-5,0,kx+5,0);c.lineWidth=7;c.beginPath();c.moveTo(kx,ky);c.lineTo(bx,by);c.stroke();
  c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(bx+9,by+15,19,13,0,0,7);c.fill();c.translate(bx,by);const q=c.createRadialGradient(-7,-9,1,0,0,22);q.addColorStop(0,'#9a9ca2');q.addColorStop(.18,'#3a3b40');q.addColorStop(.55,'#0c0c0e');q.addColorStop(1,'#000');swRing(c,21,q);
  c.strokeStyle='#f4f2ea';c.lineWidth=1.3;c.beginPath();c.arc(0,0,11.5,0,7);c.stroke();c.fillStyle='#f4f2ea';c.font='italic 700 12px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('VQ',0,.5);c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-8,-12,6,3,-.7,0,7);c.fill();c.restore();}}
function swMaker(g,D,y){['GOLDBERG','WATCHWORKS BK'].forEach((t,i)=>swCaps(g,t,0,y+i*D*.093,D*(i?.061:.082),p=>'700 '+p.toFixed(1)+'px "Arial Narrow",Arial'));}
// the maker's name set as the owner wants it (2026-12-11): each word's first letter (G, W, B) full size, the rest of the word a point smaller, sitting on the same line
function swCaps(g,t,x,y,px,font,k=.86){const al=g.textAlign,bl=g.textBaseline,w=[];g.textAlign='left';g.textBaseline='alphabetic';
  const parts=[];for(const word of t.split(' ')){if(parts.length)parts.push([' ',px*k]);parts.push([word[0],px],[word.slice(1),px*k]);}
  let W=0;for(const[s,p]of parts){g.font=font(p);const m=g.measureText(s).width;w.push(m);W+=m;}
  let cx=x-(al==='center'?W/2:al==='right'?W:0);const by=y+px*.36;parts.forEach(([s,p],i)=>{g.font=font(p);g.fillText(s,cx,by);cx+=w[i];});g.textAlign=al;g.textBaseline=bl;}
function swMetal(g,x0,y0,x1,y1){const q=g.createLinearGradient(x0,y0,x1,y1);for(const[p,c]of[[0,'#fdfdfb'],[.18,'#a6a8ac'],[.34,'#eceeee'],[.52,'#6e7176'],[.68,'#d9dad8'],[.84,'#4c4f54'],[1,'#c4c5c4']])q.addColorStop(p,c);return q;}
function swRing(g,r,c){g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,7);g.fill();}
function swHand(g,a,len,wd,tail,c){g.save();g.rotate(a);g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=wd*1.2;g.shadowOffsetX=wd*.7;g.shadowOffsetY=wd*.9;g.fillStyle=c;g.beginPath();g.moveTo(-wd/2,0);g.lineTo(-wd*.12,-len);g.lineTo(wd*.12,-len);g.lineTo(wd/2,0);g.lineTo(wd*.3,tail);g.lineTo(-wd*.3,tail);g.closePath();g.fill();if(tail>wd*3){g.beginPath();g.arc(0,tail,wd*.95,0,7);g.fill();}g.restore();}
function swGlass(g,R){const q=g.createLinearGradient(-R,-R,R*.4,R*.6);q.addColorStop(0,'rgba(255,255,255,.2)');q.addColorStop(.42,'rgba(255,255,255,.05)');q.addColorStop(.43,'rgba(255,255,255,0)');swRing(g,R*.855,q);}
if(mode==='desk'&&introTime===0){desk.present(0);desk.introductionCamera(camera,0);sky.position.copy(camera.position);}
advance(H, 0); try{renderer.render(scene,camera);if(dirtGL.isContextLost())dirtGraphicsFailure();else{if(!openingPending&&!gravePreviewPending)$('load')?.remove();requestAnimationFrame(frame);}}catch(e){console.error(e);dirtGraphicsFailure();}
window.__dirt = {giant,puffs:PUFFS,playground,swarms,shoe,millipedes,burrows,wrecks,LOOSE,step,advance,damageImpact,releaseCanisters,parkedAt:i=>parked.get(i)?.root,lightAt:p=>{sun.target.position.set(p.x,0,p.z);sun.position.copy(sun.target.position).addScaledVector(SUNDIR,120);sun.target.updateMatrixWorld();},bigfoot,redRock,rivalTick,setRival,get rival(){return rival;},get rivalRig(){return rivalRig;},get neonSign(){return entranceDamage?{position:entranceDamage.position.clone(),state:entranceDamage.state()}:null;},scenery, toxicFauna, cemetery:encounters.cemeteryScene, playCemetery:beginCemeteryFilm, get cemeteryActive(){return !!cemeteryFilm;}, P, T, auto, place, camera, start, toDesk, pick, desk, pit, PIT, get sw() { return sw; }, get lastK() { return lastK; }, get pitCaptures(){return pitCaptures;},get blastCount(){return blastCount;},get damageMode(){return progressiveDamage;},get loose() { return LOOSE.length; }, get looseAt() { return LOOSE.length ? LOOSE[0].m.position : null; }, get mode() { return mode; }, renderer, scene, get car() { return car; }, set cam(v) { cam = v; },
  run(sec) { for (let i = 0; i < sec * 60; i++) advance(1 / 60, i / 60); renderer.render(scene, camera); },
  sim(sec, cb) { for (let i = 0; i < sec * 60; i++) { advance(1 / 60, i / 60); cb && cb(); } }};
// ---------- pieces that come off a vehicle: the sugarcane that spills on a hard landing ----------
// A piece is flung with the vehicle's own speed plus a random kick, tumbles, bounces on the ground and then lies still, flat.
function dropLoose(L) { scene.remove(L.m); if(L.disposeGeometry)L.m.geometry?.dispose(); }
function clearLoose() { wrecks.clear(); LOOSE.forEach(dropLoose); LOOSE.length = 0; }
// Every cylinder leaves the truck, tumbles, and goes off where it lands.
function releaseCanisters(root,vx,vz){root.updateWorldMatrix(true,true);const ins=[];root.traverse(o=>{if(o.isInstancedMesh&&o.count===32&&o.visible)ins.push(o);});if(!ins.length)return;
  const M=new THREE.Matrix4(),c=new THREE.Vector3(),out=[];
  for(let k=0;k<32;k++){const g=new THREE.Group();ins.forEach((o,j)=>{o.getMatrixAt(k,M);M.premultiply(o.matrixWorld);const m=new THREE.Mesh(o.geometry,o.material);M.decompose(m.position,m.quaternion,m.scale);if(!j)c.copy(m.position).add(tv.set(0,.75,0).applyQuaternion(m.quaternion));m.position.sub(c);m.castShadow=!j;g.add(m);});g.position.copy(c);out.push({obj:g,r:.24,flat:false,explosive:true});}
  for(const o of ins)o.visible=false;const at=LOOSE.length;fling(out,vx*.7,vz*.7,1);
  LOOSE.slice(-32).forEach((L,i)=>{const a=R(0,6.283),v=R(2,9);L.vx=vx*.45+Math.cos(a)*v;L.vz=vz*.45+Math.sin(a)*v;L.vy=R(4,15);L.fuse=i%4===0?0:R(.1,2.6);});
  canisterBlast(root.getWorldPosition(new THREE.Vector3()).add(tv.set(0,1.6,0)));impactShake=Math.max(impactShake,1.6);
}
function fling(list, vx, vz, power) {
  for (const e of list) {   // a stalk (geometry, material, matrix) or a whole piece of the vehicle (obj, its radius, whether it lies along its length)
    let m; if (e.obj) { m = e.obj; } else { m = new THREE.Mesh(e.geo, e.mat); e.matrix.decompose(m.position, m.quaternion, m.scale); m.castShadow = true; }
    scene.add(m);
    LOOSE.push({m, rad: e.obj ? e.r : 0, disposeGeometry:!!e.disposeGeometry, explosive:!!e.explosive, flat: e.obj ? e.flat : true, vx: vx * .55 + R(-4, 4) * power, vy: R(3, 9) * power, vz: vz * .55 + R(-4, 4) * power, wx: R(-7, 7), wy: R(-3, 3), wz: R(-7, 7), rest: 0, bounces: 0});
  }
  while (LOOSE.length > 260) dropLoose(LOOSE.shift());
}
function looseStep(dt) {
  const blasts=[];
  for (const L of LOOSE) {
    if (L.rest) continue; const m = L.m; if(L.fuse>0)L.fuse-=dt;
    L.vy -= GRAV * dt; m.position.x += L.vx * dt; m.position.y += L.vy * dt; m.position.z += L.vz * dt;
    tq.setFromAxisAngle(tv.set(L.wx, L.wy, L.wz).normalize(), Math.hypot(L.wx, L.wy, L.wz) * dt); m.quaternion.premultiply(tq);
    const gy = ground(m.position.x, m.position.z) + .03 + (L.rad || 0);
    if (m.position.y <= gy) {
      m.position.y = gy; L.bounces++;
      if(L.explosive&&L.fuse>0){L.fuse-=.4;if(L.bounces>3){L.vy=0;L.vx*=.9;L.vz*=.9;}else{L.vy*=-.4;L.vx*=.7;L.vz*=.7;}continue;}
      if(L.explosive){L.rest=1;L.exploded=true;blasts.push(m.position.clone());continue;}
      if (L.bounces > 3 || Math.abs(L.vy) < 2.2) {   // settled: lie flat, the way it fell
        L.rest = 1; if (!L.flat) continue; tv.set(0, 1, 0).applyQuaternion(m.quaternion); tv.y = 0; if (tv.lengthSq() < 1e-4) tv.set(1, 0, 0); tv.normalize();
        m.quaternion.setFromUnitVectors(UP, tv); m.rotateOnAxis(UP, 0);
      } else { L.vy *= -.35; L.vx *= .6; L.vz *= .6; L.wx *= .5; L.wy *= .5; L.wz *= .5; }
    }
  }
  for(let i=LOOSE.length-1;i>=0;i--)if(LOOSE[i].exploded){dropLoose(LOOSE[i]);LOOSE.splice(i,1);}
  for(const p of blasts)canisterBlast(p);
}
function canisterBlast(p){
  blastCount++;blastLight.position.copy(p);blastLight.position.y+=1.2;blastFlash=1;
  for(let i=0;i<14;i++){const a=R(0,6.283),v=R(1,8);puff(p.x,p.y+R(.2,1.4),p.z,Math.cos(a)*v,Math.sin(a)*v,R(.7,1.5),R(.22,.55),.95,i%2?0xffb13e:0xff571d);}
  for(let i=0;i<9;i++)puff(p.x+R(-.6,.6),p.y+R(.4,1.6),p.z+R(-.6,.6),R(-2.5,2.5),R(-2.5,2.5),R(1.6,2.8),R(.45,.95),1,[0xfff0b0,0xffa030,0xff5a14][i%3]);
  for(let i=0;i<22;i++){const a=R(0,6.283),v=R(3,12);puff(p.x,p.y+.15,p.z,Math.cos(a)*v,Math.sin(a)*v,R(1,2.4),R(.9,2.1),.65,0xc7a173);}
  for(let i=0;i<9;i++)puff(p.x+R(-.7,.7),p.y+R(.6,2.4),p.z+R(-.7,.7),R(-1.6,1.6),R(-1.6,1.6),R(1.6,3),R(1.8,3.6),.62,0x3b3835);
  for(let i=0;i<12;i++){const m=new THREE.Mesh(blastRock,blastRockMat),r=R(.07,.24),a=R(0,6.283),v=R(4,13);m.scale.set(r,R(.55,1)*r,r);m.position.copy(p);m.position.y+=.25;scene.add(m);LOOSE.push({m,rad:r,flat:false,vx:Math.cos(a)*v,vy:R(3,11),vz:Math.sin(a)*v,wx:R(-8,8),wy:R(-8,8),wz:R(-8,8),rest:0,bounces:0});}
  while(LOOSE.length>260)dropLoose(LOOSE.shift());
  const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<45){impactShake=Math.max(impactShake,1.8*(1-d/45));thump(1-d/50);}
}
function damageImpact(hit,landing=false){
  if(!progressiveDamage||!car||hit<.65)return;
  const cargo=car.gulfCargo;
  if(cargo&&cargo.t<0&&(landing?hit>=4.2:hit>=1.8)){
    cargo.t=0;say('GULF TRANSPORTER · CARGO RELEASE');impactShake=Math.max(impactShake,.8);
  }
  // A car should last a good few laps: ordinary landings and scrapes wear it slowly, only real crashes count as hard hits (owner 2026-12-26).
  if(car.V.key==='gas'&&!car.gasGone&&(landing?hit>=9:hit>=2.2)){car.gasGone=true;releaseCanisters(car.root,P.vx,P.vz);say('GAS CANISTERS!');}
  car.damage=(car.damage||0)+hit*(landing?.12:.34);
  // Hard impacts are counted separately from cosmetic shedding. A single collision cannot count repeatedly.
  const now=performance.now()/1000;
  if(hit>=(landing?13:2.6)&&now-(car.lastHardHit??-100)>2.5){
    car.lastHardHit=now;car.hardHits=(car.hardHits||0)+1;
    car.damageSide=car.damageSide||((Math.random()<.5)?-1:1);
    if(car.hardHits===8||car.hardHits===13){say(car.hardHits===8?'SUSPENSION DAMAGED':'VEHICLE BARELY HOLDING TOGETHER');impactShake=Math.max(impactShake,1.25);}
  }
  if(landing&&car.V.truck){
    if(car.burgerLoad&&hit>=3){const n=car.burgerLoad.spill(hit,P);if(n)say('BURGER SPILL!');}
    if(car.V.key==='cane'&&hit>=4){const spilled=car.D.spillLoad(hit);fling(spilled,P.vx,P.vz,.7+hit/12);}
    if(hit>=10&&!car.D.cabGone){const pieces=car.D.loseCab();if(pieces.length){fling(pieces,P.vx,P.vz,1.4);cam=1;impactShake=Math.max(impactShake,2);say('CAB BROKEN OFF');P.vx*=.75;P.vz*=.75;}}
  }
  if(car.damage>=3&&car.D.shed){const h=Math.min(9,car.damage);fling(car.D.shed(Math.min(5,Math.ceil(h/3)),h),P.vx,P.vz,.55+hit/15);car.damage=Math.max(0,car.damage-3);}
}
// hitting something solid: a dull thud, a short jolt of the body and a puff of dust, nothing springs back
function bump(v) {
  if(mode==='drive'&&!sw&&v>.15)damageImpact(v*3);
  thump(Math.min(.9, v * 1.2)); P.vsq -= clamp(v * 3, 0, 3.5);
  const fx = Math.sin(P.h), fz = Math.cos(P.h); for (let i = 0; i < 4; i++) puff(P.x + fx * 2.2 + R(-.8, .8), ground(P.x, P.z) + .4, P.z + fz * 2.2 + R(-.8, .8), R(-1.5, 1.5), R(-1.5, 1.5), R(.9, 1.6), R(.7, 1.3), .3);
}
