// Showers of white-hot sparks: each one is a glowing streak drawn along its own flight, cooling from white to deep orange, bouncing as it lands.
import * as T from 'three';
export function makeSparks(scene,ground,max=900){
 const pos=new Float32Array(max*12),end=new Float32Array(max*12),tag=new Float32Array(max*8),heat=new Float32Array(max*4),ix=[];
 for(let i=0;i<max;i++){for(let k=0;k<4;k++){tag[(i*4+k)*2]=k&1?1:-1;tag[(i*4+k)*2+1]=k>1?1:0;}const a=i*4;ix.push(a,a+1,a+2,a+2,a+1,a+3);}
 const g=new T.BufferGeometry(),A=(n,a,s)=>{const b=new T.BufferAttribute(a,s);if(n!=='tag')b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b;};
 const pa=A('position',pos,3),ea=A('tail',end,3);A('tag',tag,2);const ha=A('heat',heat,1);g.setIndex(ix);g.setDrawRange(0,0);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{aspect:{value:1.8}},
  vertexShader:`attribute vec3 tail;attribute vec2 tag;attribute float heat;uniform float aspect;varying vec2 vT;varying float vH;
   void main(){vT=tag;vH=heat;vec4 a=projectionMatrix*viewMatrix*vec4(position,1.),b=projectionMatrix*viewMatrix*vec4(tail,1.);
   if(a.w<.1||b.w<.1){gl_Position=vec4(2.,2.,2.,1.);return;}
   vec2 d=(a.xy/a.w-b.xy/b.w)*vec2(aspect,1.);float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);vec2 n=vec2(-d.y,d.x);
   vec4 p=mix(a,b,tag.y);float w=max(.0022,.030/p.w)*(.55+.45*heat);p.xy+=(n*tag.x*w+d*w*(tag.y<.5?1.:-1.))/vec2(aspect,1.)*p.w;gl_Position=p;}`,
  fragmentShader:`varying vec2 vT;varying float vH;void main(){float core=pow(1.-abs(vT.x),1.6),along=1.-vT.y*.85;
   vec3 c=mix(vec3(1.,.22,.03),mix(vec3(1.,.62,.16),vec3(1.,.97,.86),smoothstep(.55,1.,vH)),smoothstep(.0,.6,vH));gl_FragColor=vec4(c*(1.2+2.2*vH*core),core*along*min(1.,vH*3.));}`});
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);
 const live=[],jets=[],R=(a,b)=>a+Math.random()*(b-a);
 mesh.onBeforeRender=r=>{const s=r.getDrawingBufferSize(new T.Vector2());m.uniforms.aspect.value=s.x/s.y;};
 function spark(x,y,z,vx,vy,vz,t){if(live.length>=max)live.shift();live.push({x,y,z,vx,vy,vz,t,life:t});}
 // n sparks from a point, thrown mainly along (dx,dy,dz)
 function burst(x,y,z,n,{dx=0,dy=1,dz=0,speed=9,spread=1,life=1.1}={}){for(let i=0;i<n;i++){const a=R(0,6.283),q=Math.acos(R(-1,1)),v=speed*Math.pow(Math.random(),.6);spark(x+R(-.15,.15),y+R(-.15,.15),z+R(-.15,.15),(dx+Math.cos(a)*Math.sin(q)*spread)*v,(dy*.8+Math.cos(q)*spread)*v,(dz+Math.sin(a)*Math.sin(q)*spread)*v,R(.35,1)*life);}}
 // a source that keeps spitting for t seconds
 function jet(x,y,z,t,rate,o){jets.push({x,y,z,t,rate,o,due:0});if(jets.length>40)jets.shift();}
 function tick(dt){
  for(let i=jets.length-1;i>=0;i--){const j=jets[i];j.t-=dt;if(j.t<=0){jets.splice(i,1);continue;}j.due+=dt*j.rate*(.35+1.3*Math.random());const n=Math.floor(j.due);j.due-=n;if(n)burst(j.x,j.y,j.z,n,j.o);}
  for(let i=live.length-1;i>=0;i--){const s=live[i];s.t-=dt;if(s.t<=0){live.splice(i,1);continue;}s.vy-=15*dt;const k=Math.exp(-.7*dt);s.vx*=k;s.vz*=k;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;const f=ground(s.x,s.z)+.03;if(s.y<f){s.y=f;s.vy=Math.abs(s.vy)*R(.25,.5);s.vx*=.7;s.vz*=.7;s.t*=.8;}}
  live.forEach((s,i)=>{const h=s.t/s.life,l=.055;for(let k=0;k<4;k++){const n=(i*4+k)*3;pos[n]=s.x;pos[n+1]=s.y;pos[n+2]=s.z;end[n]=s.x-s.vx*l;end[n+1]=s.y-s.vy*l;end[n+2]=s.z-s.vz*l;heat[i*4+k]=h;}});
  g.setDrawRange(0,live.length*6);if(live.length){pa.needsUpdate=ea.needsUpdate=ha.needsUpdate=true;}
 }
 return {burst,jet,tick,get count(){return live.length;}};
}
