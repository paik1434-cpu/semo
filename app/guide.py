# -*- coding: utf-8 -*-
import io, json, Rhino, System, rhinoscriptsyntax as rs, scriptcontext as sc
rg=Rhino.Geometry; d=Rhino.RhinoDoc.ActiveDoc; sc.doc=d
p=json.loads(io.open('__PARAMS__',encoding='utf-8').read())
NAME=u"앱가이드"
def wipe():
    if rs.IsLayer(NAME):
        rs.LayerLocked(NAME,False); rs.LayerVisible(NAME,True)
        for o in d.Objects.FindByLayer(NAME) or []: d.Objects.Delete(o.Id,True)
wipe()
if p["mode"]=="show":
    cur=rs.CurrentLayer()
    if not rs.IsLayer(NAME): rs.AddLayer(NAME,(150,150,150))
    u=Rhino.RhinoMath.UnitScale(Rhino.UnitSystem.Meters,d.ModelUnitSystem)
    for pack,col in ((p["old"],System.Drawing.Color.FromArgb(150,150,150)),(p["neu"],System.Drawing.Color.FromArgb(194,85,44))):
        a=Rhino.DocObjects.ObjectAttributes(); a.LayerIndex=d.Layers.FindByFullPath(NAME,-1)
        a.ObjectColor=col; a.ColorSource=Rhino.DocObjects.ObjectColorSource.ColorFromObject
        T,L=pack
        if T:
            m=rg.Mesh()
            for i in range(0,len(T),3): m.Vertices.Add(T[i]*u,T[i+1]*u,T[i+2]*u)
            for i in range(0,len(T)//3,3): m.Faces.AddFace(i,i+1,i+2)
            m.Faces.CullDegenerateFaces(); m.Normals.ComputeNormals(); d.Objects.AddMesh(m,a)
        for i in range(0,len(L),6):
            d.Objects.AddLine(rg.Line(L[i]*u,L[i+1]*u,L[i+2]*u,L[i+3]*u,L[i+4]*u,L[i+5]*u),a)
    rs.CurrentLayer(cur); rs.LayerLocked(NAME,True)
    msg=u"라이노에 '앱가이드' 레이어로 보여줬어요 (잠겨 있어 작업에 방해되지 않아요)"
elif p["mode"]=="import":
    ln=u"가져온_"+p.get("from","model")
    if not rs.IsLayer(ln): rs.AddLayer(ln,(120,120,120))
    a=Rhino.DocObjects.ObjectAttributes(); a.LayerIndex=d.Layers.FindByFullPath(ln,-1)
    u=Rhino.RhinoMath.UnitScale(Rhino.UnitSystem.Meters,d.ModelUnitSystem)
    T,L=p["pack"]
    if T:
        m=rg.Mesh()
        for i in range(0,len(T),3): m.Vertices.Add(T[i]*u,T[i+1]*u,T[i+2]*u)
        for i in range(0,len(T)//3,3): m.Faces.AddFace(i,i+1,i+2)
        m.Faces.CullDegenerateFaces(); m.Vertices.CombineIdentical(True,True); m.Normals.ComputeNormals(); d.Objects.AddMesh(m,a)
    for i in range(0,len(L),6):
        d.Objects.AddLine(rg.Line(L[i]*u,L[i+1]*u,L[i+2]*u,L[i+3]*u,L[i+4]*u,L[i+5]*u),a)
    msg=u"가져왔어요"
else: msg=u"가이드를 지웠어요"
d.Views.Redraw()
print("@@"+json.dumps({"ok":True,"msg":msg}))
