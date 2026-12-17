# 로스 마난티알레스 잎 한 장 (Blender > Scripting 탭 > New > 붙여넣기 > ▶)
import bpy, math
t = math.tan(math.radians(22.5)); U = 16.2 * math.cos(math.radians(22.5)); k = 0.609
p, q, zc = 0.00907, 0.2064, 5.9
N = 40
verts, faces = [], []
for i in range(N + 1):
    for j in range(N + 1):
        u0 = i / N
        v_unit = 2 * j / N - 1
        # 바깥 가장자리: 기울어진 평면과 만나는 u 를 반복 계산
        u = U
        for _ in range(40):
            v = v_unit * t * u
            z = zc + p * u * u - q * v * v
            u = U + k * z
        u *= u0
        v = v_unit * t * u
        verts.append((u, v, zc + p * u * u - q * v * v))
for i in range(N):
    for j in range(N):
        a = i * (N + 1) + j
        faces.append((a, a + N + 1, a + N + 2, a + 1))
me = bpy.data.meshes.new("leaf"); me.from_pydata(verts, [], faces)
ob = bpy.data.objects.new("leaf", me); bpy.context.collection.objects.link(ob)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
