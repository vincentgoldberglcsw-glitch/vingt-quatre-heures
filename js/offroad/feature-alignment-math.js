// Dense feature-line comparison. Inputs are distinct corresponding reference
// and actual-model curves, in the same view. Never infer a feature from the
// silhouette, mix semantic features, or count resampling as independent evidence.
export function compareFeature(reference,model,ppm,{maxCorrespondenceMm=120,closed=false}={}){
  if(!(ppm>0)||!(maxCorrespondenceMm>0))throw Error('Valid scale and correspondence limit required');
  const validate=(p)=>Array.isArray(p)&&p.length>=2&&p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite));
  if(!validate(reference)||!validate(model))throw Error('Two finite ordered polylines required');
  const edges=(p)=>{const a=[];for(let i=0;i<p.length-1+(closed?1:0);i++){const A=p[i%p.length],B=p[(i+1)%p.length],dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy);if(len>1e-8)a.push({A,B,dx,dy,len});}return a;};
  const R=edges(reference),M=edges(model);if(!R.length||!M.length)throw Error('Degenerate feature');
  const scale=1000/ppm;
  const nearest=(p,es)=>{let best=null;for(const e of es){const u=Math.max(0,Math.min(1,((p[0]-e.A[0])*e.dx+(p[1]-e.A[1])*e.dy)/(e.len*e.len))),q=[e.A[0]+u*e.dx,e.A[1]+u*e.dy],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(!best||d<best.d)best={q,d,e,u};}return best;};
  // Signed residual in the left normal of the ordered reference tangent;
  // full Euclidean distance retained for endpoints and tangential mismatch.
  const rows=reference.map((p,i)=>{const a=reference[closed?(i+reference.length-1)%reference.length:Math.max(0,i-1)],b=reference[closed?(i+1)%reference.length:Math.min(reference.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),n=nearest(p,M),mm=n.d*scale;return {index:i,reference:p,model:n.q,distanceMm:mm,normalMm:len?((-dy*(n.q[0]-p[0])+dx*(n.q[1]-p[1]))/len)*scale:null,covered:mm<=maxCorrespondenceMm&&len>1e-8};});
  const ok=rows.filter(r=>r.covered),mean=(a)=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,max=(a)=>a.length?Math.max(...a):null;
  // Reverse coverage detects extra unmatched model segments. These are model
  // samples, not independent reference landmarks.
  const reverse=model.map(p=>nearest(p,R).d*scale);
  const endpoints=closed?null:[Math.hypot(reference[0][0]-model[0][0],reference[0][1]-model[0][1])*scale,Math.hypot(reference.at(-1)[0]-model.at(-1)[0],reference.at(-1)[1]-model.at(-1)[1])*scale];
  return {referenceLandmarks:reference.length,matchedLandmarks:ok.length,coverage:ok.length/reference.length,meanAbsNormalMm:mean(ok.map(r=>Math.abs(r.normalMm))),meanSignedNormalMm:mean(ok.map(r=>r.normalMm)),maxAbsNormalMm:max(ok.map(r=>Math.abs(r.normalMm))),maxDistanceMm:max(rows.map(r=>r.distanceMm)),reverseCoverage:reverse.filter(x=>x<=maxCorrespondenceMm).length/reverse.length,reverseMaxDistanceMm:max(reverse),endpointDistancesMm:endpoints,rows,diagnosticOnly:true};
}
