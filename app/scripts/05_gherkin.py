#! python 2
# -*- coding: utf-8 -*-
# 30 St Mary Axe
# 실행: Rhino 명령창에 ScriptEditor -> 이 파일 열기 -> F5
import math, System, Rhino, rhinoscriptsyntax as rs, scriptcontext as sc
rg=Rhino.Geometry; pi=math.pi; P=rg.Point3d; V=rg.Vector3d
d=Rhino.RhinoDoc.ActiveDoc; sc.doc=d
UNIT=Rhino.RhinoMath.UnitScale(Rhino.UnitSystem.Meters, d.ModelUnitSystem)   # 계산은 미터, 문서 단위로 자동 변환

def add(g,layer,ox):
    if not rs.IsLayer(layer): rs.AddLayer(layer)
    h=g.Duplicate()
    h.Transform(rg.Transform.Scale(P(0,0,0),UNIT))
    if isinstance(h,rg.Mesh): i=d.Objects.AddMesh(h)
    elif isinstance(h,rg.Brep): i=d.Objects.AddBrep(h)
    elif isinstance(h,rg.Extrusion): i=d.Objects.AddExtrusion(h)
    else: i=d.Objects.AddCurve(h)
    rs.ObjectLayer(i,layer); return i

def tube(c,r,layer,ox):
    for b in rg.Brep.CreatePipe(c,r,False,rg.PipeCapMode.Flat,True,0.001,0.02) or []: add(b,layer,ox)

def prism(pts,h,layer,ox):
    c=rg.Polyline(list(pts)+[pts[0]]).ToNurbsCurve()
    s=rg.Surface.CreateExtrusion(c,V(0,0,h)).ToBrep().CapPlanarHoles(0.001)
    add(s,layer,ox)

def gherkin():
    prof=rg.Curve.CreateInterpolatedCurve([P(24.6,0,0),P(27.2,0,35),P(28.07,0,70),P(26.3,0,105),P(21.0,0,135),P(15.0,0,157.8)],3)
    dome=rg.Curve.CreateInterpolatedCurve([P(15.0,0,157.8),P(10.5,0,170),P(5.5,0,176.8),P(0.02,0,179.8)],3)
    def rad(z):
        c=prof if z<=157.8 else dome
        ev=rg.Intersect.Intersection.CurvePlane(c,rg.Plane(P(0,0,z),V(0,0,1)),0.001)
        return ev[0].PointA.X if ev and ev.Count else 0.02
    FH=4.15
    for i in range(38):
        z=i*FH; R=rad(z)-0.6; rot=math.radians(5*i); pts=[]
        for k in range(6):
            c=rot+k*pi/3
            for da,rr in ((-20,R),(-11,R),(0,R*0.55),(11,R),(20,R)):
                a=c+math.radians(da); pts.append(P(rr*math.cos(a),rr*math.sin(a),z))
        prism(pts,0.3,"05 Gherkin",340)
    N,L=18,22; levels=[157.8*j/(L-1) for j in range(L)]
    node=lambda i,j: P(rad(levels[j])*math.cos(2*pi*(i+0.5*(j%2))/N), rad(levels[j])*math.sin(2*pi*(i+0.5*(j%2))/N), levels[j])
    for j in range(L-1):
        for i in range(N):
            a=node(i,j); nb=(node(i,j+1), node(i-1 if j%2==0 else i+1,j+1))
            for b in nb: tube(rg.LineCurve(a,b),0.25,"05 Gherkin",340)
    for j in range(0,L,2): tube(rg.Circle(P(0,0,levels[j]),rad(levels[j])).ToNurbsCurve(),0.18,"05 Gherkin",340)
    for i in range(18):
        cur=dome.Duplicate(); cur.Transform(rg.Transform.Rotation(2*pi*i/18,V(0,0,1),P(0,0,0))); tube(cur,0.15,"05 Gherkin",340)
    print("gherkin max dia %.2f"%(2*max(rad(z) for z in levels)))

rs.EnableRedraw(False)
gherkin()
rs.EnableRedraw(True)
