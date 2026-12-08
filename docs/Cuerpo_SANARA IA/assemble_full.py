import bpy, bmesh, math
from collections import defaultdict
from mathutils import Vector

SRC = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_realista_final.glb"
DEST = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_final.glb"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
print("IMPORT_DONE", SRC, flush=True)

SKINNED = ["Airi_Piel", "Airi_Ojos", "Airi_Cabello", "Airi_Traje"]

def stats(o):
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    bnd = sum(1 for e in bm.edges if e.is_boundary)
    nm = sum(1 for e in bm.edges if not e.is_manifold)
    bm.free()
    sk = [k.name for k in me.shape_keys.key_blocks] if me.shape_keys else []
    return dict(verts=len(me.vertices), faces=len(me.polygons), boundary=bnd, nonmanifold=nm, shapekeys=sk)

def edit_op(obj, op_name, **kwargs):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    fn = getattr(bpy.ops.mesh, op_name)
    try:
        fn(**kwargs)
        print("OP_OK", obj.name, op_name, kwargs, flush=True)
    except Exception as e:
        print("OP_FAIL", obj.name, op_name, str(e)[:200], flush=True)
    bpy.ops.object.mode_set(mode='OBJECT')

print("--- BEFORE ---", flush=True)
for n in SKINNED:
    o = bpy.data.objects.get(n)
    if o: print("BEFORE", n, stats(o), flush=True)

print("--- WELD + NORMALS ---", flush=True)
for o in list(bpy.data.objects):
    if o.type != 'MESH':
        continue
    edit_op(o, 'remove_doubles', threshold=0.0008)
    edit_op(o, 'normals_make_consistent', inside=False)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True); bpy.context.view_layer.objects.active = o
    done = False
    for opname, kw in [('shade_smooth_by_angle', dict(angle=math.radians(55))),
                       ('shade_auto_smooth', dict(use_auto_smooth=True, auto_smooth_angle=math.radians(55)))]:
        try:
            getattr(bpy.ops.object, opname)(**kw); done = True
            print("SMOOTH_OK", o.name, opname, flush=True); break
        except Exception as e:
            print("SMOOTH_TRY_FAIL", o.name, opname, str(e)[:120], flush=True)
    if not done:
        for p in o.data.polygons:
            p.use_smooth = True
        print("SMOOTH_FALLBACK", o.name, flush=True)

def fill_small_holes(o, max_verts, max_diam, label):
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    adj = defaultdict(list)
    for e in bm.edges:
        if e.is_boundary:
            a, b = e.verts[0].index, e.verts[1].index
            adj[a].append(b); adj[b].append(a)
    vert_by_index = {v.index: v for v in bm.verts}
    visited = set(); filled = 0; skipped = 0
    for start in list(adj.keys()):
        if start in visited: continue
        comp = set(); stack = [start]
        while stack:
            cur = stack.pop()
            if cur in comp: continue
            comp.add(cur)
            for nb in adj[cur]:
                if nb not in comp: stack.append(nb)
        visited |= comp
        if not (3 <= len(comp) <= max_verts):
            skipped += 1; continue
        if any(len(adj[v]) != 2 for v in comp):
            skipped += 1; continue
        start_v = min(comp)
        order = [start_v]; prev = -1; cur = start_v
        ok = True
        for _ in range(len(comp) - 1):
            nxts = [n for n in adj[cur] if n != prev]
            if len(nxts) != 1:
                ok = False; break
            prev, cur = cur, nxts[0]
            order.append(cur)
        if not ok or len(order) != len(comp):
            skipped += 1; continue
        pts = [vert_by_index[i].co for i in order]
        diam = 0.0
        for i in range(len(pts)):
            for j in range(i + 1, len(pts)):
                diam = max(diam, (pts[i] - pts[j]).length)
        if diam > max_diam:
            skipped += 1; continue
        try:
            bm.faces.new([vert_by_index[i] for i in order])
            filled += 1
        except Exception:
            skipped += 1
    if filled:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(me)
    bm.free()
    me.update()
    print(f"FILL {label} {o.name} filled={filled} skipped={skipped}", flush=True)
    return filled

print("--- FILL HOLES ---", flush=True)
if "Airi_Piel" in bpy.data.objects:
    fill_small_holes(bpy.data.objects["Airi_Piel"], 24, 0.30, "piel")
if "Airi_Traje" in bpy.data.objects:
    fill_small_holes(bpy.data.objects["Airi_Traje"], 16, 0.20, "traje")

print("--- AFTER ---", flush=True)
for n in SKINNED:
    o = bpy.data.objects.get(n)
    if o: print("AFTER", n, stats(o), flush=True)

bpy.ops.export_scene.gltf(
    filepath=DEST,
    export_format='GLB',
    export_animations=True,
    export_morph=True,
    export_skins=True,
)
print("EXPORT_DONE", DEST, flush=True)
print("ASSEMBLE_DONE", flush=True)
