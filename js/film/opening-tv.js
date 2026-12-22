// ENV_NEW_LeMansOpeningTVRoom_01 -- isolated opening scene, shared renderer.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export function makeOpeningTV(renderer) {
  const room=new T.Scene(), camera=new T.PerspectiveCamera(37,1,.015,35), look=new T.Vector3();
  room.background=new T.Color(0x777777);
  const mat=(c,r=.75,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const plaster=mat(0xb6b6b6,.94), floor=mat(0x969696,.48), metal=mat(0x353535,.42,.65), dark=mat(0x181818,.62), trim=mat(0x6b6b6b,.3,.75);
  const grain=document.createElement('canvas');grain.width=256;grain.height=256;
  const ctx=grain.getContext('2d');let seed=23;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  ctx.fillStyle='#444444';ctx.fillRect(0,0,256,256);
  for(let n=0;n<950;n++){const x=rnd()*256,y=rnd()*256,v=40+Math.floor(rnd()*45);ctx.strokeStyle='rgba('+v+','+v+','+v+',.36)';ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+50,y+2,x+150,y-3,x+260,y+4);ctx.stroke();}
  const woodMap=new T.CanvasTexture(grain);woodMap.colorSpace=T.SRGBColorSpace;woodMap.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const wood=mat(0xffffff,.55);wood.map=woodMap;
  const concrete=document.createElement('canvas');concrete.width=concrete.height=256;
  const cg=concrete.getContext('2d'), pix=cg.createImageData(256,256);
  for(let j=0;j<pix.data.length;j+=4){const v=190+Math.floor(rnd()*38);pix.data[j]=pix.data[j+1]=pix.data[j+2]=v;pix.data[j+3]=255;}
  cg.putImageData(pix,0,0);const ct=new T.CanvasTexture(concrete);ct.wrapS=ct.wrapT=T.RepeatWrapping;ct.repeat.set(4,4);ct.colorSpace=T.SRGBColorSpace;plaster.map=ct;floor.map=ct;
  function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;room.add(o);return o;}
  const box=(w,h,d,m,x,y,z,round=0)=>mesh(round?new RoundedBoxGeometry(w,h,d,3,round):new T.BoxGeometry(w,h,d),m,x,y,z);
  function rod(a,b,r1,r2,m,n=16){a=new T.Vector3(...a);b=new T.Vector3(...b);const v=b.clone().sub(a),o=mesh(new T.CylinderGeometry(r2,r1,v.length(),n),m,...a.clone().add(b).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
  box(7.5,.12,9,floor,0,-.06,1.2);box(7.5,4.2,.15,plaster,0,2.1,-3.3);box(.15,4.2,9,plaster,3.75,2.1,1.2);
  // Left industrial window, surrounded by wall panels, with slender deep mullions.
  const wx=-3.75;box(.15,1.05,9,plaster,wx,.525,1.2);box(.15,.45,9,plaster,wx,3.975,1.2);
  box(.15,2.7,1.4,plaster,wx,2.4,-2.6);box(.15,2.7,3.1,plaster,wx,2.4,4.15);
  for(let z=-1.9;z<=2.65;z+=.65)box(.075,2.7,.045,metal,wx,2.4,z);
  for(let y=1.05;y<=3.76;y+=.675)box(.075,.045,4.55,metal,wx,y,.375);
  room.add(new T.HemisphereLight(0xffffff,0x777777,1.3));
  const sun=new T.DirectionalLight(0xffffff,3.1);sun.position.set(-6,5.7,3.7);sun.target.position.set(0,.6,-1.25);room.add(sun,sun.target);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:18});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.015;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
  // CRT cabinet: 620 x 380 x 580 mm, four tapered splayed legs.
  box(.62,.44,.38,wood,0,.36,0,.016);box(.606,.428,.035,dark,0,.36,.194,.012);
  box(.481,.397,.026,metal,-.061,.36,.219,.021);
  box(.455,.357,.015,dark,-.061,.36,.238,.019);
  const screenGeo=new T.PlaneGeometry(.430,.320,40,32);
  const pos=screenGeo.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i)/.215,y=pos.getY(i)/.160;pos.setZ(i,.022*(1-.58*x*x-.42*y*y));}screenGeo.computeVertexNormals();
  let tex=null;
  const u={feed:{value:null},t:{value:0},signal:{value:0},aspect:{value:1.777},finalMix:{value:0}};
  const vert='varying vec2 uvv;void main(){uvv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  const screenMat=new T.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:`
    varying vec2 uvv; uniform sampler2D feed;uniform float t,signal,aspect;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec2 p=uvv*2.-1.;float mask=1.-smoothstep(.94,1.,pow(abs(p.x),7.)+pow(abs(p.y),7.));
      vec2 v=uvv;v.x+=(uvv.y-.5)*.0015*sin(t*17.);v.y+=sin(t*2.)*.0015;
      vec2 q=v; if(aspect>1.3333) q.x=.5+(q.x-.5)*1.3333/aspect;else q.y=.5+(q.y-.5)*aspect/1.3333;
      vec3 f=texture2D(feed,clamp(q,0.,1.)).rgb;float l=dot(f,vec3(.299,.587,.114));
      float n=hash(floor(v*vec2(420.,320.))+floor(t*29.));float scan=.91+.09*sin(v.y*1800.);
      float bar=(v.y-fract(t*.18))/.07;float hum=.08*exp(-bar*bar);float value=mix(.19+.65*n,l*.92+.045*(n-.5),signal)*scan+hum*(1.-signal*.8);
      value*=1.-.16*dot(p,p);gl_FragColor=vec4(vec3(max(0.,value)*mask),1.);}`});
  const scr=mesh(screenGeo,screenMat,-.061,.36,.249);scr.castShadow=false;
  // Rotary dials: metal skirts, black radial faces and pointer marks.
  const cx=.237;
  for(const y of [.49,.383]){rod([cx,y,.208],[cx,y,.239],.042,.042,trim,32);rod([cx,y,.24],[cx,y,.253],.033,.031,dark,32);rod([cx,y,.253],[cx,y,.267],.017,.014,metal,32);for(let j=0;j<12;j++){const a=j*Math.PI/6;box(.0025,.005,.001,trim,cx+.035*Math.sin(a),y+.035*Math.cos(a),.254).rotation.z=-a;}box(.0025,.014,.002,trim,cx,y+.008,.268);}
  for(let j=0;j<18;j++)box(.108,.0015,.006,dark,.236,.174+j*.0052,.216);
  for(const x of [.218,.257])rod([x,.152,.212],[x,.152,.236],.012,.009,trim,20);
  box(.30,.29,.07,dark,0,.36,-.21,.016);
  for(let j=0;j<16;j++)box(.004,.063,.004,metal,-.20+j*.026,.54,-.197);
  for(const x of [-.255,.255])for(const z of [-.136,.136])rod([x*1.09,.002,z*1.20],[x,.15,z],.010,.018,wood,18);
  rod([0,.58,-.012],[0,.60,-.012],.026,.017,metal);
  rod([-.012,.6,-.012],[-.145,.84,-.047],.0027,.0013,trim,12);
  rod([.012,.6,-.012],[.21,.92,-.05],.0027,.0013,trim,12);
  const cord=new T.CatmullRomCurve3([new T.Vector3(.16,.21,-.227),new T.Vector3(.26,.045,-.32),new T.Vector3(.38,.009,-.47),new T.Vector3(.5,.009,-.49),new T.Vector3(.52,.009,-.38),new T.Vector3(.4,.009,-.35),new T.Vector3(.36,.009,-.45),new T.Vector3(.57,.009,-.65)]);
  mesh(new T.TubeGeometry(cord,60,.003,7,false),dark,0,0,0);
  const overlay=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);ortho.position.z=1;
  const blendMat=new T.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:'varying vec2 uvv;uniform sampler2D feed;uniform float finalMix;void main(){gl_FragColor=vec4(texture2D(feed,uvv).rgb,finalMix);}',transparent:true,depthTest:false,depthWrite:false});
  const blend=new T.Mesh(new T.PlaneGeometry(2,2),blendMat);overlay.add(blend);
  const size=new T.Vector2(), origin=new T.Vector2(0,0);
  return {render(t){
    renderer.getDrawingBufferSize(size);if(!size.x||!size.y)return;
    if(!tex||tex.image.width!==size.x||tex.image.height!==size.y){tex?.dispose();tex=new T.FramebufferTexture(size.x,size.y);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;u.feed.value=tex;}
    renderer.setRenderTarget(null);renderer.copyFramebufferToTexture(origin,tex);
    u.aspect.value=camera.aspect=size.x/size.y;camera.updateProjectionMatrix();u.t.value=t;u.signal.value=smooth(2.2,3.6,t);
    const k=smooth(3.6,8.5,t),dist=Math.min(.32,.43/camera.aspect)/(2*Math.tan(T.MathUtils.degToRad(camera.fov*.5)))*.82;
    camera.position.set(2.1*(1-k)-.061*k,1.55*(1-k)+.36*k,5.2*(1-k)+(.269+dist)*k);
    look.set(-.061*k,.86*(1-k)+.36*k,-.25*(1-k)+.269*k);camera.lookAt(look);
    const old=renderer.autoClear;try{renderer.autoClear=true;renderer.render(room,camera);
      u.finalMix.value=smooth(7.7,8.5,t);if(u.finalMix.value>0){renderer.autoClear=false;renderer.render(overlay,ortho);}
    }finally{renderer.autoClear=old;}
  },dispose(){tex?.dispose();woodMap.dispose();ct.dispose();sun.shadow.dispose();const gs=new Set(),ms=new Set();for(const s of [room,overlay])s.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);});for(const g of gs)g.dispose();for(const m of ms)m.dispose();}};
}
