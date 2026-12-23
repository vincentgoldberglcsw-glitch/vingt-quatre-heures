// Bounded visual terrain attitude. Does not alter driving or creature AI.
export function groundTilt(sample,x,z,yaw,halfLength,halfWidth,dt,state={pitch:0,roll:0}){
 const fx=Math.sin(yaw),fz=Math.cos(yaw),lx=fz,lz=-fx,a=Math.max(.08,halfLength),b=Math.max(.06,halfWidth);
 const front=sample(x+fx*a,z+fz*a),back=sample(x-fx*a,z-fz*a),left=sample(x+lx*b,z+lz*b),right=sample(x-lx*b,z-lz*b);
 const clamp=(v,m)=>Math.max(-m,Math.min(m,v)),blend=1-Math.exp(-Math.max(0,Math.min(.05,dt))*9);
 const p=Number.isFinite(front-back)?clamp(-Math.atan2(front-back,2*a),.35):0,r=Number.isFinite(left-right)?clamp(Math.atan2(left-right,2*b),.30):0;
 state.pitch+=(p-state.pitch)*blend;state.roll+=(r-state.roll)*blend;return state;
}
