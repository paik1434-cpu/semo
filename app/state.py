# -*- coding: utf-8 -*-
import json, Rhino
rg=Rhino.Geometry; d=Rhino.RhinoDoc.ActiveDoc
objs=[];kinds={};n=0
for o in d.Objects:
    ly=d.Layers[o.Attributes.LayerIndex].Name
    if ly==u"앱가이드": continue
    n+=1; g=o.Geometry; k=type(g).__name__; kinds[k]=kinds.get(k,0)+1
    if len(objs)<25:
        bb=g.GetBoundingBox(False); e={"type":k,"layer":ly,"min":[round(bb.Min.X,2),round(bb.Min.Y,2),round(bb.Min.Z,2)],"max":[round(bb.Max.X,2),round(bb.Max.Y,2),round(bb.Max.Z,2)],"selected":o.IsSelected(False)>0}
        if isinstance(g,rg.Curve): e["closed"]=g.IsClosed; e["length"]=round(g.GetLength(),2)
        if isinstance(g,rg.Brep): e["solid"]=g.IsSolid; e["faces"]=g.Faces.Count
        objs.append(e)
hist=[h for h in Rhino.RhinoApp.CommandHistoryWindowText.splitlines() if not any(w in h for w in (u"Client",u"client",u"Command execution",u"execute_rhino"))][-25:]
print("@@"+json.dumps({"units":str(d.ModelUnitSystem),"count":n,"kinds":kinds,"objects":objs,"command_history":hist},ensure_ascii=False))
