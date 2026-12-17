#! python 2
# -*- coding: utf-8 -*-
# British Museum Great Court (높이식은 단순화한 것)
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

def greatcourt():
    A,B,C,D=22.245,36.625,46.025,51.125
    N,M,RISE=96,16,6.0
    def ray(th):
        c,s=math.cos(th),math.sin(th)
        t=min(B/abs(c) if abs(c)>1e-9 else 1e9, (D/s if s>1e-9 else (-C/s if s<-1e-9 else 1e9)))
        return P(A*c,A*s,0), P(t*c,t*s,0)
    pos=[[None]*N for j in range(M+1)]
    for j in range(M+1):
        for i in range(N):
            a,b=ray(2*pi*(i+0.5*(j%2))/N); f=float(j)/M
            pos[j][i]=a+(b-a)*f
    for it in range(60):      # relaxation: move inner nodes toward the average of 6 neighbours
        new=[row[:] for row in pos]
        for j in range(1,M):
            o=0 if j%2 else -1
            for i in range(N):
                nb=[pos[j][i-1],pos[j][(i+1)%N],pos[j-1][(i+o)%N],pos[j-1][(i+o+1)%N],pos[j+1][(i+o)%N],pos[j+1][(i+o+1)%N]]
                x=sum(p.X for p in nb)/6; y=sum(p.Y for p in nb)/6
                new[j][i]=P(x,y,0)
        pos=new
    def height(p):
        r=math.hypot(p.X,p.Y)
        eta=min(1.0-abs(p.X)/B, 1.0-p.Y/D if p.Y>0 else 1.0+p.Y/C)   # 0 on rectangle
        rho=1.0-A/r                                                   # 0 on circle
        if rho<=0 or eta<=0: return 0.0
        return RISE*2*rho*eta/(rho+eta)*1.6
    m=rg.Mesh(); 
    for j in range(M+1):
        for i in range(N): m.Vertices.Add(P(pos[j][i].X,pos[j][i].Y,20+height(pos[j][i])))
    idx=lambda j,i: j*N+(i%N)
    for j in range(M):
        for i in range(N):
            if j%2==0:
                m.Faces.AddFace(idx(j,i),idx(j,i+1),idx(j+1,i)); m.Faces.AddFace(idx(j,i+1),idx(j+1,i+1),idx(j+1,i))
            else:
                m.Faces.AddFace(idx(j,i),idx(j+1,i+1),idx(j+1,i)); m.Faces.AddFace(idx(j,i),idx(j,i+1),idx(j+1,i+1))
    m.Normals.ComputeNormals()
    m.TopologyEdges.Count
    for k in range(m.TopologyEdges.Count): add(rg.LineCurve(m.TopologyEdges.EdgeLine(k)),"06 GreatCourt",460)
    add(m,"06 GreatCourt",460)
    add(rg.Surface.CreateExtrusion(rg.Circle(P(0,0,0),A).ToNurbsCurve(),V(0,0,20)).ToBrep(),"06 GreatCourt",460)
    ls=[m.TopologyEdges.EdgeLine(k).Length for k in range(m.TopologyEdges.Count)]
    print("greatcourt faces %d edges %d len %.2f..%.2f rise %.2f"%(m.Faces.Count,len(ls),min(ls),max(ls),max(v.Z for v in m.Vertices)-20))

rs.EnableRedraw(False)
greatcourt()
rs.EnableRedraw(True)
