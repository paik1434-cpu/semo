#! python 2
# -*- coding: utf-8 -*-
# Al Bahar 방식 접이 차양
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

def albahar():
    Rt=14.0; H=60.0; a=4.2; h=a*math.sqrt(3)/2
    sun=V(math.cos(math.radians(40))*math.cos(math.radians(-70)), math.cos(math.radians(40))*math.sin(math.radians(-70)), math.sin(math.radians(40)))
    circ=2*pi*(Rt+2.0); n=int(round(circ/a)); rows=int(H/h)
    def wrap(u,z,out=0.0):
        t=u/circ*2*pi; r=Rt+2.0+out; return P(r*math.cos(t),r*math.sin(t),z)
    opens=[]
    step=circ/n
    for j in range(rows):
        for i in range(2*n):
            u0=i*step/2.0+(j%2)*step/2.0; z0=j*h
            if i%2==0: tri=[(u0,z0),(u0+step,z0),(u0+step/2,z0+h)]
            else: tri=[(u0,z0+h),(u0+step,z0+h),(u0+step/2,z0)]
            cu=sum(t[0] for t in tri)/3; cz=sum(t[1] for t in tri)/3
            t=cu/circ*2*pi; nrm=V(math.cos(t),math.sin(t),0)
            exposure=max(0.0, nrm*sun)          # 0 = shaded side, 1 = facing sun
            fold=1.0-min(1.0,exposure/0.77)     # 1 = fully open, 0 = closed
            fold=0.08+0.92*fold; opens.append(fold)
            C3=wrap(cu,cz,0.2+1.1*fold)
            for k in range(3):
                p,q=tri[k],tri[(k+1)%3]
                P0=wrap(p[0],p[1]); P1=wrap(q[0],q[1])
                mid=wrap((p[0]+q[0])/2,(p[1]+q[1])/2)
                mc=P((mid.X+C3.X)/2,(mid.Y+C3.Y)/2,(mid.Z+C3.Z)/2)
                mu,mz=(p[0]+q[0])/2,(p[1]+q[1])/2
                inner=wrap(mu+(cu-mu)*fold*0.95,mz+(cz-mz)*fold*0.95,0.2+0.9*fold)
                m=rg.Mesh()
                for v in (P0,inner,C3,P1): m.Vertices.Add(v)
                m.Faces.AddFace(0,1,2); m.Faces.AddFace(2,1,3); m.Normals.ComputeNormals()
                add(m,"07 AlBahar",560)
    add(rg.Surface.CreateExtrusion(rg.Circle(P(0,0,0),Rt).ToNurbsCurve(),V(0,0,rows*h)).ToBrep(),"07 AlBahar::core",560)
    print("albahar units %d fold %.2f..%.2f"%(len(opens),min(opens),max(opens)))

rs.EnableRedraw(False)
albahar()
rs.EnableRedraw(True)
