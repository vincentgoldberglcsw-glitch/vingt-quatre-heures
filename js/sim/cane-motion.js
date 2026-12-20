// Bounded spring response for a loose but contained load. All units SI.
export function createCaneMotion(){return {x:0,vx:0,z:0,vz:0,roll:0,vr:0,pitch:0,vp:0,bob:0,vb:0,t:0};}
export function stepCaneMotion(s,dt,ax,ay,speed,roll,pitch,bump=0){
  if(!(dt>0))return s;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  let left=Math.min(dt,.15);speed=Math.min(35,Math.abs(speed));
  while(left>1e-8){const h=Math.min(1/120,left);left-=h;s.t+=h;
    const spring=(k,v,target,stiff,damp,max)=>{s[v]+=(stiff*(target-s[k])-damp*s[v])*h;s[k]+=s[v]*h;if(Math.abs(s[k])>max){s[k]=clamp(s[k],-max,max);s[v]=0;}};
    spring('x','vx',clamp(-ay*.012-roll*.20,-.075,.075),19,3.6,.085);
    spring('z','vz',clamp(-ax*.012-pitch*.14,-.085,.085),15,3.1,.10);
    spring('roll','vr',clamp(-ay*.008-roll*.15,-.035,.035),13,2.8,.043);
    spring('pitch','vp',clamp(ax*.005-pitch*.12,-.020,.020),18,3.3,.025);
    spring('bob','vb',Math.min(.055, speed*.0016)*(Math.sin(s.t*6.4)+.35*Math.sin(s.t*12.7))-Math.min(.065,bump*.16),22,3.4,.075);
  }return s;
}
