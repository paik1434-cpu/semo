bl_info = {"name": "Rhino Dojo Bridge", "blender": (4, 0, 0), "category": "Import-Export"}
import bpy, json, os, time, mathutils
BOX = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "rhino_dojo", "blender")
COL = "앱가이드"

def wipe():
    c = bpy.data.collections.get(COL)
    if c:
        for o in list(c.objects):
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(c)

def material(name, rgb):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    return m

def make(name, pack, col, rgb, s):
    T, L = pack
    for kind, A in (("면", T), ("선", L)):
        if not A:
            continue
        v = [(A[i] * s, A[i + 1] * s, A[i + 2] * s) for i in range(0, len(A), 3)]
        me = bpy.data.meshes.new(name + kind)
        if kind == "면":
            me.from_pydata(v, [], [(i, i + 1, i + 2) for i in range(0, len(v), 3)])
        else:
            me.from_pydata(v, [(i, i + 1) for i in range(0, len(v), 2)], [])
        o = bpy.data.objects.new(name + kind, me)
        me.materials.append(material(name, rgb))
        o.color = (*rgb, 1)
        col.objects.link(o)

def grab():
    s = bpy.context.scene.unit_settings.scale_length
    dg = bpy.context.evaluated_depsgraph_get()
    T, L, n = [], [], 0
    src = [o for o in bpy.context.visible_objects if not any(c.name == COL for c in o.users_collection)]
    sel = [o for o in src if o.select_get()]
    for o in (sel or src):
        if o.type not in {"MESH", "CURVE", "SURFACE", "FONT", "META"}:
            continue
        e = o.evaluated_get(dg)
        me = e.to_mesh()
        if me is None:
            continue
        M = e.matrix_world
        p = [M @ v.co * s for v in me.vertices]
        me.calc_loop_triangles()
        for t in me.loop_triangles:
            for i in t.vertices:
                T.extend(round(x, 3) for x in p[i])
        if not me.loop_triangles:
            for ed in me.edges:
                for i in ed.vertices:
                    L.extend(round(x, 3) for x in p[i])
        e.to_mesh_clear()
        n += 1
        if len(T) + len(L) > 1500000:
            raise RuntimeError("물체가 너무 커요. 보낼 것만 선택하세요.")
    return {"T": T, "L": L, "count": n, "selected": bool(sel)}

def handle(q):
    a = q.get("action")
    s = 1.0 / bpy.context.scene.unit_settings.scale_length
    if a in ("show", "import", "clear"):
        if bpy.context.mode != "OBJECT":
            raise RuntimeError("Tab 키를 눌러 Object Mode로 바꾼 뒤 다시 눌러주세요.")
    if a == "clear":
        wipe()
        return {}
    if a == "show":
        wipe()
        col = bpy.data.collections.new(COL)
        bpy.context.scene.collection.children.link(col)
        make("가이드_이전", q["old"], col, (0.25, 0.27, 0.29), s)
        make("가이드_이번", q["neu"], col, (0.75, 0.15, 0.04), s)
        col.hide_select = True
        return {}
    if a == "import":
        col = bpy.data.collections.new("가져온_" + q.get("from", "model"))
        bpy.context.scene.collection.children.link(col)
        make("가져온", q["pack"], col, (0.45, 0.45, 0.45), s)
        return {}
    if a == "grab":
        return grab()
    if a == "state":
        return {"mode": bpy.context.mode, "unit_scale": bpy.context.scene.unit_settings.scale_length,
                "count": len(bpy.context.scene.objects),
                "objects": [{"name": o.name, "type": o.type, "size": [round(x, 2) for x in o.dimensions],
                             "selected": o.select_get(), "modifiers": [m.type for m in o.modifiers] if hasattr(o, "modifiers") else []}
                            for o in list(bpy.context.scene.objects)[:25]]}
    raise RuntimeError("알 수 없는 동작")

def tick():
    try:
        os.makedirs(BOX, exist_ok=True)
        with open(os.path.join(BOX, "alive"), "w") as f:
            f.write(str(time.time()))
        p = os.path.join(BOX, "req.json")
        if os.path.exists(p):
            with open(p, encoding="utf-8") as f:
                q = json.load(f)
            os.remove(p)
            try:
                r = {"ok": True, **handle(q)}
            except Exception as ex:
                r = {"ok": False, "msg": str(ex)}
            tmp = os.path.join(BOX, "res.tmp")
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump({"id": q.get("id"), **r}, f)
            os.replace(tmp, os.path.join(BOX, "res.json"))
    except Exception as ex:
        print("dojo bridge:", ex)
    return 0.5

def register():
    bpy.app.timers.register(tick, first_interval=1.0, persistent=True)

def unregister():
    if bpy.app.timers.is_registered(tick):
        bpy.app.timers.unregister(tick)
