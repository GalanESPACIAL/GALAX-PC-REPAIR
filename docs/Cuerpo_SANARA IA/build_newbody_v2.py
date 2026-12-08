import bpy, math
import numpy as np
from mathutils import Vector

NEW_SRC = r"F:\Cuerpo Airi\model.glb"
OLD_SRC = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_final.glb"
DEST = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_nuevo_cuerpo.glb"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=NEW_SRC)
bpy.context.view_layer.update()
new_obj = next(o for o in bpy.data.objects if o.type == 'MESH')
new_obj.name = "Airi_Nuevo_Cuerpo"
print("NEW_IMPORT verts=", len(new_obj.data.vertices), flush=True)

# --- decimate (static mesh: safe to apply) ---
mod = new_obj.modifiers.new("Decimate", 'DECIMATE')
mod.decimate_type = 'COLLAPSE'
mod.ratio = 0.06
mod.use_symmetry = False
bpy.ops.object.select_all(action='DESELECT')
new_obj.select_set(True)
bpy.context.view_layer.objects.active = new_obj
bpy.ops.object.modifier_apply(modifier=mod.name)
bpy.context.view_layer.update()
print("DECIMATED verts=", len(new_obj.data.vertices), "faces=", len(new_obj.data.polygons), flush=True)

# --- import old rigged model ---
bpy.ops.import_scene.gltf(filepath=OLD_SRC)
bpy.context.view_layer.update()
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
print("OLD_IMPORT arm=", arm.name, "bones=", len(arm.data.bones), flush=True)
dg = bpy.context.evaluated_depsgraph_get()

def evaluated_bbox(objs):
    mn = Vector((1e9,1e9,1e9)); mx = Vector((-1e9,-1e9,-1e9))
    for o in objs:
        ev = o.evaluated_get(dg)
        for v in ev.data.vertices:
            w = ev.matrix_world @ v.co
            mn.x=min(mn.x,w.x); mn.y=min(mn.y,w.y); mn.z=min(mn.z,w.z)
            mx.x=max(mx.x,w.x); mx.y=max(mx.y,w.y); mx.z=max(mx.z,w.z)
    return mn, mx

old_objs = [o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith("Airi_") and o is not new_obj]
omn, omx = evaluated_bbox(old_objs)
new_mn, new_mx = evaluated_bbox([new_obj])
oc = (omn+omx)/2.0; nc = (new_mn+new_mx)/2.0
s = (omx.z-omn.z)/(new_mx.z-new_mn.z)
print("ALIGN old_center=", tuple(round(v,3) for v in oc), "new_center=", tuple(round(v,3) for v in nc), "scale=", round(s,4), flush=True)

# align new verts (world = local, identity obj) via similarity
me = new_obj.data
for v in me.vertices:
    w = new_obj.matrix_world @ v.co
    nw = oc + (w - nc) * s
    v.co = new_obj.matrix_world.inverted() @ nw
me.update()
bpy.context.view_layer.update()

# --- weights by nearest pose bone segment + bind conversion ---
arm_inv = arm.matrix_world.inverted()
bone_names = [b.name for b in arm.data.bones]
pose_segs = []
bind_mats = []
pose_mats_inv = []
for bname in bone_names:
    pb = arm.pose.bones[bname]
    pose_segs.append((Vector(pb.head), Vector(pb.tail)))
    bind_mats.append(bpy.data.objects[arm.name].data.bones[bname].matrix_local.copy())
    pose_mats_inv.append(pb.matrix.inverted().copy())

# verts in armature pose space
verts_pose = np.array([tuple(arm_inv @ (new_obj.matrix_world @ v.co)) for v in me.vertices], dtype=np.float64)
n = len(verts_pose)
weights = np.zeros((n, len(bone_names)), dtype=np.float64)
bind_verts = np.zeros((n, 3), dtype=np.float64)

# segment data arrays
A = np.array([tuple(a) for a, b in pose_segs], dtype=np.float64)
B = np.array([tuple(b) for a, b in pose_segs], dtype=np.float64)
AB = B - A
AB_len2 = np.einsum('ij,ij->i', AB, AB)
AB_len2[AB_len2 == 0] = 1e-9

chunk = 4000
LOWER_OK = {"pelvis","spine_01","thigh_l","calf_l","foot_l","ball_l","ball_leaf_l",
            "thigh_r","calf_r","foot_r","ball_r","ball_leaf_r"}
lower_mask = np.array([bn in LOWER_OK for bn in bone_names])
HEAD_OK = {"head","head_leaf","neck_01","spine_03"}
head_mask = np.array([bn in HEAD_OK for bn in bone_names])
head_only_mask = np.array([bn in {"head","head_leaf"} for bn in bone_names])
ARM_OK = {"spine_03","neck_01"}
for _s in ["l","r"]:
    ARM_OK |= {f"clavicle_{_s}", f"upperarm_{_s}", f"lowerarm_{_s}", f"hand_{_s}"}
    for _f in ["index","middle","ring","pinky","thumb"]:
        for _i in ["01","02","03","04"]:
            ARM_OK.add(f"{_f}_{_i}_{_s}")
        ARM_OK.add(f"{_f}_04_leaf_{_s}")
arm_mask = np.array([bn in ARM_OK for bn in bone_names])
for start in range(0, n, chunk):
    P = verts_pose[start:start+chunk]                      # (c,3)
    # distances to segments: (c, bones)
    AP = P[:, None, :] - A[None, :, :]
    t = np.einsum('cbj,bj->cb', AP, AB) / AB_len2[None, :]
    t = np.clip(t, 0.0, 1.0)
    proj = A[None, :, :] + AB[None, :, :] * t[:, :, None]
    d2 = np.einsum('cbj,cbj->cb', P[:, None, :] - proj, P[:, None, :] - proj)
    # zona baja (bajo la pelvis en pose): solo huesos de pelvis/piernas
    low_rows = P[:, 2] < 1.35
    if np.any(low_rows):
        d2[np.ix_(low_rows, ~lower_mask)] = 1e18
    # cabeza: solo huesos de cabeza/cuello en la zona alta
    head_rows = P[:, 2] >= 2.30
    if np.any(head_rows):
        d2[np.ix_(head_rows, ~head_mask)] = 1e18
    # bajo la barbilla: nunca cabeza (evita dominio de head_leaf en el torso)
    neck_rows = P[:, 2] < 2.30
    if np.any(neck_rows):
        d2[np.ix_(neck_rows, head_only_mask)] = 1e18
    # banda de brazos cruzados (frente del pecho): solo cadena de brazos
    arm_rows = (P[:, 1] < -0.08) & (P[:, 2] > 1.60) & (P[:, 2] < 2.32)
    if np.any(arm_rows):
        d2[np.ix_(arm_rows, ~arm_mask)] = 1e18
    idx_sorted = np.argsort(d2, axis=1)
    for ii in range(P.shape[0]):
        gi = start + ii
        b1 = int(idx_sorted[ii, 0]); b2 = int(idx_sorted[ii, 1])
        d1 = d2[ii, b1]; d2v = d2[ii, b2]
        if d2v < d1 * 2.56:
            w1 = 0.72; w2 = 0.28
            cand = [(b1, w1), (b2, w2)]
        else:
            cand = [(b1, 1.0)]
        acc = np.zeros(3)
        for bi, w in cand:
            weights[gi, bi] += w
            # v_bind = Bind @ PoseInv @ v_pose (armature space)
            M = bind_mats[bi] @ pose_mats_inv[bi]
            vp = np.array([P[ii][0], P[ii][1], P[ii][2], 1.0])
            vb = np.array(M) @ vp
            acc += w * vb[:3]
        bind_verts[gi] = acc
    print("WEIGHT_CHUNK", start, flush=True)

# assign bind verts: object matrix = arm matrix => local coords = bind armature coords
new_obj.matrix_world = arm.matrix_world.copy()
for vi, bv in enumerate(bind_verts):
    me.vertices[vi].co = Vector((float(bv[0]), float(bv[1]), float(bv[2])))
me.update()

# vertex groups
for bname in bone_names:
    new_obj.vertex_groups.new(name=bname)
for vi in range(n):
    row = weights[vi]
    nz = np.nonzero(row > 0.001)[0]
    tot = sum(row[i] for i in nz)
    if tot <= 0:
        continue
    for bi in nz:
        new_obj.vertex_groups[bone_names[bi]].add([vi], float(row[bi] / tot), 'REPLACE')

mod2 = new_obj.modifiers.new("Armature", 'ARMATURE')
mod2.object = arm
new_obj.parent = arm
bpy.context.view_layer.update()

# delete old meshes (keep armature + action + NEW mesh)
for o in list(old_objs):
    if o is new_obj:
        continue
    bpy.data.objects.remove(o, do_unlink=True)
bpy.context.view_layer.update()
print("OLD_MESHES_REMOVED remaining=", [o.name for o in bpy.data.objects], flush=True)
print("ACTIONS", [a.name for a in bpy.data.actions], flush=True)
noweight = sum(1 for v in me.vertices if len(v.groups) == 0)
print("NEW_NOWEIGHT", noweight, "verts=", len(me.vertices), flush=True)

# idle: brazos fijos en reposo cruzado (sin caida en el loop)
_act = bpy.data.actions.get("Levitate_Idle")
if _act:
    _ARM_BONES = set()
    for _s in ["l", "r"]:
        _ARM_BONES |= {f"clavicle_{_s}", f"upperarm_{_s}", f"lowerarm_{_s}", f"hand_{_s}"}
        for _f in ["index", "middle", "ring", "pinky", "thumb"]:
            for _i in ["01", "02", "03", "04"]:
                _ARM_BONES.add(f"{_f}_{_i}_{_s}")
            _ARM_BONES.add(f"{_f}_04_leaf_{_s}")
    _cb = _act.layers[0].strips[0].channelbags[0]
    _flat = 0
    for _fc in list(_cb.fcurves):
        if "pose.bones" not in _fc.data_path:
            continue
        _bn = _fc.data_path.split('"')[1] if '"' in _fc.data_path else ""
        if _bn not in _ARM_BONES:
            continue
        if "rotation_quaternion" in _fc.data_path:
            _rv = 1.0 if _fc.array_index == 0 else 0.0
        elif "rotation_euler" in _fc.data_path or "location" in _fc.data_path:
            _rv = 0.0
        elif "scale" in _fc.data_path:
            _rv = 1.0
        else:
            continue
        for _kp in _fc.keyframe_points:
            _kp.co.y = _rv
            _kp.handle_left.y = _rv
            _kp.handle_right.y = _rv
            try:
                _kp.interpolation = 'CONSTANT'
            except Exception:
                pass
        _fc.update()
        _flat += 1
    print("ARM_FCURVES_FLATTENED", _flat, flush=True)

bpy.ops.export_scene.gltf(
    filepath=DEST,
    export_format='GLB',
    export_animations=True,
    export_morph=True,
    export_skins=True,
)
print("EXPORT_DONE", DEST, flush=True)
print("NEWBODY_BUILD_DONE", flush=True)
