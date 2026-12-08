"""
fix_neck_hair_arms.py — Cuello/pecho, cabello y brazos para Airi (Blender 5.3)
1) Weld + fill_holes dirigido (zona cuello/pecho) + normales hacia afuera.
2) Cabello: suavizado Laplacian + material Principled azul electrico #0044FF rough 0.35.
   (Sin Subdivision aplicada: destruiria pesos/morphs en mallas skinned.)
3) Brazos/manos: suavizado por peso (grupos upperarm/lowerarm/hand/dedos).
4) Materiales: alfa forzado 1 (sin transparencias glTF) + doble cara en pelo/traamen.
Exporta candidato airi_cuerpo_corregido.glb (no sobrescribe el publicado).
"""
import bpy, math
from collections import defaultdict
from mathutils import Vector

SRC = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_completo.glb"
DEST = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_cuerpo_completo_corregido.glb"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
bpy.context.view_layer.update()
print("IMPORT_DONE", flush=True)

# Eliminar placas abdominales que atraviesan el torso (banda dentada)
for _nm in ["Abs_Fondo_1","Abs_Fondo_2","Abs_Fondo_3","Abs_Placa_1","Abs_Placa_2","Abs_Placa_3"]:
    _o = bpy.data.objects.get(_nm)
    if _o:
        bpy.data.objects.remove(_o, do_unlink=True)
        print("DELETED_ABS", _nm, flush=True)
bpy.context.view_layer.update()

def edit_op(obj, fn):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    try:
        fn()
    finally:
        bpy.ops.object.mode_set(mode='OBJECT')

def weld_normals(obj):
    def _f():
        bpy.ops.mesh.remove_doubles(threshold=0.0008)
        bpy.ops.mesh.normals_make_consistent(inside=False)
    edit_op(obj, _f)

def smooth_all(obj, factor, repeat=1):
    def _f():
        bpy.ops.mesh.vertices_smooth(factor=factor, repeat=repeat)
    edit_op(obj, _f)

# --- 1) Weld + normales en mallas principales ---
for name in ["Airi_Piel", "Airi_Traje", "Airi_Cabello", "Airi_Ojos"]:
    o = bpy.data.objects.get(name)
    if o:
        weld_normals(o)
        print("WELD_NORMALS_OK", name, flush=True)
bpy.context.view_layer.update()

# --- Relleno dirigido de huecos cuello/pecho (loops pequenos en zona z 1.85-2.35 mundo) ---
def fill_neck_holes(obj):
    import bmesh
    me = obj.data
    bm = bmesh.new(); bm.from_mesh(me)
    adj = defaultdict(list)
    for e in bm.edges:
        if e.is_boundary:
            a, b = e.verts[0].index, e.verts[1].index
            adj[a].append(b); adj[b].append(a)
    vb = {v.index: v for v in bm.verts}
    visited = set(); filled = 0
    for start in list(adj.keys()):
        if start in visited: continue
        comp = set(); stack = [start]
        while stack:
            cur = stack.pop()
            if cur in comp: continue
            comp.add(cur); stack.extend(adj[cur])
        visited |= comp
        if not (3 <= len(comp) <= 28):
            continue
        if any(len(adj[v]) != 2 for v in comp):
            continue
        pts_w = [obj.matrix_world @ vb[i].co for i in comp]
        cz = sum(p.z for p in pts_w) / len(pts_w)
        if not (1.85 <= cz <= 2.35):
            continue
        diam = 0.0
        for i in range(len(pts_w)):
            for j in range(i+1, len(pts_w)):
                diam = max(diam, (pts_w[i]-pts_w[j]).length)
        if diam > 0.32:
            continue
        # order loop
        s0 = min(comp); order = [s0]; prev = -1; cur = s0; ok = True
        for _ in range(len(comp)-1):
            nxts = [n for n in adj[cur] if n != prev]
            if len(nxts) != 1:
                ok = False; break
            prev, cur = cur, nxts[0]
            order.append(cur)
        if not ok or len(order) != len(comp):
            continue
        try:
            bm.faces.new([vb[i] for i in order])
            filled += 1
            print(f"FILL {obj.name} verts={len(comp)} diam={diam:.3f} cz={cz:.3f}", flush=True)
        except Exception as e:
            print("FILL_FAIL", obj.name, str(e)[:100], flush=True)
    if filled:
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(me)
    bm.free()
    me.update()
    print("FILL_TOTAL", obj.name, filled, flush=True)
    return filled

for name in ["Airi_Piel", "Airi_Traje"]:
    o = bpy.data.objects.get(name)
    if o:
        fill_neck_holes(o)

# normales otra vez tras rellenar
for name in ["Airi_Piel", "Airi_Traje"]:
    o = bpy.data.objects.get(name)
    if o:
        def _f():
            bpy.ops.mesh.normals_make_consistent(inside=False)
        edit_op(o, _f)
        print("NORMALS2_OK", name, flush=True)

# --- 2) Cabello: suavizado + material azul electrico liso ---
cab = bpy.data.objects.get("Airi_Cabello")
if cab:
    smooth_all(cab, 0.30, repeat=2)
    print("HAIR_SMOOTH_OK", flush=True)
    for mat in cab.data.materials:
        if not mat:
            continue
        if not mat.use_nodes:
            mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        out = nt.nodes.new('ShaderNodeOutputMaterial')
        bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
        nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
        # #0044FF en sRGB -> lineal aprox (0, 0.058, 1.0)
        bsdf.inputs['Base Color'].default_value = (0.0, 0.058, 1.0, 1.0)
        bsdf.inputs['Metallic'].default_value = 0.05
        bsdf.inputs['Roughness'].default_value = 0.35
        bsdf.inputs['Alpha'].default_value = 1.0
        try:
            mat.use_backface_culling = False
        except Exception:
            pass
        print("HAIR_MATERIAL_OK", mat.name, flush=True)

# --- 3) Brazos/manos: suavizado dirigido por peso ---
ARM_GROUPS = {"upperarm_l","lowerarm_l","hand_l","upperarm_r","lowerarm_r","hand_r",
              "index_01_l","middle_01_l","ring_01_l","pinky_01_l","thumb_01_l",
              "index_01_r","middle_01_r","ring_01_r","pinky_01_r","thumb_01_r"}
traje = bpy.data.objects.get("Airi_Traje")
if traje:
    done = False
    try:
        import bmesh
        me = traje.data
        gidx = {g.index: g.name for g in traje.vertex_groups}
        sel = []
        for v in me.vertices:
            w_arm = sum(e.weight for e in v.groups if gidx.get(e.group) in ARM_GROUPS)
            if w_arm > 0.5:
                sel.append(v.index)
        bm = bmesh.new(); bm.from_mesh(me)
        bverts = [bm.verts[i] for i in sel if i < len(bm.verts)]
        bmesh.ops.smooth_vert(bm, verts=bverts, factor=0.4, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        bm.to_mesh(me); bm.free(); me.update()
        print("ARM_SMOOTH_OK verts=", len(sel), flush=True)
        done = True
    except Exception as e:
        print("ARM_SMOOTH_FAIL", str(e)[:160], flush=True)
    if not done:
        smooth_all(traje, 0.2, repeat=1)
        print("ARM_SMOOTH_FALLBACK_ALL", flush=True)

# --- 4) Alfa opaco en todos los materiales + doble cara pelo/traamen ---
for mat in bpy.data.materials:
    if mat and mat.use_nodes:
        bsdf = next((n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if bsdf:
            bsdf.inputs['Alpha'].default_value = 1.0
            for ln in list(bsdf.inputs['Alpha'].links):
                mat.node_tree.links.remove(ln)
for name in ["Airi_Cabello", "Airi_Traje"]:
    o = bpy.data.objects.get(name)
    if o:
        for mat in o.data.materials:
            if mat:
                try:
                    mat.use_backface_culling = False
                except Exception:
                    pass
print("ALPHA_FIX_OK", flush=True)

for name in ["Airi_Piel","Airi_Traje","Airi_Cabello"]:
    o = bpy.data.objects.get(name)
    if o:
        print("NOWEIGHT", name, sum(1 for v in o.data.vertices if len(v.groups)==0),
              "SK", [k.name for k in o.data.shape_keys.key_blocks] if o.data.shape_keys else [], flush=True)

bpy.ops.export_scene.gltf(
    filepath=DEST,
    export_format='GLB',
    export_animations=True,
    export_morph=True,
    export_skins=True,
    export_influence_nb=4,
)
print("EXPORT_DONE", DEST, flush=True)
print("FIX_DONE", flush=True)
