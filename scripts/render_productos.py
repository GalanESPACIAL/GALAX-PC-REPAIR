import bpy, json, math, os, random, re, sys
from mathutils import Vector

# Uso: blender -b --factory-startup --python render_productos.py -- <audit.json> <outdir> [codigo1,codigo2,...]
argv = sys.argv[sys.argv.index("--") + 1:]
AUDIT = argv[0]
OUTDIR = argv[1]
ONLY = set(argv[2].split(",")) if len(argv) > 2 and argv[2] else None

data = json.load(open(AUDIT, encoding="utf-8"))
PRODUCTS = data["sin_foto_real"]
if ONLY:
    PRODUCTS = [p for p in PRODUCTS if p["codigo"] in ONLY]

# ---------- escena / camara / luces ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
try:
    scene.display.shading.light = 'STUDIO'
    scene.display.shading.color_type = 'MATERIAL'
    scene.display.shading.show_cavity = True
    scene.display.shading.show_shadows = True
except Exception as e:
    print("shading setup:", e)
scene.render.resolution_x = 1024
scene.render.resolution_y = 768
scene.render.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'Filmic'
scene.view_settings.look = 'Medium High Contrast'
try:
    scene.eevee.taa_render_samples = 64
except Exception:
    pass

world = bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.008, 0.014, 0.030, 1.0)
bg.inputs[1].default_value = 0.55

def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

cam_data = bpy.data.cameras.new("Cam")
cam_data.lens = 42
cam = bpy.data.objects.new("Cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location = (4.6, 5.6, 3.1)
look_at(cam, (0, 0, 0.75))

def area_light(name, loc, energy, color, size=4.0):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy = energy
    ld.color = color
    ld.shape = 'RECTANGLE'
    ld.size = size
    ld.size_y = size * 0.6
    ob = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(ob)
    ob.location = loc
    look_at(ob, (0, 0, 0.7))
    return ob

area_light("Key", (3.5, 4.0, 6.0), 900, (1.0, 0.96, 0.90))
area_light("Fill", (-4.5, 3.0, 2.5), 320, (0.65, 0.85, 1.0))
area_light("Rim", (-1.0, -4.5, 4.5), 600, (0.62, 0.55, 1.0))

# piso
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0))
floor = bpy.context.active_object
floor.name = "FLOOR"
fm = bpy.data.materials.new("FloorMat")
fm.use_nodes = True
fbsdf = fm.node_tree.nodes["Principled BSDF"]
fbsdf.inputs["Base Color"].default_value = (0.012, 0.018, 0.035, 1)
fbsdf.inputs["Roughness"].default_value = 0.38
fbsdf.inputs["Metallic"].default_value = 0.25
fm.diffuse_color = (0.03, 0.05, 0.09, 1.0)
floor.data.materials.append(fm)

# ---------- materiales ----------
MATCACHE = {}
def mat(name, color, metallic=0.0, roughness=0.45, emission=None, emission_strength=1.0):
    if name in MATCACHE:
        return MATCACHE[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    diff = emission if emission is not None else color
    m.diffuse_color = (diff[0], diff[1], diff[2], 1.0)
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None:
        try:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        except Exception:
            bsdf.inputs["Emission"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    MATCACHE[name] = m
    return m

COLORS = {
    "silver": (0.72, 0.74, 0.78), "plata": (0.72, 0.74, 0.78), "platinum": (0.78, 0.79, 0.80),
    "grey": (0.32, 0.33, 0.36), "gray": (0.32, 0.33, 0.36), "grafito": (0.16, 0.16, 0.18),
    "graphite": (0.16, 0.16, 0.18), "black": (0.055, 0.055, 0.065), "negro": (0.055, 0.055, 0.065),
    "white": (0.82, 0.83, 0.85), "blanco": (0.82, 0.83, 0.85), "blue": (0.10, 0.22, 0.55),
    "azul": (0.10, 0.22, 0.55), "sky": (0.45, 0.62, 0.78), "midnight": (0.06, 0.07, 0.11),
    "starlight": (0.78, 0.72, 0.62), "dark": (0.08, 0.08, 0.10), "ash": (0.20, 0.19, 0.20),
    "green": (0.10, 0.30, 0.18), "white": (0.82, 0.83, 0.85),
}

def body_color(nombre, categoria):
    low = nombre.lower()
    tail = low.split("/")[-1]
    for key, col in COLORS.items():
        if key in tail:
            return col, key
    for key, col in COLORS.items():
        if key in low:
            return col, key
    return (0.55, 0.57, 0.62), "default"

def screen_texture():
    name = "ScreenTex"
    if name in bpy.data.images:
        return bpy.data.images[name]
    w, h = 256, 192
    img = bpy.data.images.new(name, w, h)
    px = []
    for y in range(h):
        for x in range(w):
            u, v = x / w, y / h
            r = 0.05 + 0.55 * (1 - u) * v
            g = 0.10 + 0.45 * u * v + 0.15 * math.sin(u * 6.0)
            b = 0.35 + 0.55 * (1 - v) * (0.5 + 0.5 * math.sin(u * 3.0 + v * 2.0))
            px.extend([r, g, b, 1.0])
    img.pixels = px
    img.update()
    return img

SCREEN_TEX = None
def screen_mat(hue_seed):
    global SCREEN_TEX
    if SCREEN_TEX is None:
        SCREEN_TEX = screen_texture()
    rnd = random.Random(hue_seed)
    tint = (0.7 + rnd.random() * 0.5, 0.7 + rnd.random() * 0.5, 0.85 + rnd.random() * 0.4)
    key = f"Screen{hue_seed % 4}"
    if key in MATCACHE:
        return MATCACHE[key]
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    m.diffuse_color = [(0.15, 0.45, 0.95, 1.0), (0.45, 0.20, 0.85, 1.0), (0.05, 0.65, 0.75, 1.0), (0.90, 0.45, 0.15, 1.0)][abs(hue_seed) % 4]
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = SCREEN_TEX
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    try:
        bsdf.inputs["Emission Color"].default_value = (tint[0] * 0.4, tint[1] * 0.4, tint[2] * 0.5, 1.0)
    except Exception:
        bsdf.inputs["Emission"].default_value = (tint[0] * 0.4, tint[1] * 0.4, tint[2] * 0.5, 1.0)
    bsdf.inputs["Emission Strength"].default_value = 1.4
    bsdf.inputs["Roughness"].default_value = 0.25
    MATCACHE[key] = m
    return m

def box(name, loc, dims, material, bevel=0.012, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.dimensions = dims
    ob.rotation_euler = rot
    if material:
        ob.data.materials.append(material)
    if bevel and bevel > 0:
        mod = ob.modifiers.new("bev", 'BEVEL')
        mod.width = bevel
        mod.segments = 2
    if parent is not None:
        ob.parent = parent
        # mantener transformacion mundial deseada
        ob.matrix_parent_inverse = parent.matrix_world.inverted()
    return ob

def cyl(name, loc, radius, depth, material, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, location=loc, vertices=24)
    ob = bpy.context.active_object
    ob.name = name
    ob.rotation_euler = rot
    if material:
        ob.data.materials.append(material)
    if parent is not None:
        ob.parent = parent
        ob.matrix_parent_inverse = parent.matrix_world.inverted()
    return ob

def empty_at(name, loc, rot=(0, 0, 0)):
    ob = bpy.data.objects.new(name, None)
    scene.collection.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    return ob

GAMING_WORDS = ["gaming", "legion", "omen", "victus", "alienware", "rog", "tuf", "predator", "katana", "raider", "pulse", "stealth", "nitro", "helium", "zephyrus", "strix", "loq", "gladius"]

def is_gaming(nombre):
    low = nombre.lower()
    return any(w in low for w in GAMING_WORDS)

def size_factor(nombre):
    m = re.search(r'(\d+(?:\.\d+)?)\s*["”]', nombre)
    if not m:
        m = re.search(r'(\d+(?:\.\d+)?)["”]', nombre)
    if not m:
        return 1.0
    try:
        sz = float(m.group(1))
    except Exception:
        return 1.0
    if sz <= 11.6: return 0.80
    if sz <= 13.5: return 0.88
    if sz <= 14.5: return 0.95
    if sz <= 15.6: return 1.03
    if sz <= 16.5: return 1.08
    return 1.16

def hash_seed(s):
    h = 0
    for ch in s:
        h = (h * 31 + ord(ch)) % 100000
    return h

def build_laptop(p, nombre, body_col):
    sf = size_factor(nombre)
    W = 3.3 * sf; D = 2.25 * sf; H = 0.10
    gaming = is_gaming(nombre)
    seed = hash_seed(p["codigo"])
    body = mat(f"Body_{p['codigo']}", body_col, metallic=0.85, roughness=0.34)
    dark = mat("DarkPlastic", (0.03, 0.03, 0.035), 0.2, 0.55)
    kb_em = (0.05, 0.5, 0.65) if gaming else None
    kb = mat(f"Kb_{p['codigo']}", (0.05, 0.05, 0.06), 0.1, 0.5, emission=kb_em, emission_strength=0.7 if gaming else 1.0)
    box("PROD_Base", (0, 0, H / 2), (W, D, H), body, bevel=0.025)
    box("PROD_Keyboard", (0, -D * 0.10, H + 0.006), (W * 0.84, D * 0.44, 0.015), kb, bevel=0.005)
    box("PROD_Trackpad", (0, D * 0.30, H + 0.005), (W * 0.36, D * 0.24, 0.012), body, bevel=0.008)
    if gaming:
        strip_m = mat(f"Glow_{p['codigo']}", (0.05, 0.4, 0.55), 0.1, 0.4, emission=(0.1, 0.75, 0.95), emission_strength=2.2)
        box("PROD_GlowStrip", (0, D / 2 + 0.004, H * 0.55), (W * 0.88, 0.015, 0.03), strip_m, bevel=0.004)
    screen_h = W * 0.64
    hinge = empty_at("PROD_Hinge", (0, -D / 2 + 0.03, H))
    tilt = math.radians(14)  # hacia atras desde vertical
    hinge.rotation_euler = (tilt, 0, 0)
    lid = box("PROD_Lid", (0, 0, screen_h / 2), (W, 0.055, screen_h), body, bevel=0.02)
    lid.parent = hinge
    lid.location = (0, 0.0, screen_h / 2)
    scr = box("PROD_Screen", (0, 0, screen_h / 2), (W * 0.92, 0.012, screen_h * 0.90), screen_mat(seed), bevel=0.002)
    scr.parent = hinge
    scr.location = (0, 0.034, screen_h / 2)
    if "duo" in nombre.lower():
        dual = box("PROD_DualScreen", (0, -D * 0.02, H + screen_h * 0.16), (W * 0.92, 0.03, screen_h * 0.34), screen_mat(seed + 3), bevel=0.008, rot=(math.radians(58), 0, 0))
    return

def build_handheld(p, nombre, body_col):
    body = mat(f"Body_{p['codigo']}", body_col, metallic=0.4, roughness=0.45)
    dark = mat("DarkPlastic2", (0.04, 0.04, 0.045), 0.2, 0.5)
    box("PROD_Handheld", (0, 0, 0.55), (3.1, 0.32, 1.25), body, bevel=0.06, rot=(math.radians(-68), 0, 0))
    scr = box("PROD_HandScreen", (0, 0.10, 0.62), (2.35, 0.03, 0.92), screen_mat(hash_seed(p["codigo"])), bevel=0.01, rot=(math.radians(-68), 0, 0))
    cyl("PROD_StickL", (-1.02, 0.22, 0.62), 0.10, 0.10, dark, rot=(math.radians(22), 0, 0))
    cyl("PROD_StickR", (1.02, 0.22, 0.62), 0.10, 0.10, dark, rot=(math.radians(22), 0, 0))

def build_tower(p, nombre, body_col):
    gaming = is_gaming(nombre)
    body = mat(f"Body_{p['codigo']}", body_col, metallic=0.75, roughness=0.38)
    darkglass = mat("GlassDark", (0.015, 0.02, 0.03), 0.6, 0.18)
    H = 2.7; W = 1.15; D = 2.1
    box("PROD_Tower", (0, 0, H / 2), (W, D, H), body, bevel=0.03)
    box("PROD_FrontGlass", (W * 0.30, D / 2 + 0.005, H * 0.58), (W * 0.62, 0.02, H * 0.72), darkglass, bevel=0.01)
    fan_m = mat(f"Fan_{p['codigo']}", (0.05, 0.35, 0.5), 0.1, 0.4, emission=(0.1, 0.7, 0.95) if gaming else (0.2, 0.3, 0.4), emission_strength=1.8 if gaming else 0.7)
    for i, zz in enumerate([H * 0.38, H * 0.58, H * 0.78]):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.17, minor_radius=0.025, major_segments=28, minor_segments=10,
                                         location=(W * 0.30, D / 2 + 0.03, zz), rotation=(0, 0, 0))
        fan = bpy.context.active_object
        fan.name = f"PROD_Fan{i}"
        fan.rotation_euler = (math.radians(90), 0, 0)
        fan.data.materials.append(fan_m)
    box("PROD_TopVent", (0, 0, H + 0.01), (W * 0.8, D * 0.7, 0.03), darkglass, bevel=0.01)

def build_mini(p, nombre, body_col):
    body = mat(f"Body_{p['codigo']}", body_col, metallic=0.8, roughness=0.35)
    dark = mat("DarkPlastic3", (0.04, 0.04, 0.045), 0.2, 0.5)
    if "imac" in nombre.lower() or "all-in-one" in nombre.lower() or "aio" in nombre.lower():
        build_aio(p, nombre, body_col)
        return
    if "mac studio" in nombre.lower():
        box("PROD_MacStudio", (0, 0, 0.62), (1.7, 1.7, 1.24), body, bevel=0.10)
        cyl("PROD_TopDot", (0.45, 0.45, 1.26), 0.07, 0.02, dark)
        return
    if "mac pro" in nombre.lower():
        box("PROD_MacPro", (0, 0, 1.15), (1.7, 2.0, 2.3), body, bevel=0.05)
        box("PROD_MacProFront", (0, 1.01, 1.15), (1.45, 0.03, 1.9), dark, bevel=0.01)
        return
    # mini PC generico / mac mini
    box("PROD_Mini", (0, 0, 0.20), (2.1, 2.1, 0.40), body, bevel=0.08)
    cyl("PROD_MiniButton", (0.7, 0.7, 0.42), 0.09, 0.03, dark)

def build_aio(p, nombre, body_col):
    body = mat(f"Body_{p['codigo']}", body_col, metallic=0.85, roughness=0.32)
    dark = mat("DarkPlastic4", (0.04, 0.04, 0.045), 0.3, 0.45)
    scr_m = screen_mat(hash_seed(p["codigo"]))
    tilt = math.radians(8)
    screen = box("PROD_AioScreen", (0, -0.15, 1.65), (3.5, 0.09, 2.05), body, bevel=0.04, rot=(tilt, 0, 0))
    disp = box("PROD_AioDisp", (0, -0.095, 1.68), (3.3, 0.02, 1.86), scr_m, bevel=0.01, rot=(tilt, 0, 0))
    box("PROD_AioNeck", (0, -0.28, 0.55), (0.35, 0.15, 1.1), body, bevel=0.03)
    box("PROD_AioBase", (0, -0.10, 0.05), (1.6, 0.95, 0.09), body, bevel=0.03)

def build_monitor(p, nombre, body_col):
    dark = mat(f"Body_{p['codigo']}", (0.05, 0.05, 0.06), 0.5, 0.4)
    scr_m = screen_mat(hash_seed(p["codigo"]))
    tilt = math.radians(6)
    box("PROD_MonPanel", (0, -0.10, 1.55), (3.5, 0.07, 2.0), dark, bevel=0.03, rot=(tilt, 0, 0))
    box("PROD_MonDisp", (0, -0.055, 1.58), (3.34, 0.02, 1.84), scr_m, bevel=0.01, rot=(tilt, 0, 0))
    box("PROD_MonNeck", (0, -0.18, 0.45), (0.28, 0.12, 0.95), dark, bevel=0.02)
    box("PROD_MonBase", (0, -0.05, 0.04), (1.5, 0.9, 0.07), dark, bevel=0.03)

def build_product(p):
    nombre = p.get("nombre") or ""
    categoria = p.get("categoria") or ""
    body_col, _ = body_color(nombre, categoria)
    low = nombre.lower()
    if "legion go" in low or "rog ally" in low:
        build_handheld(p, nombre, body_col)
    elif "monitor" in low and categoria == "Monitores":
        build_monitor(p, nombre, body_col)
    elif any(k in low for k in ["all-in-one", "aio", "imac"]):
        build_aio(p, nombre, body_col)
    elif any(k in low for k in ["mini pc", "tiny", "mac mini", "mac studio", "mac pro", "pn51", "pn64"]):
        build_mini(p, nombre, body_col)
    elif categoria == "Desktops":
        build_tower(p, nombre, body_col)
    else:
        build_laptop(p, nombre, body_col)

def clear_product():
    names = [o.name for o in bpy.data.objects if o.name.startswith("PROD_")]
    for n in names:
        ob = bpy.data.objects.get(n)
        if ob:
            bpy.data.objects.remove(ob, do_unlink=True)
    # materiales por-producto se conservan en cache (limite: pocos)

os.makedirs(OUTDIR, exist_ok=True)
done = 0
for p in PRODUCTS:
    code = p["codigo"]
    clear_product()
    build_product(p)
    scene.render.filepath = os.path.join(OUTDIR, code + ".png")
    bpy.ops.render.render(write_still=True)
    print(f"RENDER OK {code} -> {scene.render.filepath}", flush=True)
    done += 1
print(f"TOTAL RENDERED {done}")
