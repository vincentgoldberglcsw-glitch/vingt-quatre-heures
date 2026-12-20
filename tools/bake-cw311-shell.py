"""Bake the source control-rail mesh to a portable GLB and compact game mesh.
Exact cut lines for window and vent regions; triangle UV/normal buffers are generated offline.
Run export-cw311-shell.cjs first with --regions.
"""
import json,sys,base64,collections
from pathlib import Path
import numpy as np
from shapely.geometry import Polygon, box
from shapely.ops import triangulate
import trimesh
from matplotlib.path import Path as MPath
raw=json.load(open(sys.argv[1])); out=collections.defaultdict(list)
WIN=Polygon([[.66,.755],[.48,.87],[-.02,1.045],[-.40,1.045],[-.50,.79],[-.46,.755]])
QUARTER=Polygon([[-.59,1.03],[-.70,.995],[-.98,.885],[-.84,.795],[-.64,.86]])
x=np.linspace(-.85,.85,129); z=.95-(.95-.74)*(x/.7)**2
SCREEN=Polygon([(-.05,-.85),(-.05,.85)]+[(float(a),float(b)) for a,b in zip(z[::-1],x[::-1])]); REAR=box(-1.06,-.5,-.62,.5); VENT=box(-1.96,-.51,-1.57,.51)
LAMP=[Polygon([(1.78,sd*.35),(1.78,sd*.755),(2.005,sd*.71),(2.045,sd*.35)]) for sd in (-1,1)]

def coords(poly):return np.asarray(poly.exterior.coords)[:-1]
def cut(tris,axes,poly,k,default):
    if not len(tris):return
    q=tris[:,:,axes]; qmin=q.min(axis=1);qmax=q.max(axis=1);b=poly.bounds
    candidate=(qmax[:,0]>=b[0])&(qmin[:,0]<=b[2])&(qmax[:,1]>=b[1])&(qmin[:,1]<=b[3]);out[default].extend(tris[~candidate]); tris=tris[candidate];q=q[candidate]
    if not len(tris):return
    inside=MPath(coords(poly)).contains_points(q.reshape(-1,2),radius=1e-10).reshape(-1,3); full=inside.all(axis=1);out[k].extend(tris[full]);
    for t,p,ins in zip(tris[~full],q[~full],inside[~full]):
        shape=Polygon(p)
        if shape.area<1e-13:out[default].append(t);continue
        if not shape.intersects(poly):out[default].append(t);continue
        basis=np.vstack((p.T,np.ones(3)))
        try:inv=np.linalg.inv(basis)
        except np.linalg.LinAlgError:out[default].append(t);continue
        for geom,key in [(shape.intersection(poly),k),(shape.difference(poly),default)]:
            parts=[geom] if geom.geom_type=='Polygon' else list(getattr(geom,'geoms',[]))
            for part in parts:
                if part.geom_type!='Polygon' or part.area<1e-13:continue
                for tri in triangulate(part):
                    if not part.covers(tri.representative_point()):continue
                    xy=coords(tri); v=(np.c_[xy,np.ones(3)]@inv.T)@t
                    if np.dot(np.cross(v[1]-v[0],v[2]-v[0]),np.cross(t[1]-t[0],t[2]-t[0]))<0:v=v[[0,2,1]]
                    out[key].append(v)
for key,v in raw.items():
    t=np.asarray(v).reshape(-1,3,3)
    if key=='side':
        original=out['paint'];out['paint']=[];cut(t,[2,1],WIN,'pane','paint');t=np.asarray(out['paint']).reshape(-1,3,3);out['paint']=[];cut(t,[2,1],QUARTER,'pane','paint');t=np.asarray(out['paint']).reshape(-1,3,3);out['paint']=[]
        for lamp in LAMP:
            cut(t,[2,0],lamp,'lamp','paint');t=np.asarray(out['paint']).reshape(-1,3,3);out['paint']=[]
        out['paint']=original+list(t)
    elif key in ('roofo','roofc'):
        # Disjoint regions, sequential clipping with the previous paint remainder.
        original=out['paint'];out['paint']=[];cut(t,[2,0],SCREEN,'glass','paint');t=np.asarray(out['paint']).reshape(-1,3,3);out['paint']=[]
        cut(t,[2,0],REAR,'glass','paint');t=np.asarray(out['paint']).reshape(-1,3,3);out['paint']=[]
        for lamp in LAMP:
            cut(t,[2,0],lamp,'lamp','paint');t=np.asarray(out['paint']).reshape(-1,3,3);out['paint']=[]
        cut(t,[2,0],VENT,'vent','paint');out['paint']=original+out['paint']
    else:out[key if key in ('under','cap') else 'paint'].extend(t)
# Rebuild indexed geometry, preserving hard edges above 39 degrees and smoothing cross-segment boundaries.
# Vertices are shared by position; normals are selected by angle from incident face normals.
colors={'paint':[236,234,226,255],'cap':[236,234,226,255],'under':[25,25,26,255],'glass':[45,55,62,255],'pane':[45,55,62,255],'vent':[15,16,17,255],'lamp':[15,16,17,255]}
scene=trimesh.Scene();packed={}; stats={}
for key,lst in out.items():
    t=np.asarray(lst,dtype=np.float64).reshape(-1,3,3);
    # Loft strips are inward-wound; the cap is already outward.
    if key in ('paint','glass','pane','vent','lamp'):t=t[:,[0,2,1],:]
    n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); areas=np.linalg.norm(n,axis=1);t=t[areas>1e-10];n=n[areas>1e-10];areas=areas[areas>1e-10];n/=areas[:,None]
    # Exact shared vertex positions, including the curved window cut; use 0.01 mm welding tolerance.
    _,idx,iv=np.unique(np.round(t.reshape(-1,3)*100000).astype(np.int32),axis=0,return_index=True,return_inverse=True);v=t.reshape(-1,3)[idx];f=iv.reshape(-1,3)
    # Smooth normals across the surface, with angle-limited accumulation for deliberate edges.
    inc=collections.defaultdict(list)
    for j,face in enumerate(f):
        for vi in face:inc[int(vi)].append(j)
    P=[];N=[];F=[];cache={};threshold=np.cos(np.deg2rad(39))
    for j,face in enumerate(f):
        ff=[]
        for vi in face:
            adjacent=np.asarray(inc[int(vi)]); match=adjacent[(n[adjacent]@n[j])>=threshold]; ck=(int(vi),tuple(match))
            ix=cache.get(ck)
            if ix is None:
                norm=(n[match]*np.sqrt(areas[match,None])).sum(axis=0);norm/=max(np.linalg.norm(norm),1e-12);ix=len(P);cache[ck]=ix;P.append(v[vi]);N.append(norm)
            ff.append(ix)
        F.append(ff)
    P=np.asarray(P,dtype='<f4');N=np.asarray(N,dtype='<f4');F=np.asarray(F,dtype='<u4');assert np.isfinite(P).all() and np.isfinite(N).all() and F.max()<len(P)
    mesh=trimesh.Trimesh(vertices=P,faces=F,vertex_normals=N,process=False);mesh.visual=trimesh.visual.ColorVisuals(mesh,face_colors=colors[key]);scene.add_geometry(mesh,node_name=key,geom_name=key)
    enc=lambda a:base64.b64encode(a.tobytes()).decode('ascii');packed[key]={'p':enc(P),'n':enc(N),'i':enc(F)};stats[key]=[len(P),len(F)]
Path('js/offroad/cw311-shell-data.js').write_text('// Baked CW311 body, source control rails and exact glazing cut lines. Float32 positions/normals, Uint32 triangle indices.\nexport const SHELL='+json.dumps(packed,separators=(',',':'))+';\n')
scene.export('assets/references/CW311-shell.glb');Path('/tmp/cw_stats.json').write_text(json.dumps(stats));print(stats)
