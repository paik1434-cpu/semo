# -*- coding: utf-8 -*-
import io, json, Rhino, rhinoscriptsyntax as rs, scriptcontext as sc
rg=Rhino.Geometry; d=Rhino.RhinoDoc.ActiveDoc; sc.doc=d
p=json.loads(io.open('__PARAMS__',encoding='utf-8').read())
u=Rhino.RhinoMath.UnitScale(d.ModelUnitSystem,Rhino.UnitSystem.Meters)
curves=[];faces=[];points=[];solids=[];layers={}
for o in d.Objects:
    ly=d.Layers[o.Attributes.LayerIndex]
    if ly.FullPath.startswith(u"앱가이드"): continue
    layers[ly.Name]=layers.get(ly.Name,0)+1
    if len(layers)>0 and layers[ly.Name]>300: continue
    g=o.Geometry
    if isinstance(g,rg.Curve): curves.append(g)
    elif isinstance(g,rg.Point): points.append(g.Location)
    else:
        b=g if isinstance(g,rg.Brep) else (g.ToBrep() if isinstance(g,(rg.Extrusion,rg.Surface)) else None)
        if b:
            if b.IsSolid: solids.append(b)
            for f in b.Faces: faces.append(f.DuplicateFace(False))
def area(f):
    a=rg.AreaMassProperties.Compute(f); return a.Area*u*u if a else 0
def near(a,b,tol=0.015): return abs(a-b)<=abs(b)*tol
areas=None
def P_(x): return rg.Point3d(x[0]/u,x[1]/u,x[2]/u)
def test(r):
    global areas
    k=r["k"]
    if k in ("area","apex") and areas is None: areas=[(area(f),f) for f in faces[:400]]
    if k=="area": c=len([1 for a,f in areas if near(a,r["v"])]); return c>=r["n"], u"%d개 필요, %d개 찾음"%(r["n"],c)
    if k=="curve": c=len([1 for x in curves if near(x.GetLength()*u,r["v"])]); return c>=r["n"], u"길이 %.2fm 곡선 %d개"%(r["v"],c)
    if k=="box":
        c=0
        for s in solids:
            bb=s.GetBoundingBox(True); dg=bb.Max-bb.Min
            if s.Faces.Count==6 and all(near(v*u,r["v"]) for v in (dg.X,dg.Y,dg.Z)): c+=1
        return c>=1, u"%dm 정육면체 %d개"%(r["v"],c)
    if k=="apex":
        for a,f in areas:
            if not near(a,r["area"]): continue
            m=rg.Mesh(); 
            for q in rg.Mesh.CreateFromBrep(f,rg.MeshingParameters.QualityRenderMesh) or []: m.Append(q)
            z=[v.Z*u for v in m.Vertices]
            if z and abs((max(z)-min(z))-r["v"])<0.25: return True,u"높이 %.2fm"%(max(z)-min(z))
            if z: return False,u"지붕 면은 있는데 높이가 %.2fm (목표 %.2f). Orient3Pt의 점 순서를 확인하세요"%(max(z)-min(z),r["v"])
        return False,u"1/8 지붕 면을 못 찾았어요"
    if k=="point":
        ok=any(q.DistanceTo(P_(r["p"]))*u<0.3 for q in points); return ok,u"점 (%s)"%", ".join(str(v) for v in r["p"])
    if k=="thru":
        items=faces if r.get("faces") else curves
        for it in items:
            good=True
            for x in r["pts"]:
                t=P_(x)
                if r.get("faces"): q=it.ClosestPoint(t)
                else:
                    ok_,par=it.ClosestPoint(t); q=it.PointAt(par)
                if q.DistanceTo(t)*u>0.2: good=False; break
            if good: return True,u"지정한 점들을 지나요"
        return False,u"점 (%s)을 지나야 해요"%") (".join(",".join(str(v) for v in x) for x in r["pts"])
    if k=="faces": return len(faces)>=r["n"], u"면 %d개 필요, %d개 있음"%(r["n"],len(faces))
    if k=="solids": return len(solids)>=r["n"], u"닫힌 입체 %d개 필요, %d개 있음"%(r["n"],len(solids))
    if k=="layer": c=layers.get(r["v"],0); return c>=r["n"], u"'%s' 레이어에 %d개"%(r["v"],c)
    return False,u"?"
lines=[];good=True
for r in p["rules"]:
    ok,info=test(r); good=good and ok
    lines.append((u"✔ " if ok else u"✘ ")+r.get("t",u"점")+u" — "+info)
head=u"통과! 다음 단계로 가요.\n" if good else u"아직이에요. 아래를 확인하세요.\n"
print("@@"+json.dumps({"ok":good,"msg":head+u"\n".join(lines)}))
