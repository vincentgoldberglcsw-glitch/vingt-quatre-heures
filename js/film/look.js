// The look of the opening film: Ektachrome slide stock, and the full-screen pass that lays it over a rendered frame.
import * as THREE from 'three';
export const FILM_VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
// input is the finished picture in display colour. Dense blacks leaning blue, strong cyans and reds, creamy highlights with
// a red-orange halo, fine grain, a touch of gate weave and flicker, the odd speck of dust. Kept crisp: a light unsharp mask.
export const filmShader = () => ({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, res: { value: new THREE.Vector2(1280, 720) }, fade: { value: 1 }, flash: { value: 0 }, old: { value: 0 } },   // old: 1 = a worn, faded print (the countdown)
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float time,fade,flash,old;uniform vec2 res;varying vec2 vUv;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  vec3 S(vec2 u){return texture2D(tDiffuse,u).rgb;}
  void main(){
    float fr=floor(time*24.);
    vec2 uv=vUv+vec2(n(vec2(time*7.,1.))-.5,n(vec2(time*6.,9.))-.5)/res*1.4;
    uv+=(vec2(h(vec2(floor(time*18.),61.)),h(vec2(floor(time*18.),67.)))-.5)/res*vec2(2.2,3.6)*old;
    uv=(uv-.5)*.996+.5;vec2 px=1./res,d=uv-.5;float asp=res.x/res.y;
    vec3 c=S(uv);
    vec3 bl=(S(uv+vec2(px.x,0.))+S(uv-vec2(px.x,0.))+S(uv+vec2(0.,px.y))+S(uv-vec2(0.,px.y)))*.25;
    c+=(c-bl)*.42;
    vec3 hal=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.39996,r=(2.+float(i))*res.y/720.;hal+=max(S(uv+vec2(cos(a),sin(a))*r*px)-.8,0.);}
    c+=hal/12.*vec3(1.25,.45,.2);
    c=clamp(c,0.,1.);
    vec3 s=c*c*(3.-2.*c);c=mix(c,s,.46);                                   // the steep slide curve
    float l=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(l),c,1.2);
    c.r*=1.+.05*smoothstep(.1,.6,c.r-c.g);                                  // reds and oranges sing
    c+=(1.-smoothstep(0.,.55,l))*vec3(-.012,.004,.028);                     // blue-cyan in the shadows
    c+=smoothstep(.45,1.,l)*vec3(.022,.008,-.022);                          // warm cream in the lights
    c=min(c,vec3(1.));c=c*.968+.014;
    vec2 v=d*vec2(asp,1.)/asp;c*=1.-smoothstep(.12,.42,dot(v,v)+d.y*d.y*.35)*.55;
    c*=1.+(h(vec2(fr,3.))-.5)*.045;
    vec2 gp=vUv*res/(1.35*max(1.,res.y/900.));float g=n(gp+h(vec2(fr,1.))*913.)-.5,g2=n(gp*.6+h(vec2(fr,2.))*517.)-.5;
    float w=.35+.65*(1.-abs(l-.45)*1.6);
    c+=(g*.105+vec3(g2,-g2*.5,-g)*.035)*w;
    for(int k=0;k<3;k++){vec2 q=vec2(h(vec2(fr,float(k)+11.)),h(vec2(fr,float(k)+23.)));float r=length((vUv-q)*vec2(asp,1.));if(h(vec2(fr,float(k)+31.))>.72)c*=1.-.6*(1.-smoothstep(.0008,.0022+.002*h(q),r));}
    float sx=h(vec2(floor(time*1.3),77.));if(h(vec2(floor(time*1.3),5.))>.7)c+=.07*(1.-smoothstep(0.,1.3*px.x,abs(vUv.x-sx-n(vec2(vUv.y*3.,time))*.004)));
    if(old>0.){float L=dot(c,vec3(.2126,.7152,.0722)),f=floor(time*18.);
      c=mix(c,vec3(L)*vec3(1.1,.97,.76)+vec3(.015,.008,0.),.6*old);                // the colour has gone: warm and brown
      c=c*(1.-.1*old)+vec3(.07,.055,.035)*old;                                    // faded, the blacks lifted
      c*=1.+(h(vec2(f,41.))-.5)*.14*old;                                          // the lamp flickers
      c+=(h(floor(vUv*res/2.2)+f*17.31)-.5)*.09*old;                              // coarse grain
      c*=1.-old*.4*smoothstep(.1,.5,dot(v,v)+d.y*d.y*.5);                         // dark corners
      for(int k=0;k<3;k++){float q=floor(time*(3.+float(k))),x=h(vec2(q,float(k)+91.)),w=n(vec2(vUv.y*5.,time*9.+float(k)))*.003;
        if(h(vec2(q,float(k)+97.))>.45)c+=(k==1?-.3:.22)*old*(1.-smoothstep(0.,1.6/res.x,abs(vUv.x-x-w)));}   // scratches running down the print
      float sp=length((vUv-vec2(h(vec2(f,131.)),h(vec2(f,137.))))*vec2(asp,1.));if(h(vec2(f,139.))>.6)c*=1.-.55*old*(1.-smoothstep(.003,.009,sp));}
    c=mix(c,vec3(1.,.96,.88),flash);
    float bar=max(0.,(1.-asp/1.85)*.5);c*=step(bar,vUv.y)*step(vUv.y,1.-bar);
    gl_FragColor=vec4(c*fade,1.);}`,
});
