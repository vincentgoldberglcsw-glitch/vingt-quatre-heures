import vtk, numpy as np, trimesh, json, math
from vtk.util.numpy_support import numpy_to_vtk,numpy_to_vtkIdTypeArray
from pathlib import Path
root=Path(__file__).resolve().parents[1];scene=trimesh.load(root/'assets/references/CW311-shell.glb',force='scene');
colors={'paint':(.93,.92,.89),'cap':(.93,.92,.89),'under':(.10,.10,.11),'glass':(.14,.19,.23),'pane':(.14,.19,.23),'vent':(.06,.065,.07),'lamp':(.62,.64,.65)}
def actor(v,f,c,spec=.25,norm=None):
    pts=vtk.vtkPoints();pts.SetData(numpy_to_vtk(np.ascontiguousarray(v),deep=True));cells=vtk.vtkCellArray();cells.SetCells(len(f),numpy_to_vtkIdTypeArray(np.ascontiguousarray(np.c_[np.full(len(f),3),f],dtype=np.int64).ravel(),deep=True));p=vtk.vtkPolyData();p.SetPoints(pts);p.SetPolys(cells)
    if norm is not None:p.GetPointData().SetNormals(numpy_to_vtk(np.ascontiguousarray(norm,dtype=np.float32),deep=True))
    else:
        n=vtk.vtkPolyDataNormals();n.SetInputData(p);n.SplittingOff();n.ConsistencyOn();n.Update();p=n.GetOutput()
    m=vtk.vtkPolyDataMapper();m.SetInputData(p);a=vtk.vtkActor();a.SetMapper(m);pr=a.GetProperty();pr.SetColor(*c);pr.SetAmbient(.18);pr.SetDiffuse(.68);pr.SetSpecular(spec);pr.SetSpecularPower(36);return a
# Show exact baked shell and simple stand-in wheel visualization, same wheelbase/radius as game.
# Existing production wheels, grille, cockpit and small trim are not rendered in this independent check.
actors=[]
for key,mesh in scene.geometry.items():
 v=mesh.vertices.copy(); f=mesh.faces
 if key in ('vent','lamp'):
  depth=.025 if key=='vent' else .045
  # Mirror runtime recess; connect each cut boundary to its lowered floor.
  edges=np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),axis=1)
  # Merge creased vertex copies before counting physical edges.
  _,indices,inv=np.unique(np.round(v*1e5).astype('int64'),axis=0,return_index=True,return_inverse=True)
  edges=np.sort(inv[edges],axis=1);u,n=np.unique(edges,axis=0,return_counts=True);bound=u[n==1];a,b=v[indices[bound[:,0]]],v[indices[bound[:,1]]];c=b-[0,depth,0];d=a-[0,depth,0];q=np.stack([a,b,c,d],axis=1).reshape(-1,3);ii=np.arange(len(q)).reshape(-1,4);walls=np.vstack([ii[:,[0,1,2]],ii[:,[0,2,3]]]);actors.append(actor(q,walls,(.045,.045,.045) if key=='vent' else (.58,.59,.60),.25));v[:,1]-=depth
 actors.append(actor(v,f,colors[key], .5 if key in ('paint','cap','glass','pane') else .08,mesh.vertex_normals))
prof=np.array([[-.1,.19],[-.116,.205],[-.124,.25],[-.121,.29],[-.104,.31],[-.06,.318],[0,.32],[.06,.318],[.104,.31],[.121,.29],[.124,.25],[.116,.205],[.1,.19]])
for sd in (-1,1):
 for z in (1.2,-1.3):
  v=[];f=[];n=96
  for x,r in prof:
   for a in np.linspace(0,2*np.pi,n,endpoint=False):v.append([sd*(.775+x),.32+r*np.cos(a),z+r*np.sin(a)])
  for j in range(len(prof)-1):
   for i in range(n):a=j*n+i;b=j*n+(i+1)%n;f.extend([[a,b,b+n],[a,b+n,a+n]])
  actors.append(actor(np.array(v),np.array(f),(.055,.056,.058),.08))
  # Same turbine wheel face profile and slot pattern as runtime builder; simplified material.
  from shapely.geometry import Point,Polygon
  from shapely.ops import triangulate
  def revolve(profile,color):
   v=[];f=[];n=96
   for r,x in profile:
    for a in np.linspace(0,2*np.pi,n,endpoint=False):v.append([sd*(.775+x),.32+r*np.cos(a),z+r*np.sin(a)])
   for j in range(len(profile)-1):
    for i in range(n):a=j*n+i;b=j*n+(i+1)%n;f.extend([[a,b,b+n],[a,b+n,a+n]])
   actors.append(actor(np.array(v),np.array(f),color,.35))
  revolve([(.196,-.1),(.19,.075),(.198,.083),(.197,.092),(.186,.09),(.178,.076),(.17,.05)],(.87,.86,.82))
  revolve([(.17,.03),(.12,.026),(.06,.024),(.001,.024)],(.085,.085,.085))
  shape=Point(0,0).buffer(.176,64)
  for k in range(20):
   a=k/20*2*np.pi;r0=.135;r1=.169;da=.091
   shape=shape.difference(Polygon([(r*np.cos(a+d),r*np.sin(a+d)) for r,d in [(r0,-da),(r0,da),(r1,da),(r1,-da)]]))
  faces=[];verts=[]
  for t in triangulate(shape):
   if not shape.covers(t.representative_point()):continue
   q=list(t.exterior.coords)[:3];i=len(verts);verts += [[sd*.841,.32+y,z+x] for x,y in q];faces.append([i,i+1,i+2])
  actors.append(actor(np.array(verts),np.array(faces),(.87,.86,.82),.45))
  revolve([(.066,.07),(.05,.082),(.03,.088),(.001,.09)],(.90,.89,.85))
  revolve([(.036,.086),(.036,.104),(.001,.104)],(.81,.81,.80))
# Draw the extracted fixture geometry, with simplified primitive shading and no texture maps.
from scipy.spatial.transform import Rotation
from trimesh.transformations import translation_matrix

def rgb(m):
 c=m.get('color',{});c=c.get('hex',None) if isinstance(c,dict) else c
 while isinstance(c,dict):c=c.get('hex')
 if c is None:return (.72,.72,.70)
 return tuple(((int(c)>>i)&255)/255 for i in (16,8,0))
def mat(o):
 r=o.get('rotation',{});p=o.get('position',{});M=np.eye(4);M[:3,:3]=Rotation.from_euler('XYZ',[r.get(k,0) for k in 'xyz']).as_matrix();M[:3,3]=[p.get(k,0) for k in 'xyz'];return M

def fixture(o,parent):
 M=parent@mat(o)
 if 'geo' in o:
  g=o['geo'];typ=g['type'];a=g['args'];c=rgb(o['mat']); mesh=None
  try:
   if typ=='sheet':
    mesh=trimesh.Trimesh(vertices=np.array(g['attributes']['position']['array']).reshape(-1,3),faces=np.array(g['index']).reshape(-1,3),process=False)
   elif typ=='box':mesh=trimesh.creation.box(extents=a[:3])
   elif typ=='cyl':
    mesh=trimesh.creation.cylinder(radius=(a[0]+a[1])/2,height=a[2],sections=32);axis=a[3];mesh.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[0,1,0]) if axis=='x' else trimesh.transformations.rotation_matrix(np.pi/2,[1,0,0]) if axis=='y' else np.eye(4))
   elif typ=='sphere':mesh=trimesh.creation.icosphere(subdivisions=2,radius=a[0])
   elif typ=='circle':mesh=trimesh.creation.cylinder(radius=a[0],height=.001,sections=32)
   elif typ=='torus':
    mesh=trimesh.creation.torus(major_radius=a[0],minor_radius=a[1],major_sections=40,minor_sections=10)
    axis=a[2];mesh.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[0,1,0]) if axis=='x' else trimesh.transformations.rotation_matrix(np.pi/2,[1,0,0]) if axis=='y' else np.eye(4))
   elif typ=='plane':
    # Texture-only decals are omitted; opaque plate is represented by a pale rectangle.
    if o['mat'].get('transparent'):mesh=None
    else:mesh=trimesh.creation.box(extents=[a[0],a[1],.0005])
   elif typ=='tube':
    q=np.array(a[0]);pts=vtk.vtkPoints();pts.SetData(numpy_to_vtk(q,deep=True));ln=vtk.vtkCellArray();ln.InsertNextCell(len(q)+(1 if a[2] else 0));
    for i in range(len(q)):ln.InsertCellPoint(i)
    if a[2]:ln.InsertCellPoint(0)
    poly=vtk.vtkPolyData();poly.SetPoints(pts);poly.SetLines(ln);t=vtk.vtkTubeFilter();t.SetInputData(poly);t.SetRadius(a[1]);t.SetNumberOfSides(10);t.CappingOn();t.Update();tri=vtk.vtkTriangleFilter();tri.SetInputConnection(t.GetOutputPort());tri.Update();from vtk.util.numpy_support import vtk_to_numpy
    po=tri.GetOutput();mesh=trimesh.Trimesh(vertices=vtk_to_numpy(po.GetPoints().GetData()),faces=vtk_to_numpy(po.GetPolys().GetData()).reshape(-1,4)[:,1:],process=False)
   if mesh is not None:
    for tr in g.get('transforms',[]):
     if tr[0]=='scale':mesh.apply_scale(tr[1:])
     else:mesh.apply_transform(trimesh.transformations.rotation_matrix(tr[1],{'rx':[1,0,0],'ry':[0,1,0],'rz':[0,0,1]}[tr[0]]))
    mesh.apply_transform(M);actors.append(actor(mesh.vertices,mesh.faces,c,.25))
  except Exception as e:raise RuntimeError((typ,str(e))) from e
 for ch in o.get('children',[]):fixture(ch,M)
fixture(json.load(open(__import__('sys').argv[1])),np.eye(4))
ren=vtk.vtkRenderer();ren.SetBackground(.105,.118,.14);ren.SetBackground2(.29,.32,.35);ren.GradientBackgroundOn();ren.AutomaticLightCreationOff()
for a in actors:ren.AddActor(a)
# Neutral studio floor for readable stance; not part of the vehicle mesh.
floor=vtk.vtkPlaneSource();floor.SetOrigin(-12,-.008,-12);floor.SetPoint1(12,-.008,-12);floor.SetPoint2(-12,-.008,12);mp=vtk.vtkPolyDataMapper();mp.SetInputConnection(floor.GetOutputPort());fl=vtk.vtkActor();fl.SetMapper(mp);fl.GetProperty().SetColor(.24,.25,.26);fl.GetProperty().SetAmbient(.4);ren.AddActor(fl)
for pos,intensity in [((4,7,5),1.0),((-5,3,2),.5),((2,4,-6),.8)]:
 l=vtk.vtkLight();l.SetPosition(*pos);l.SetFocalPoint(0,.6,0);l.SetIntensity(intensity);ren.AddLight(l)
w=vtk.vtkRenderWindow();w.SetOffScreenRendering(1);w.SetSize(1600,1000);w.SetMultiSamples(8);w.AddRenderer(ren)
for name,pos in [('front',(7.5,3.4,8.8)),('rear',(7.5,3.0,-8.8)),('side',(10,1.6,0))]:
 c=ren.GetActiveCamera();c.SetPosition(*pos);c.SetFocalPoint(0,.57,0);c.SetViewUp(0,1,0);c.ParallelProjectionOn();c.SetParallelScale(1.82 if name!='side' else 1.65);ren.ResetCameraClippingRange();w.Render();f=vtk.vtkWindowToImageFilter();f.SetInput(w);f.Update();out=vtk.vtkPNGWriter();out.SetFileName(str(root/'assets/references'/('CW311-review-'+name+'.png')));out.SetInputConnection(f.GetOutputPort());out.Write()
