import bpy, bmesh, math
from mathutils import Vector, Matrix

SRC = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_final.glb"
DEST = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_completo.glb"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
bpy.context.view_layer.update()
print("IMPORT_DONE", flush=True)

arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
traje = bpy.data.objects["Airi_Traje"]

# bind-space bone points (armature space, edit bones)
def bp(name, tail=False):
    b = arm.data.bones[name]
    return Vector(b.tail_local if tail else b.head_local)

# transform armature-space -> traje local space
M = traje.matrix_world.inverted() @ arm.matrix_world
def to_local(p):
    return M @ p

def ring(center, direction, rx, ry, n=14, back_offset=0.0):
    d = direction.normalized()
    ref = Vector((1,0,0)) if abs(d.x) < 0.9 else Vector((0,1,0))
    u = d.cross(ref).normalized()
    v = d.cross(u).normalized()
    # back_offset shifts center along +Y(world bind) approx via v component sign toward back (+Y)
    c = center + Vector((0, back_offset, 0))
    pts = []
    for i in range(n):
        a = 2*math.pi*i/n
        pts.append(c + u*(math.cos(a)*rx) + v*(math.sin(a)*ry))
    return pts

def build_leg(side):
    thigh, calf, foot, ball = f"thigh_{side}", f"calf_{side}", f"foot_{side}", f"ball_{side}"
    pelvis = "pelvis"
    hip = bp(thigh)
    knee = bp(thigh, tail=True)
    ankle = bp(calf, tail=True)
    ballp = bp(ball)
    toe = bp(ball, tail=True)
    leaf = Vector(bp(f"ball_leaf_{side}", tail=True))
    d_thigh = (knee - hip).normalized()
    d_calf = (ankle - knee).normalized()
    d_foot = (ballp - ankle).normalized()
    d_toe = (toe - ballp).normalized()

    def lerp(a, b, t): return a + (b - a) * t

    rings = []  # (points_bind, weights dict)
    top_inside = hip - d_thigh * 0.16
    rings.append((ring(top_inside, d_thigh, 0.100, 0.112), {pelvis: 0.45, thigh: 0.55}))
    rings.append((ring(hip, d_thigh, 0.094, 0.104), {pelvis: 0.18, thigh: 0.82}))
    rings.append((ring(lerp(hip, knee, 0.30), d_thigh, 0.088, 0.098), {thigh: 1.0}))
    rings.append((ring(lerp(hip, knee, 0.62), d_thigh, 0.070, 0.079), {thigh: 1.0}))
    rings.append((ring(lerp(knee, hip, 0.10), d_thigh, 0.060, 0.066), {thigh: 1.0}))
    knee_c = knee + Vector((0, -0.010, 0))
    rings.append((ring(knee_c, d_thigh, 0.054, 0.060), {thigh: 0.5, calf: 0.5}))
    rings.append((ring(lerp(knee, ankle, 0.16), d_calf, 0.061, 0.072, back_offset=0.015), {calf: 1.0}))
    rings.append((ring(lerp(knee, ankle, 0.38), d_calf, 0.057, 0.065, back_offset=0.011), {calf: 1.0}))
    rings.append((ring(lerp(knee, ankle, 0.68), d_calf, 0.048, 0.054), {calf: 1.0}))
    rings.append((ring(lerp(ankle, knee, 0.10), d_calf, 0.040, 0.045), {calf: 1.0}))
    rings.append((ring(ankle, d_calf, 0.038, 0.042), {calf: 0.5, foot: 0.5}))
    # foot rings (flattened sole) with heel volume and blunt toe
    heel_c = ankle + Vector((0, 0.038, -0.012))
    foot_rings = [
        (heel_c, 0.042, 0.040, {calf: 0.35, foot: 0.65}),
        (lerp(ankle, ballp, 0.35), 0.045, 0.039, {foot: 1.0}),
        (lerp(ankle, ballp, 0.75), 0.047, 0.037, {foot: 1.0}),
        (ballp, 0.045, 0.033, {foot: 0.5, ball: 0.5}),
        (lerp(ballp, toe, 0.55), 0.040, 0.029, {ball: 1.0}),
        (toe, 0.034, 0.026, {ball: 1.0}),
    ]
    verts = []
    faces = []
    weights = []
    for pts, w in rings:
        base = len(verts)
        for p in pts:
            verts.append(to_local(p)); weights.append(w)
    for center, rx, ry, w in foot_rings:
        pts = ring(center, d_foot if center != toe else d_toe, rx, ry)
        base_pts = []
        for p in pts:
            # flatten sole: pull bottom verts up toward center z
            if p.z < center.z:
                p = Vector((p.x, p.y, center.z + (p.z - center.z) * 0.45))
            if p.z < 0.012:
                p.z = 0.012
            base_pts.append(to_local(p))
        base = len(verts)
        for p in base_pts:
            verts.append(p); weights.append(w)
        rings.append((pts, w))  # placeholder for face count consistency (not used below)
    # toe tip (blunt: short cap beyond toe ring, not the full leaf spike)
    tip_point = toe + (leaf - toe) * 0.25
    tip_idx = len(verts)
    verts.append(to_local(tip_point))
    weights.append({ball: 1.0})

    n = 14
    nrings = 11 + len(foot_rings)
    starts = [i * n for i in range(nrings)]
    for r in range(nrings - 1):
        s0, s1 = starts[r], starts[r+1]
        for i in range(n):
            i2 = (i + 1) % n
            faces.append((s0 + i, s0 + i2, s1 + i2, s1 + i))
    last = starts[nrings - 1]
    for i in range(n):
        i2 = (i + 1) % n
        faces.append((last + i, last + i2, tip_idx))
    # heel cap at top-inside ring (hidden inside skirt): center fan
    top_center = len(verts)
    verts.append(to_local(top_inside - d_thigh * 0.03))
    weights.append({pelvis: 0.6, thigh: 0.4})
    for i in range(n):
        i2 = (i + 1) % n
        faces.append((i2, i, top_center))
    return verts, faces, weights

all_verts, all_faces, all_weights = [], [], []
for side in ["l", "r"]:
    v, f, w = build_leg(side)
    off = len(all_verts)
    all_verts += v
    all_faces += [tuple(idx + off for idx in face) for face in f]
    all_weights += w
    print(f"LEG {side} verts={len(v)} faces={len(f)}", flush=True)

leg_me = bpy.data.meshes.new("Airi_PiernasMesh")
leg_me.from_pydata([tuple(v) for v in all_verts], [], all_faces)
leg_me.update()
# PBR boot/armor material for legs (white-silver, matches suit identity)
boot_mat = bpy.data.materials.new("Airi_Botas")
boot_mat.use_nodes = True
bsdf = next(n for n in boot_mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
bsdf.inputs['Base Color'].default_value = (0.82, 0.84, 0.88, 1.0)
bsdf.inputs['Metallic'].default_value = 0.55
bsdf.inputs['Roughness'].default_value = 0.38
leg_me.materials.append(boot_mat)
for p in leg_me.polygons:
    p.use_smooth = True
    p.material_index = 0
leg_obj = bpy.data.objects.new("Airi_Piernas", leg_me)
bpy.context.collection.objects.link(leg_obj)
leg_obj.matrix_world = traje.matrix_world.copy()

# vertex groups by bone name
group_names = sorted({g for w in all_weights for g in w.keys()})
gmap = {}
for gn in group_names:
    gmap[gn] = leg_obj.vertex_groups.new(name=gn)
for vi, w in enumerate(all_weights):
    for gn, wt in w.items():
        gmap[gn].add([vi], wt, 'REPLACE')

bpy.context.view_layer.update()
print("LEG_OBJECT_CREATED verts=", len(all_verts), flush=True)

# join into Traje (active)
bpy.ops.object.select_all(action='DESELECT')
traje.select_set(True)
leg_obj.select_set(True)
bpy.context.view_layer.objects.active = traje
bpy.ops.object.join()
bpy.context.view_layer.update()
print("JOINED verts_now=", len(traje.data.vertices), flush=True)
sk = [k.name for k in traje.data.shape_keys.key_blocks] if traje.data.shape_keys else []
print("SHAPEKEYS_AFTER_JOIN", sk, flush=True)
noweight = sum(1 for v in traje.data.vertices if len(v.groups) == 0)
print("TRAJE_NOWEIGHT", noweight, flush=True)

# normals consistent on traje
bpy.ops.object.select_all(action='DESELECT')
traje.select_set(True)
bpy.context.view_layer.objects.active = traje
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
try:
    bpy.ops.mesh.normals_make_consistent(inside=False)
    print("NORMALS_OK", flush=True)
except Exception as e:
    print("NORMALS_FAIL", str(e)[:150], flush=True)
bpy.ops.object.mode_set(mode='OBJECT')

bpy.ops.export_scene.gltf(
    filepath=DEST,
    export_format='GLB',
    export_animations=True,
    export_morph=True,
    export_skins=True,
)
print("EXPORT_DONE", DEST, flush=True)
print("BUILD_LEGS_DONE", flush=True)
