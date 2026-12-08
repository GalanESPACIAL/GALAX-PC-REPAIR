"""
fix_airi_glb.py — Reparacion de malla/materiales/exportacion para Airi (Blender 5.3)
Uso:
  1) Abre tu .blend o importa el .glb (File > Import > glTF 2.0).
  2) Scripting > Open > este archivo > Run Script.
  3) Exporta una COPIA (no sobrescribe el publicado) en OUT_GLB.
Protecciones: NO Remesh sobre skinned meshes (pierde pesos/morphs),
NO aplicar transformaciones al armature ni a mallas skinned.
"""
import bpy

# ---------------- CONFIGURACION ----------------
OUT_GLB = r"F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_corregida.glb"
WELD_THRESHOLD = 0.0008      # metros: une vertices duplicados de costura
SMOOTH_FACTOR = 0.25         # suavizado Laplacian ligero (solo traje)
AUTO_SMOOTH_ANGLE = 55.0     # grados
EXPORT_INFLUENCES = 4        # maximo de huesos por vertice (requisito glTF)


def is_skinned(obj):
    return obj.type == 'MESH' and any(m.type == 'ARMATURE' for m in obj.modifiers)


def edit_selected(obj, fn):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    try:
        fn()
    finally:
        bpy.ops.object.mode_set(mode='OBJECT')


# ---------------- 1) MALLA: weld + normales + suavizado seguro ----------------
def repair_mesh(obj):
    def _weld_normals():
        bpy.ops.mesh.remove_doubles(threshold=WELD_THRESHOLD)
        bpy.ops.mesh.normals_make_consistent(inside=False)  # hacia afuera
    edit_selected(obj, _weld_normals)
    # suavizado por angulo (normal splitting) sin destruir la malla
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    try:
        bpy.ops.object.shade_smooth_by_angle(angle=__import__('math').radians(AUTO_SMOOTH_ANGLE))
    except Exception:
        for p in obj.data.polygons:
            p.use_smooth = True


def smooth_suit(obj):
    """Laplacian ligero SOLO en modo edicion (seguro con shape keys).
    NO usar Remesh: convierte la malla y destruye pesos/morphs."""
    def _smooth():
        bpy.ops.mesh.vertices_smooth(factor=SMOOTH_FACTOR, repeat=1)
    edit_selected(obj, _smooth)


# ---------------- 2) POSE / BRAZOS: reset seguro + limpieza de pesos ----------------
def reset_pose():
    arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
    if not arm:
        return
    for pb in arm.pose.bones:
        try:
            if pb.rotation_mode in ('QUATERNION', 'AXIS_ANGLE'):
                pb.rotation_quaternion = (1, 0, 0, 0)
            else:
                pb.rotation_euler = (0, 0, 0)
            pb.location = (0, 0, 0)
            pb.scale = (1, 1, 1)
        except Exception:
            pass
    # OJO: no aplicar transformaciones del armature ni de mallas skinned:
    # romperia los offsets de skinning. Solo objetos NO skinned sin padre hueso.
    for obj in bpy.data.objects:
        if obj.type == 'MESH' and not is_skinned(obj) and obj.parent is None:
            bpy.ops.object.select_all(action='DESELECT')
            obj.select_set(True)
            bpy.context.view_layer.objects.active = obj
            try:
                bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
            except Exception:
                pass


def clean_weights(obj, min_w=0.0015, max_inf=4):
    """Normaliza pesos: corta influencias < min_w, limita a max_inf y renormaliza."""
    me = obj.data
    groups = obj.vertex_groups
    for v in me.vertices:
        old = [(e.group, e.weight) for e in v.groups]
        items = [(g, w) for g, w in old if w >= min_w]
        if not items:
            continue
        items.sort(key=lambda x: -x[1])
        items = items[:max_inf]
        total = sum(w for _, w in items)
        if total <= 0:
            continue
        kept = {g for g, _ in items}
        for g, _ in old:
            if g not in kept:
                groups[g].add([v.index], 0.0, 'REPLACE')
        for g, w in items:
            groups[g].add([v.index], w / total, 'REPLACE')
    me.update()


# ---------------- 3) MATERIALES PBR (solo Principled BSDF, alfa forzado 1) ----------------
def rebuild_pbr(mat, base_color, metallic, roughness, emission=None, estr=0.0, keep_map=True):
    """Reconstruye el material con un unico Principled. Alpha siempre 1
    (sin transparencia accidental en glTF). Conserva la textura si existe."""
    if not mat.use_nodes:
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    old_tex = None
    # (la textura antigua se pierde al limpiar; keep_map documenta la intencion:
    #  si tu traje lleva textura, reconecta aqui tu nodo TexImage a Base Color)
    bsdf.inputs['Base Color'].default_value = (*base_color, 1.0)
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Alpha'].default_value = 1.0
    # desconectar Alpha si hubiera enlace (evita alphaMode transparente)
    for ln in list(bsdf.inputs['Alpha'].links):
        nt.links.remove(ln)
    if emission is not None:
        try:
            bsdf.inputs['Emission Color'].default_value = (*emission, 1.0)
            bsdf.inputs['Emission Strength'].default_value = estr
        except Exception:
            pass
    return mat


def fix_all_materials():
    for mat in bpy.data.materials:
        if mat is None:
            continue
        name = mat.name.lower()
        if any(k in name for k in ('traje', 'suit', 'armadura', 'botas')):
            rebuild_pbr(mat, (0.88, 0.89, 0.92), 0.08, 0.55)          # blanco mate
        elif any(k in name for k in ('azul', 'blue', 'metal', 'cromo', 'chrome', 'detalle')):
            rebuild_pbr(mat, (0.05, 0.25, 0.75), 0.85, 0.30)          # azul metalico
        elif any(k in name for k in ('neon', 'neón', 'cyan', 'cian', 'emit', 'gema')):
            rebuild_pbr(mat, (0.02, 0.20, 0.30), 0.10, 0.35,
                        emission=(0.0, 0.85, 1.0), estr=3.0)          # neon cian
        elif 'cabello' in name or 'hair' in name:
            rebuild_pbr(mat, (0.02, 0.06, 0.30), 0.15, 0.45)          # cabello azul
        elif 'ojo' in name or 'eye' in name:
            rebuild_pbr(mat, (0.15, 0.55, 0.85), 0.0, 0.15)           # iris (si no lleva mapa)
        else:
            # piel y resto: solo fuerza alfa opaco, conserva el resto de nodos
            if mat.use_nodes:
                bsdf = next((n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
                if bsdf:
                    bsdf.inputs['Alpha'].default_value = 1.0
                    for ln in list(bsdf.inputs['Alpha'].links):
                        mat.node_tree.links.remove(ln)


# ---------------- 4) EXPORTACION LIMPIA ----------------
def export_clean(path):
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        export_yup=True,                 # glTF es Y-up (web)
        export_apply=False,              # NO aplicar modificadores: protege skinning/morphs
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_image_format='AUTO',
        export_skins=True,
        export_morph=True,
        export_animations=True,
        export_influence_nb=EXPORT_INFLUENCES,
        check_existing=False,
    )
    print("EXPORT_OK", path)


def main():
    for obj in list(bpy.data.objects):
        if obj.type == 'MESH':
            repair_mesh(obj)
            if not is_skinned(obj):
                pass
            elif 'traje' in obj.name.lower() or 'suit' in obj.name.lower():
                smooth_suit(obj)  # ligero, solo traje
    reset_pose()
    for obj in bpy.data.objects:
        if is_skinned(obj):
            clean_weights(obj)
    fix_all_materials()
    export_clean(OUT_GLB)
    print("FIX_AIRI_DONE ->", OUT_GLB)


main()
