import bpy, math, os
from mathutils import Vector

SRC = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_final.glb"
DEST = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_brazo_ok.glb"
OUT = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\renders_final"
os.makedirs(OUT, exist_ok=True)

ARM_BONES = set()
for s in ["l", "r"]:
    ARM_BONES |= {f"clavicle_{s}", f"upperarm_{s}", f"lowerarm_{s}", f"hand_{s}"}
    for f in ["index", "middle", "ring", "pinky", "thumb"]:
        for i in ["01", "02", "03", "04"]:
            ARM_BONES.add(f"{f}_{i}_{s}")
        ARM_BONES.add(f"{f}_04_leaf_{s}")

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
bpy.context.view_layer.update()
print("IMPORT_DONE", flush=True)

arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
act = bpy.data.actions.get("Levitate_Idle")
strip = act.layers[0].strips[0]
cb = strip.channelbags[0]
print("FCURVES_BEFORE", len(cb.fcurves), flush=True)

def rest_value(fc):
    if "rotation_quaternion" in fc.data_path:
        return 1.0 if fc.array_index == 0 else 0.0
    if "rotation_euler" in fc.data_path:
        return 0.0
    if "location" in fc.data_path:
        return 0.0
    if "scale" in fc.data_path:
        return 1.0
    return None

flattened = 0
for fc in list(cb.fcurves):
    if "pose.bones" not in fc.data_path:
        continue
    bname = fc.data_path.split('"')[1] if '"' in fc.data_path else ""
    if bname not in ARM_BONES:
        continue
    rv = rest_value(fc)
    if rv is None:
        continue
    for kp in fc.keyframe_points:
        kp.co.y = rv
        kp.handle_left.y = rv
        kp.handle_right.y = rv
        try:
            kp.interpolation = 'CONSTANT'
        except Exception:
            pass
    fc.update()
    flattened += 1
print("ARM_FCURVES_FLATTENED", flattened, flush=True)

# export candidate
bpy.ops.export_scene.gltf(
    filepath=DEST,
    export_format='GLB',
    export_animations=True,
    export_morph=True,
    export_skins=True,
    export_influence_nb=4,
)
print("EXPORT_DONE", DEST, flush=True)

# --- render check: frames 0 / 23 / 46 front ---
dg = bpy.context.evaluated_depsgraph_get()
def epts(o):
    ev = o.evaluated_get(dg)
    return [ev.matrix_world @ v.co for v in ev.data.vertices]
allpts = []
for o in bpy.data.objects:
    if o.type == 'MESH' and len(o.data.vertices) > 1000:
        allpts += epts(o)
mn = Vector((min(p.x for p in allpts), min(p.y for p in allpts), min(p.z for p in allpts)))
mx = Vector((max(p.x for p in allpts), max(p.y for p in allpts), max(p.z for p in allpts)))
center = (mn + mx) / 2.0
print("BBOX mn=", tuple(round(v,3) for v in mn), "mx=", tuple(round(v,3) for v in mx), flush=True)

sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = 8
sc.cycles.use_denoising = True
sc.cycles.device = 'CPU'
world = bpy.data.worlds.new("W"); sc.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.015, 0.025, 0.07, 1.0)

def light(name, typ, pos, rot, energy, color):
    ld = bpy.data.lights.new(name, typ); ld.energy = energy; ld.color = color
    if typ == 'SUN': ld.angle = 0.5
    lo = bpy.data.objects.new(name, ld); bpy.context.collection.objects.link(lo)
    lo.location = pos; lo.rotation_euler = rot

light("KeySun", 'SUN', (2.5,-2.0,4.0), (math.radians(50), math.radians(15), math.radians(30)), 3.0, (1.0,0.96,0.90))
light("Fill", 'POINT', (-2.2,-2.5,2.2), (0,0,0), 250.0, (0.75,0.85,1.0))
light("Rim", 'POINT', (2.0,2.5,3.2), (0,0,0), 450.0, (0.55,0.70,1.0))

cd = bpy.data.cameras.new("Cam"); cam = bpy.data.objects.new("Cam", cd)
bpy.context.collection.objects.link(cam); sc.camera = cam
cd.clip_start = 0.05; cd.clip_end = 100.0; cd.lens = 35
cam.location = (center.x, mn.y - 5.2, center.z)
d = (center - cam.location).normalized()
cam.rotation_euler = d.to_track_quat('-Z','Y').to_euler()

if not arm.animation_data:
    arm.animation_data_create()
arm.animation_data.action = act

for fr in [0, 23, 46]:
    sc.frame_set(fr)
    bpy.context.view_layer.update()
    sc.render.resolution_x = 720; sc.render.resolution_y = 1100
    sc.render.filepath = os.path.join(OUT, f"brazo_frame_{fr}.png")
    bpy.ops.render.render(write_still=True)
    print("RENDER_OK frame", fr, flush=True)

print("ARMFIX_DONE", flush=True)
