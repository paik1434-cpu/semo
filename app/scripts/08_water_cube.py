#! python 2
# -*- coding: utf-8 -*-
# Water Cube (Weaire-Phelan)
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

def watercube():
    W,H,s=177.0,31.0,14.0
    base=[(0,0,0),(.5,.5,.5),(.25,.5,0),(.75,.5,0),(0,.25,.5),(0,.75,.5),(.5,0,.25),(.5,0,.75)]
    def clip(faces,n,c):   # keep n.x <= c, faces = list of point lists
        out=[];cut=[]
        for f in faces:
            g=[]
            for i in range(len(f)):
                a,b=f[i],f[(i+1)%len(f)]
                da=n[0]*a[0]+n[1]*a[1]+n[2]*a[2]-c; db=n[0]*b[0]+n[1]*b[1]+n[2]*b[2]-c
                if da<=1e-9: g.append(a)
                if (da<-1e-9 and db>1e-9) or (da>1e-9 and db<-1e-9):
                    t=da/(da-db); x=tuple(a[k]+(b[k]-a[k])*t for k in range(3)); g.append(x); cut.append(x)
                elif abs(da)<=1e-9: cut.append(a)
            if len(g)>=3: out.append(g)
        u=[]
        for x in cut:
            if all(sum((x[k]-y[k])**2 for k in range(3))>1e-10 for y in u): u.append(x)
        if len(u)>=3:
            L=math.sqrt(sum(v*v for v in n)); nn=V(n[0]/L,n[1]/L,n[2]/L)
            ce=[sum(x[k] for x in u)/len(u) for k in range(3)]
            e1=V(u[0][0]-ce[0],u[0][1]-ce[1],u[0][2]-ce[2]); e1.Unitize(); e2=V.CrossProduct(nn,e1)
            def ang(x):
                w=V(x[0]-ce[0],x[1]-ce[1],x[2]-ce[2]); return math.atan2(w*e2,w*e1)
            out.append(sorted(u,key=ang))
        return out
    pts=[(x+i,y+j,z+k) for i in range(-2,3) for j in range(-2,3) for k in range(-2,3) for x,y,z in base]
    def cell(p):
        c=[p[i]-1.0 for i in range(3)]; e=[p[i]+1.0 for i in range(3)]
        v=lambda a,b,cc:(a,b,cc)
        x0,y0,z0=c; x1,y1,z1=e
        fs=[[v(x0,y0,z0),v(x0,y1,z0),v(x1,y1,z0),v(x1,y0,z0)],[v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1)],
            [v(x0,y0,z0),v(x1,y0,z0),v(x1,y0,z1),v(x0,y0,z1)],[v(x0,y1,z0),v(x0,y1,z1),v(x1,y1,z1),v(x1,y1,z0)],
            [v(x0,y0,z0),v(x0,y0,z1),v(x0,y1,z1),v(x0,y1,z0)],[v(x1,y0,z0),v(x1,y1,z0),v(x1,y1,z1),v(x1,y0,z1)]]
        near=sorted([q for q in pts if q!=p],key=lambda q:sum((q[i]-p[i])**2 for i in range(3)))[:40]
        for q in near:
            n=tuple(q[i]-p[i] for i in range(3)); mid=tuple((q[i]+p[i])/2 for i in range(3))
            fs=clip(fs,n,sum(n[i]*mid[i] for i in range(3)))
        return fs
    protos=[cell(p) for p in base]
    print("cell face counts", sorted(len(f) for f in protos))
    rot=rg.Transform.Rotation(math.radians(60),V(1,1,1),P(0,0,0)); inv=rot.TryGetInverse()[1]
    box=[(-W/2,-W/2,0),(W/2,W/2,H)]
    corners=[P(x,y,z) for x in (-W/2,W/2) for y in (-W/2,W/2) for z in (0,H)]
    lc=[]
    for q in corners:
        w=P(q); w.Transform(inv); lc.append((w.X/s,w.Y/s,w.Z/s))
    lo=[int(math.floor(min(c[k] for c in lc)))-1 for k in range(3)]; hi=[int(math.ceil(max(c[k] for c in lc)))+1 for k in range(3)]
    edges={}; count=0
    planes=[((1,0,0),W/2),((-1,0,0),W/2),((0,1,0),W/2),((0,-1,0),W/2),((0,0,1),H),((0,0,-1),0)]
    for i in range(lo[0],hi[0]):
        for j in range(lo[1],hi[1]):
            for k in range(lo[2],hi[2]):
                for bi,b in enumerate(base):
                    ce=P((i+b[0])*s,(j+b[1])*s,(k+b[2])*s); ce.Transform(rot)
                    m=s*0.8
                    if not(-W/2-m<ce.X<W/2+m and -W/2-m<ce.Y<W/2+m and -m<ce.Z<H+m): continue
                    fs=[]
                    for f in protos[bi]:
                        g=[]
                        for x in f:
                            w=P((x[0]+i)*s,(x[1]+j)*s,(x[2]+k)*s); w.Transform(rot); g.append((w.X,w.Y,w.Z))
                        fs.append(g)
                    for n,c in planes:
                        if any(n[0]*x[0]+n[1]*x[1]+n[2]*x[2]>c+1e-6 for f in fs for x in f): fs=clip(fs,n,c)
                        if not fs: break
                    if not fs: continue
                    count+=1
                    for f in fs:
                        for t in range(len(f)):
                            a,b2=f[t],f[(t+1)%len(f)]
                            key=tuple(sorted([tuple(round(v,2) for v in a),tuple(round(v,2) for v in b2)]))
                            if key[0]!=key[1]: edges[key]=1
    def onface(x): return sum([abs(abs(x[0])-W/2)<0.02,abs(abs(x[1])-W/2)<0.02,abs(x[2]-H)<0.02,abs(x[2])<0.02])
    skin=0
    for a,b in edges:
        same=any((abs(a[0]-v)<0.02 and abs(b[0]-v)<0.02) for v in (-W/2,W/2)) or any((abs(a[1]-v)<0.02 and abs(b[1]-v)<0.02) for v in (-W/2,W/2)) or (abs(a[2]-H)<0.02 and abs(b[2]-H)<0.02)
        if same:
            add(rg.LineCurve(P(*a),P(*b)),"08 WaterCube",750); skin+=1
    print("watercube cells %d edges %d skin edges %d"%(count,len(edges),skin))

rs.EnableRedraw(False)
watercube()
rs.EnableRedraw(True)
