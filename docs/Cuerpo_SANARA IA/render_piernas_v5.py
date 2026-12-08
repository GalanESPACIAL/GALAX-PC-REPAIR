import bpy, math, os
from mathutils import Vector, Matrix

# renders v5: rest legs closeup + posed bend from side (after rebuild)
SRC = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_completo.glb"
OUT = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\renders_final"
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
bpy.context.view_layer.update()
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')

sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = 12
sc.cycles.use_denoising = True
sc.cycles.device = 'CPU'
sc.render.resolution_percentage = 100
world = bpy.data.worlds.new("W"); sc.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.015, 0.025, 0.07, 1.0)
    bg.inputs[1].default_value = 1.0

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
cd.clip_start = 0.05; cd.clip_end = 100.0; cd.lens = 50

knee_l = arm.matrix_world @ arm.pose.bones["thigh_l"].tail
knee_r = arm.matrix_world @ arm.pose.bones["thigh_r"].tail
legs_t = (knee_l + knee_r) / 2.0 + Vector((0, 0, -0.25))
print("LEGS_T", tuple(round(v,3) for v in legs_t), flush=True)

def shot(name, pos, look):
    cam.location = pos
    d = (Vector(look)-Vector(pos)).normalized()
    cam.rotation_euler = d.to_track_quat('-Z','Y').to_euler()
    sc.render.resolution_x = 800; sc.render.resolution_y = 800
    sc.render.filepath = os.path.join(OUT, "v5_" + name + ".png")
    bpy.ops.render.render(write_still=True)
    print("RENDER_OK v5", name, flush=True)

shot("legs_rest", (legs_t.x + 0.7, legs_t.y - 1.7, legs_t.z + 0.35), legs_t)

def bend(bone_name, axis, angle_deg):
    pb = arm.pose.bones[bone_name]
    pivot = pb.head.copy()
    m = Matrix.Translation(pivot) @ Matrix.Rotation(math.radians(angle_deg), 4, axis) @ Matrix.Translation(-pivot)
    pb.matrix = m @ pb.matrix

# seated-like bend on left leg: thigh forward, knee bent back, foot pointed
bend("thigh_l", Vector((1,0,0)), -42)
bend("calf_l", Vector((1,0,0)), 58)
bend("foot_l", Vector((1,0,0)), -20)
bpy.context.view_layer.update()
print("BENT thigh_l tail=", tuple(round(v,3) for v in (arm.matrix_world @ arm.pose.bones["thigh_l"].tail)), flush=True)
shot("legs_bend_side", (legs_t.x + 2.1, legs_t.y - 0.25, legs_t.z + 0.35), legs_t)
shot("legs_bend_front", (legs_t.x + 0.5, legs_t.y - 2.0, legs_t.z + 0.4), legs_t)
print("V5_DONE", flush=True)
