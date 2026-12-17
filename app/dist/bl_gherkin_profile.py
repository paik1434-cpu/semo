# 거킨 옆모습 선 (Blender > Scripting 탭 > New > 붙여넣기 > ▶)
import bpy
pts = [(24.6, 0), (25.9, 17.5), (27.2, 35), (27.9, 52), (28.07, 70), (27.5, 88), (26.3, 105), (24, 120), (21, 135), (18.3, 147), (15, 157.8), (12.5, 168), (8, 175.5), (0.2, 179.8)]
me = bpy.data.meshes.new("profile")
me.from_pydata([(r, 0, z) for r, z in pts], [(i, i + 1) for i in range(len(pts) - 1)], [])
ob = bpy.data.objects.new("profile", me); bpy.context.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
