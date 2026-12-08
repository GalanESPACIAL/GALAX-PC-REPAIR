import bpy, math
from mathutils import Vector

SRC = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_completo.glb"
DEST = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_recon.glb"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
bpy.context.view_layer.update()
print("IMPORT_DONE", flush=True)

# Eliminar placas abdominales que atraviesan el torso (banda dentada visible en web)
for _nm in ["Abs_Fondo_1","Abs_Fondo_2","Abs_Fondo_3","Abs_Placa_1","Abs_Placa_2","Abs_Placa_3"]:
    _o = bpy.data.objects.get(_nm)
    if _o:
        bpy.data.objects.remove(_o, do_unlink=True)
        print("DELETED_ABS", _nm, flush=True)
bpy.context.view_layer.update()

arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
traje = bpy.data.objects["Airi_Traje"]
cabello = bpy.data.objects["Airi_Cabello"]

def bp(name, tail=False):
    b = arm.data.bones[name]
    return Vector(b.tail_local if tail else b.head_local)

def to_local_of(target):
    M = target.matrix_world.inverted() @ arm.matrix_world
    return lambda p: M @ p

def lerp(a, b, t): return a + (b - a) * t

def frame_basis(direction):
    d = direction.normalized()
    ref = Vector((1,0,0)) if abs(d.x) < 0.9 else Vector((0,1,0))
    u = d.cross(ref).normalized()
    v = d.cross(u).normalized()
    return d, u, v

def ring_pts(center, direction, rx, ry, n=14, a0=0.0, a1=2*math.pi):
    d, u, v = frame_basis(direction)
    pts = []
    steps = n if a1 - a0 >= 2*math.pi - 1e-6 else n + 1
    for i in range(steps):
        a = a0 + (a1 - a0) * (i / max(steps - 1, 1)) if steps > 1 else a0
        pts.append((center + u*(math.cos(a)*rx) + v*(math.sin(a)*ry)))
    return pts

def front_arc_angles(direction, front, half):
    d, u, v = frame_basis(direction)
    tf = math.atan2(front.dot(v), front.dot(u))
    return tf - half, tf + half

def tube(rings, n_per_ring, closed=True):
    """rings: list of point lists (bind space). Returns verts, faces with local indices."""
    verts = []
    for r in rings:
        verts += r
    faces = []
    for ri in range(len(rings) - 1):
        s0 = ri * n_per_ring
        s1 = (ri + 1) * n_per_ring
        cnt = n_per_ring if closed else n_per_ring - 1
        for i in range(cnt):
            i2 = (i + 1) % n_per_ring if closed else i + 1
            faces.append((s0 + i, s0 + i2, s1 + i2, s1 + i))
    return verts, faces

# ---------- materials ----------
def principled(name, color, metallic, roughness, emission=None, estr=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = (*color, 1.0)
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = roughness
    if emission is not None:
        try:
            bsdf.inputs['Emission Color'].default_value = (*emission, 1.0)
            bsdf.inputs['Emission Strength'].default_value = estr
        except Exception:
            pass
    try:
        m.use_backface_culling = False
    except Exception:
        pass
    return m

chrome = principled("Airi_Cromo", (0.62, 0.66, 0.72), 0.75, 0.35)
cyan_em = principled("Airi_CianEmit", (0.05, 0.65, 0.85), 0.1, 0.35, emission=(0.05, 0.75, 1.0), estr=2.2)
scalp_mat = principled("Airi_CueroCabelludo", (0.015, 0.05, 0.22), 0.0, 0.65)

to_traje = to_local_of(traje)
to_cabello = to_local_of(cabello)
traje_M = traje.matrix_world.copy()
cabello_M = cabello.matrix_world.copy()

def finalize_obj(name, verts_bind, faces, weights, to_local, mats_per_face, mats_list, matrix_copy):
    verts_local = [to_local(p) for p in verts_bind]
    me = bpy.data.meshes.new(name + "Mesh")
    me.from_pydata([tuple(v) for v in verts_local], [], faces)
    me.update()
    for mt in mats_list:
        me.materials.append(mt)
    for p, mi in zip(me.polygons, mats_per_face):
        p.use_smooth = True
        p.material_index = mi
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    ob.matrix_world = matrix_copy
    # vertex groups
    gnames = sorted({g for w in weights for g in w.keys()})
    gmap = {gn: ob.vertex_groups.new(name=gn) for gn in gnames}
    for vi, w in enumerate(weights):
        for gn, wt in w.items():
            gmap[gn].add([vi], wt, 'REPLACE')
    return ob

def join_into(target, ob):
    bpy.ops.object.select_all(action='DESELECT')
    target.select_set(True)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.join()
    bpy.context.view_layer.update()

# ---------- 1) SCALP CAP (separate skinned object, BIND space = armature space) ----------
# Bind-space fit from edit bones: head bone (0,-0.011,1.568)->(0,-0.017,1.638), leaf tail z=1.708.
_head_a = bp("head")
_head_b = bp("head_leaf", True)
center = Vector(((_head_a.x + _head_b.x) / 2.0, (_head_a.y + _head_b.y) / 2.0, 1.635))
radii = (0.110, 0.120, 0.108)
print("SCALP_FIT bind center=", tuple(round(v,3) for v in center), flush=True)
lat_steps = 10
lon_steps = 18
grid = []
for li in range(lat_steps + 1):
    phi = math.pi * li / lat_steps
    row = []
    for lo in range(lon_steps):
        th = 2 * math.pi * lo / lon_steps
        p = Vector((center.x + radii[0]*math.sin(phi)*math.cos(th),
                    center.y + radii[1]*math.sin(phi)*math.sin(th),
                    center.z + radii[2]*math.cos(phi)))
        row.append(p)
    grid.append(row)
cap_verts = []
cap_faces = []
vmap = {}
def cap_idx(p):
    key = tuple(round(v, 5) for v in p)
    if key not in vmap:
        vmap[key] = len(cap_verts)
        cap_verts.append(p)
    return vmap[key]

def keep_face(c):
    # keep above brow line (relative to fitted head center) or back/sides
    return c.z >= center.z + 0.005 or c.y > center.y + 0.015

for li in range(lat_steps):
    for lo in range(lon_steps):
        lo2 = (lo + 1) % lon_steps
        quad = [grid[li][lo], grid[li][lo2], grid[li+1][lo2], grid[li+1][lo]]
        cen = sum(quad, Vector((0,0,0))) / 4.0
        if keep_face(cen):
            cap_faces.append(tuple(cap_idx(p) for p in quad))
cap_weights = []
for p in cap_verts:
    if p.z < center.z - 0.10:
        cap_weights.append({"head": 0.65, "neck_01": 0.35})
    elif p.z < center.z - 0.04:
        cap_weights.append({"head": 0.85, "neck_01": 0.15})
    else:
        cap_weights.append({"head": 1.0})
# Scalp cap REMOVED: skin-space scale mismatch placed it on chest/head across 3
# iterations; fringe gaps read as shadowed hair roots (as in published model).
print("SCALP_SKIPPED", flush=True)

# ---------- 2) ROBOTIC RIGHT ARM SHELLS (into Traje) ----------
side = "r"
up_h, up_t = bp(f"upperarm_{side}"), bp(f"upperarm_{side}", True)
lo_h, lo_t = bp(f"lowerarm_{side}"), bp(f"lowerarm_{side}", True)
ha_h, ha_t = bp(f"hand_{side}"), bp(f"hand_{side}", True)
d_up = (up_t - up_h).normalized()
d_lo = (lo_t - lo_h).normalized()

arm_verts, arm_faces, arm_weights, arm_matidx = [], [], [], []
def add_tube(rings_pts, weights_per_ring, matidx, closed=True):
    v, f = tube(rings_pts, len(rings_pts[0]), closed=closed)
    off = len(arm_verts)
    arm_verts.extend(v)
    arm_faces.extend([tuple(i + off for i in face) for face in f])
    for w in weights_per_ring:
        arm_weights.extend([w] * len(rings_pts[0]))
    arm_matidx.extend([matidx] * len(f))

up_rings = [ring_pts(lerp(up_h, up_t, t), d_up, r, r)
            for t, r in [(0.06,0.055),(0.30,0.053),(0.55,0.049),(0.80,0.045)]]
add_tube(up_rings, [{f"upperarm_{side}":1.0}]*4, 0)
# elbow joint ring (cyan emissive accent)
elbow_rings = [ring_pts(lerp(up_h, up_t, 0.93), d_up, 0.046, 0.046),
               ring_pts(up_t, d_up, 0.043, 0.043)]
add_tube(elbow_rings, [{f"upperarm_{side}":0.5, f"lowerarm_{side}":0.5}]*2, 1)
lo_rings = [ring_pts(lerp(lo_h, lo_t, t), d_lo, r, r)
            for t, r in [(0.08,0.047),(0.34,0.045),(0.60,0.042),(0.84,0.039)]]
add_tube(lo_rings, [{f"lowerarm_{side}":1.0}]*4, 0)
wrist_rings = [ring_pts(lerp(lo_h, lo_t, 0.95), d_lo, 0.041, 0.041),
               ring_pts(lo_t, d_lo, 0.039, 0.039)]
add_tube(wrist_rings, [{f"lowerarm_{side}":0.6, f"hand_{side}":0.4}]*2, 1)
# hand back plate: flattened ellipsoid top over hand segment
hc = lerp(ha_h, ha_t, 0.45) + Vector((0, 0, 0.016))
plate_verts = []
plate_faces = []
plat_lat, plat_lon = 5, 12
pgrid = []
for li in range(plat_lat + 1):
    phi = (math.pi/2) * li / plat_lat  # top hemisphere only
    row = []
    for lo in range(plat_lon):
        th = 2*math.pi*lo/plat_lon
        p = Vector((hc.x + 0.044*math.sin(phi)*math.cos(th),
                    hc.y + 0.038*math.sin(phi)*math.sin(th) + 0.0,
                    hc.z + 0.016*math.cos(phi)))
        # orient plate length along hand dir (mostly -X for _r): rotate x extents already along X fine
        row.append(p)
    pgrid.append(row)
pvmap = {}
def pidx(p):
    key = tuple(round(v,5) for v in p)
    if key not in pvmap:
        pvmap[key] = len(arm_verts) + len(plate_verts)
        plate_verts.append(p)
    return pvmap[key]
base_off = len(arm_verts)
for li in range(plat_lat):
    for lo in range(plat_lon):
        lo2 = (lo+1) % plat_lon
        quad = [pgrid[li][lo], pgrid[li][lo2], pgrid[li+1][lo2], pgrid[li+1][lo]]
        plate_faces.append(tuple(pidx(p) - base_off for p in quad))
off = len(arm_verts)
arm_verts.extend(plate_verts)
arm_faces.extend([tuple(i + off for i in f) for f in plate_faces])
arm_weights.extend([{f"hand_{side}":1.0}] * len(plate_verts))
arm_matidx.extend([0] * len(plate_faces))

arm_obj = finalize_obj("Airi_BrazoRobotico", arm_verts, arm_faces, arm_weights, to_traje,
                       arm_matidx, [chrome, cyan_em], traje_M)
join_into(traje, arm_obj)
print("ARM_JOINED traje_verts=", len(traje.data.vertices), flush=True)

# ---------- 3) SHIN GUARDS (front partial shells, both legs) ----------
sg_verts, sg_faces, sg_weights, sg_matidx = [], [], [], []
for s in ["l", "r"]:
    knee = bp(f"thigh_{s}", True)
    ankle = bp(f"calf_{s}", True)
    d_calf = (ankle - knee).normalized()
    front = Vector((0, -1, 0))
    a0, a1 = front_arc_angles(d_calf, front, 1.12)
    bands = [(0.14, 0.30, 0.070), (0.38, 0.54, 0.064), (0.62, 0.78, 0.054)]
    for (t0, t1, r) in bands:
        rings = [ring_pts(lerp(knee, ankle, t0), d_calf, r, r*1.08, n=10, a0=a0, a1=a1),
                 ring_pts(lerp(knee, ankle, t1), d_calf, r*0.97, r*1.05, n=10, a0=a0, a1=a1)]
        npr = len(rings[0])
        v, f = tube(rings, npr, closed=False)
        off = len(sg_verts)
        sg_verts.extend(v)
        sg_faces.extend([tuple(i + off for i in face) for face in f])
        for _ in rings:
            sg_weights.extend([{f"calf_{s}":1.0}] * npr)
        sg_matidx.extend([0] * len(f))
sg_obj = finalize_obj("Airi_Espinilleras", sg_verts, sg_faces, sg_weights, to_traje,
                      sg_matidx, [chrome], traje_M)
join_into(traje, sg_obj)
print("SHINGUARD_JOINED traje_verts=", len(traje.data.vertices), flush=True)

# normals consistent both
for target in [traje, cabello]:
    bpy.ops.object.select_all(action='DESELECT')
    target.select_set(True)
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    try:
        bpy.ops.mesh.normals_make_consistent(inside=False)
        print("NORMALS_OK", target.name, flush=True)
    except Exception as e:
        print("NORMALS_FAIL", target.name, str(e)[:120], flush=True)
    bpy.ops.object.mode_set(mode='OBJECT')

# suavizado ligero del traje completo (manos/guantes y transiciones)
bpy.ops.object.select_all(action='DESELECT')
traje.select_set(True)
bpy.context.view_layer.objects.active = traje
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
try:
    bpy.ops.mesh.vertices_smooth(factor=0.15, repeat=1)
    print("TRAJE_SMOOTH_OK", flush=True)
except Exception as e:
    print("TRAJE_SMOOTH_FAIL", str(e)[:120], flush=True)
bpy.ops.object.mode_set(mode='OBJECT')

print("TRAJE_NOWEIGHT", sum(1 for v in traje.data.vertices if len(v.groups)==0), flush=True)
print("CABELLO_NOWEIGHT", sum(1 for v in cabello.data.vertices if len(v.groups)==0), flush=True)
print("TRAJE_SK", [k.name for k in traje.data.shape_keys.key_blocks] if traje.data.shape_keys else [], flush=True)
print("CABELLO_SK", [k.name for k in cabello.data.shape_keys.key_blocks] if cabello.data.shape_keys else [], flush=True)

bpy.ops.export_scene.gltf(
    filepath=DEST,
    export_format='GLB',
    export_animations=True,
    export_morph=True,
    export_skins=True,
)
print("EXPORT_DONE", DEST, flush=True)
print("RECON_DONE", flush=True)
