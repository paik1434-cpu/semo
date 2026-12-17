# -*- coding: utf-8 -*-
import json, Rhino
rg=Rhino.Geometry; d=Rhino.RhinoDoc.ActiveDoc
u=Rhino.RhinoMath.UnitScale(d.ModelUnitSystem,Rhino.UnitSystem.Meters)
objs=[o for o in d.Objects if o.Visible and d.Layers[o.Attributes.LayerIndex].IsVisible and d.Layers[o.Attributes.LayerIndex].Name!=u"앱가이드"]
sel=[o for o in objs if o.IsSelected(False)>0]
T=[];L=[];n=0
def pt(A,p): A.extend((round(p.X*u,3),round(p.Y*u,3),round(p.Z*u,3)))
for o in (sel or objs):
    g=o.Geometry
    if isinstance(g,rg.Curve):
        ok,pl=g.TryGetPolyline()
        if not ok:
            c=g.ToPolyline(0,0,0.05,0,0,0.01/u,0,0,True)
            ok,pl=c.TryGetPolyline()
        for i in range(pl.Count-1): pt(L,pl[i]); pt(L,pl[i+1])
    else:
        meshes=[]
        if isinstance(g,rg.Mesh): meshes=[g]
        else:
            b=g if isinstance(g,rg.Brep) else (g.ToBrep() if isinstance(g,(rg.Extrusion,rg.Surface)) else None)
            if b: meshes=rg.Mesh.CreateFromBrep(b,rg.MeshingParameters.Default) or []
        for m in meshes:
            for f in m.Faces:
                q=[f.A,f.B,f.C] if f.IsTriangle else [f.A,f.B,f.C,f.A,f.C,f.D]
                for i in q: pt(T,m.Vertices.Point3dAt(i))
    n+=1
    if len(T)+len(L)>1500000: raise Exception("too large: select objects to send")
print("@@"+json.dumps({"T":T,"L":L,"count":n,"selected":bool(sel)}))
