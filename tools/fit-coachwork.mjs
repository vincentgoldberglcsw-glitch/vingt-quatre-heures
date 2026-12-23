// Offline candidate optimizer adapted from owner-supplied Sonnet code. No game imports.
export function fitCoachwork({params, targets, measure, weights={},maxDelta={},locked=[],validate=()=>true,neighbors=[],bounds={},options={}}) {
  const o={maxIter:12,fdStep:1e-4,lambdaSmooth:1e-6,lambdaRidge:1e-7,mu:.01,tol:1e-5,...options};
  const p0={...params}, fixed=new Set(locked), names=Object.keys(p0).filter(k=>!fixed.has(k)&&(typeof maxDelta==='number'?maxDelta:maxDelta[k]??0)>0);
  const vec=v=>Array.isArray(v)?v:[v.x,v.y,v.z], dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const validNum=x=>Number.isFinite(x), limits=names.map(k=>{const m=typeof maxDelta==='number'?maxDelta:maxDelta[k], [a,b]=bounds[k]??[-Infinity,Infinity];return [Math.max(-1,(a-p0[k])/m),Math.min(1,(b-p0[k])/m),m]});
  if(!targets.length||Object.values(p0).some(x=>!validNum(x))||limits.some(([l,h,m])=>!validNum(m)||l>0||h<0)||Object.entries(bounds).some(([k,[l,h]])=>!(k in p0)||!(p0[k]>=l&&p0[k]<=h)))return {ok:false,reason:'invalid initial parameters, bounds or empty targets',params:p0};
  const n=names.length, index=new Map(names.map((k,i)=>[k,i]));
  const build=u=>Object.fromEntries(Object.entries(p0).map(([k,v])=>[k,index.has(k)?v+limits[index.get(k)][2]*u[index.get(k)]:v]));
  const evalAt=u=>{
    if(u.some((v,i)=>!validNum(v)||v<limits[i][0]-1e-12||v>limits[i][1]+1e-12))return null;
    const p=build(u); if(!validate(p))return null;
    const a=measure(p);if(a.length!==targets.length)throw Error('measurement length mismatch');
    const r=[],d=targets.map((t,j)=>{const w=Array.isArray(weights)?weights[j]??1:weights[t.id]??1;if(!validNum(w)||w<0)throw Error('invalid weight');const x=vec(a[j]),y=vec(t.position),e=x.map((v,i)=>(v-y[i])*(t.mask?.[i]??1));r.push(...e.map(v=>v*Math.sqrt(w)));return e;});
    const cost=dot(r,r);if(!validNum(cost))return null;
    const err=d.map(v=>Math.hypot(...v));return {p,r,d,cost,err};
  };
  const solve=(A,b)=>{const m=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let c=0;c<m;c++){let p=c;for(let i=c+1;i<m;i++)if(Math.abs(M[i][c])>Math.abs(M[p][c]))p=i;if(Math.abs(M[p][c])<1e-16)return null;[M[c],M[p]]=[M[p],M[c]];for(let i=c+1;i<m;i++){const f=M[i][c]/M[c][c];for(let j=c;j<=m;j++)M[i][j]-=f*M[c][j];}}const x=Array(m).fill(0);for(let i=m-1;i>=0;i--){let s=M[i][m];for(let j=i+1;j<m;j++)s-=M[i][j]*x[j];x[i]=s/M[i][i];}return x.every(validNum)?x:null;};
  const Q=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?o.lambdaRidge:0));
  for(const [a,b,w=1] of neighbors){if(!validNum(w)||w<0)throw Error('invalid neighbor weight');const i=index.get(a),j=index.get(b),s=o.lambdaSmooth*w;if(i!==undefined)Q[i][i]+=s;if(j!==undefined)Q[j][j]+=s;if(i!==undefined&&j!==undefined){Q[i][j]-=s;Q[j][i]-=s;}}
  const objective=(e,u)=>e.cost+u.reduce((s,x,i)=>s+x*dot(Q[i],u),0);
  const stats=e=>({mean:e.err.reduce((s,x)=>s+x,0)/e.err.length,max:Math.max(...e.err),weightedRms:Math.sqrt(e.cost/e.r.length)});
  let u=Array(n).fill(0),cur=evalAt(u);if(!cur)return {ok:false,reason:'initial geometry invalid',params:p0};
  const before=cur,influence={};let accepted=0,iterations=0,mu=o.mu;
  for(;iterations<o.maxIter&&n;){iterations++;
    const J=names.map((_,i)=>{const [lo,hi,m]=limits[i],h=o.fdStep/m;for(const sign of [1,-1]){const step=sign*Math.min(h,sign>0?hi-u[i]:u[i]-lo);if(Math.abs(step)<1e-10)continue;const v=u.slice();v[i]+=step;const e=evalAt(v);if(e)return e.r.map((x,j)=>(x-cur.r[j])/step);}return cur.r.map(()=>0);});
    if(iterations===1)targets.forEach((t,j)=>influence[t.id??j]=names.filter((_,i)=>J[i].slice(3*j,3*j+3).some(x=>Math.abs(x)>1e-7)));
    const A=J.map((ci,i)=>J.map((cj,j)=>dot(ci,cj)+Q[i][j])),g=J.map((ci,i)=>dot(ci,cur.r)+dot(Q[i],u));
    let next=null,nu=null;const prev=objective(cur,u);
    for(let tries=0;tries<8&&!next;tries++){const step=solve(A.map((r,i)=>r.map((x,j)=>x+(i===j?mu*Math.max(A[i][i],1e-9):0))),g.map(x=>-x));if(step)for(let scale=1;scale>=1/64;scale/=2){const v=u.map((x,i)=>Math.min(limits[i][1],Math.max(limits[i][0],x+scale*step[i]))),e=evalAt(v);if(e&&e.cost<cur.cost-1e-15&&objective(e,v)<prev-1e-15){next=e;nu=v;break;}}if(!next)mu*=5;}
    if(!next)break;cur=next;u=nu;accepted++;mu=Math.max(o.mu,mu/3);if((prev-objective(cur,u))/Math.max(prev,1e-15)<o.tol)break;
  }
  return {ok:true,params:cur.p,before:stats(before),after:stats(cur),iterations,accepted,influence,delta:Object.fromEntries(names.map(k=>[k,cur.p[k]-p0[k]])),remaining:targets.map((t,j)=>({id:t.id??j,error:cur.err[j],deviation:cur.d[j]}))};
}
