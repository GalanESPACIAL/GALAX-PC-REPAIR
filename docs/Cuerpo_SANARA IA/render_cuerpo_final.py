import bpy, math, os, sys
from mathutils import Vector

OUT = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\renders_final"
os.makedirs(OUT, exist_ok=True)
SKINNED = ["Airi_Piel", "Airi_Ojos", "Airi_Cabello", "Airi_Traje"]

def world_bbox(objs):
    mn = Vector((1e9,1e9,1e9)); mx = Vector((-1e9,-1e9,-1e9))
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            mn.x=min(mn.x,w.x); mn.y=min(mn.y,w.y); mn.z=min(mn.z,w.z)
            mx.x=max(mx.x,w.x); mx.y=max(mx.y,w.y); mx.z=max(mx.z,w.z)
    return mn, mx

def bone_world(arm_obj, bone_name):
    return arm_obj.matrix_world @ arm_obj.data.bones[bone_name].head_local

def render_set(src, prefix, views):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src)
    print("IMPORT", prefix, src, flush=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 16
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

    objs = [bpy.data.objects[n] for n in SKINNED if n in bpy.data.objects]
    mn, mx = world_bbox(objs)
    center = (mn+mx)/2.0
    arm = next((o for o in bpy.data.objects if o.type=='ARMATURE'), None)
    head_w = bone_world(arm,'head') if arm else center
    neck_w = bone_world(arm,'neck_01') if arm else center
    hand_w = bone_world(arm,'hand_l') if arm else center
    print("BBOX", prefix, tuple(round(v,3) for v in mn), tuple(round(v,3) for v in mx), flush=True)

    def shot(name, pos, look, w, h, frame=None):
        if frame is not None and arm:
            act = bpy.data.actions.get("Levitate_Idle")
            if act:
                if not arm.animation_data: arm.animation_data_create()
                arm.animation_data.action = act
                sc.frame_set(frame)
        cam.location = pos
        d = (Vector(look)-Vector(pos)).normalized()
        cam.rotation_euler = d.to_track_quat('-Z','Y').to_euler()
        sc.render.resolution_x = w; sc.render.resolution_y = h
        sc.render.filepath = os.path.join(OUT, prefix + "_" + name + ".png")
        bpy.ops.render.render(write_still=True)
        print("RENDER_OK", prefix, name, flush=True)
        if frame is not None and arm:
            arm.animation_data.action = None
            sc.frame_set(1)

    cx = center.x; midz = center.z; cy = center.y
    if "front" in views: shot("front", (cx, mn.y-3.6, midz+0.05), (cx,cy,midz), 720, 900)
    if "back" in views: shot("back", (cx, mx.y+3.6, midz+0.05), (cx,cy,midz), 720, 900)
    if "side" in views: shot("side", (mx.x+3.6, cy, midz+0.05), (cx,cy,midz), 720, 900)
    if "face" in views: shot("face", (head_w.x, head_w.y-0.9, head_w.z+0.12), (head_w.x, head_w.y, head_w.z), 800, 800)
    if "neck" in views: shot("neck", (neck_w.x+0.55, neck_w.y-0.8, neck_w.z+0.28), (neck_w.x, neck_w.y, neck_w.z), 800, 800)
    if "hands" in views: shot("hands", (hand_w.x+0.45, hand_w.y-0.6, hand_w.z+0.32), (hand_w.x, hand_w.y, hand_w.z), 800, 800)
    if "levitate" in views: shot("levitate", (cx+0.7, mn.y-3.4, midz+0.55), (cx,cy,midz), 720, 900, frame=12)

VIEWS_BEFORE = ["front", "back", "side", "face", "neck", "hands"]
VIEWS_AFTER = VIEWS_BEFORE + ["levitate"]
render_set(r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_realista_final.glb", "antes", VIEWS_BEFORE)
render_set(r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_final.glb", "despues", VIEWS_AFTER)
print("ALL_RENDERS_DONE", flush=True)
