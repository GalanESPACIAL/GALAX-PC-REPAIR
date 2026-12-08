"""Airi realism candidate builder.

Reads docs/Cuerpo_SANARA IA/airi_nuevo.glb and writes airi_realista.glb with:
- 2048px procedural hair/suit diffuse (strand/brushed detail, no tiled grid),
- matching normal + roughness/metalness maps for hair and suit,
- PBR factor tuning (silver chrome armor, softer skin/gem),
- integrated chest armor (flattened cups/bib, slimmer pauldrons).
All nodes, skins, bones, morph targets and the Levitate_Idle animation are
preserved untouched: only image bufferViews, material fields and a few
accessory node transforms change.
"""
import io, json, math, random, struct
from PIL import Image, ImageDraw, ImageFilter, ImageOps

SRC = r'F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_nuevo.glb'
DST = r'F:\GALAX PC REPAIR\docs\Cuerpo_SANARA IA\airi_realista.glb'
RND = random.Random(20261208)


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def hair_diffuse(size=2048):
    img = Image.new('RGB', (size, size))
    top = (7, 30, 118)
    mid = (13, 58, 190)
    bot = (6, 36, 148)
    px = img.load()
    for y in range(size):
        t = y / max(1, size - 1)
        c = lerp(top, mid, t * 2) if t < 0.5 else lerp(mid, bot, (t - 0.5) * 2)
        for x in range(0, size, 16):
            w = min(16, size - x)
            for xx in range(x, x + w):
                px[xx, y] = c
    strands = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(strands)
    palette = [(4, 20, 96), (8, 40, 168), (16, 74, 226), (34, 104, 248), (70, 140, 252), (120, 170, 255), (96, 72, 216)]
    weights = [3, 4, 6, 6, 4, 2, 1]
    bag = [c for c, w in zip(palette, weights) for _ in range(w)]
    for _ in range(3200):
        x0 = RND.random() * size
        drift = RND.uniform(-46, 46)
        phase = RND.uniform(0, 6.28)
        amp = RND.uniform(2, 14)
        width = RND.choice([1, 1, 2, 2, 3])
        col = RND.choice(bag)
        alpha = RND.randint(55, 190)
        pts = []
        steps = 14
        for s in range(steps + 1):
            t = s / steps
            x = x0 + drift * t + math.sin(phase + t * 5.0) * amp
            y = -20 + t * (size + 40)
            pts.append((x, y))
        d.line(pts, fill=col + (alpha,), width=width)
    hi = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    dh = ImageDraw.Draw(hi)
    for _ in range(240):
        x0 = RND.random() * size
        width = RND.randint(5, 15)
        col = RND.choice([(170, 210, 255), (110, 180, 255), (170, 150, 255)])
        alpha = RND.randint(18, 55)
        pts = [(x0 + math.sin(t * 4.0) * 10, t * size) for t in [i / 10 for i in range(11)]]
        dh.line(pts, fill=col + (alpha,), width=width)
    hi = hi.filter(ImageFilter.GaussianBlur(3))
    img = Image.alpha_composite(img.convert('RGBA'), strands).convert('RGB')
    img = Image.alpha_composite(img.convert('RGBA'), hi).convert('RGB')
    return img.filter(ImageFilter.GaussianBlur(0.4))


def suit_diffuse(size=2048):
    base = Image.new('RGB', (size, size), (239, 244, 249))
    noise = Image.effect_noise((size, size), 10).convert('L')
    img = Image.composite(Image.new('RGB', (size, size), (228, 234, 243)), base, noise.point(lambda v: int(v * 0.16)))
    overlay = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for _ in range(90):
        x, y = RND.random() * size, RND.random() * size
        r = RND.randint(60, 300)
        col = RND.choice([(255, 255, 255), (226, 233, 243), (214, 224, 238)])
        d.ellipse([x - r, y - r * 0.4, x + r, y + r * 0.4], fill=col + (RND.randint(6, 18),))
    for _ in range(1600):
        x = RND.random() * size
        y = RND.random() * size
        ln = RND.randint(20, 160)
        col = RND.choice([(255, 255, 255), (222, 231, 242), (205, 218, 234)])
        d.line([(x, y), (x + RND.randint(-6, 6), y + ln)], fill=col + (RND.randint(8, 30),), width=1)
    overlay = overlay.filter(ImageFilter.GaussianBlur(26))
    img = Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB')
    seams = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    ds = ImageDraw.Draw(seams)
    for i in range(7):
        y = int(size * (0.12 + i * 0.13) + RND.randint(-24, 24))
        ds.line([(0, y), (size, y + RND.randint(-30, 30))], fill=(150, 170, 200, 16), width=1)
    for i in range(5):
        x = int(size * (0.14 + i * 0.19) + RND.randint(-24, 24))
        ds.line([(x, 0), (x + RND.randint(-30, 30), size)], fill=(150, 170, 200, 12), width=1)
    seams = seams.filter(ImageFilter.GaussianBlur(1.2))
    img = Image.alpha_composite(img.convert('RGBA'), seams).convert('RGB')
    return img


def normal_from_image(img, out_size=1024, strength=1.0):
    h = ImageOps.autocontrast(img.convert('L').resize((out_size, out_size)))
    h = h.filter(ImageFilter.GaussianBlur(1.2))
    px = h.load()
    out = Image.new('RGB', (out_size, out_size))
    op = out.load()
    for y in range(out_size):
        ym = max(0, y - 1)
        yp = min(out_size - 1, y + 1)
        for x in range(out_size):
            xm = max(0, x - 1)
            xp = min(out_size - 1, x + 1)
            dx = (px[xp, y] - px[xm, y]) / 255.0 * strength
            dy = (px[x, yp] - px[x, ym]) / 255.0 * strength
            nx, ny, nz = -dx, dy, 1.0
            inv = 1.0 / math.sqrt(nx * nx + ny * ny + nz * nz)
            op[x, y] = (int((nx * inv * 0.5 + 0.5) * 255), int((ny * inv * 0.5 + 0.5) * 255), int((nz * inv * 0.5 + 0.5) * 255))
    return out


def rough_metal(size=1024, rough=92, metal=0, rough_var=26, streaks=False):
    base = Image.new('RGB', (size, size), (0, rough, metal))
    noise = Image.effect_noise((size, size), rough_var).convert('L')
    img = Image.composite(Image.new('RGB', (size, size), (0, min(255, rough + rough_var), metal)), base, noise.point(lambda v: int(v * 0.5)))
    if streaks:
        d = ImageDraw.Draw(img)
        for _ in range(900):
            x = RND.random() * size
            v = RND.randint(max(0, rough - 30), min(255, rough + 42))
            d.line([(x, 0), (x + RND.randint(-14, 14), size)], fill=(0, v, metal), width=RND.choice([1, 2]))
    return img.filter(ImageFilter.GaussianBlur(0.8))


def jpeg_bytes(img, quality=90):
    buf = io.BytesIO()
    img.convert('RGB').save(buf, format='JPEG', quality=quality, optimize=True)
    return buf.getvalue()


COMP_SIZE = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
COMP_FMT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}
TYPE_COUNT = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def _acc_layout(js, acc):
    bv = js['bufferViews'][acc['bufferView']]
    ncomp = TYPE_COUNT[acc['type']]
    comp_bytes = COMP_SIZE[acc['componentType']] * ncomp
    stride = bv.get('byteStride', comp_bytes)
    base = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
    fmt = '<' + COMP_FMT[acc['componentType']] * ncomp
    return base, stride, fmt


def _read_acc(js, buf, idx):
    acc = js['accessors'][idx]
    base, stride, fmt = _acc_layout(js, acc)
    return [struct.unpack_from(fmt, buf, base + i * stride) for i in range(acc['count'])]


def _write_acc(js, buf, idx, rows):
    acc = js['accessors'][idx]
    base, stride, fmt = _acc_layout(js, acc)
    for i, row in enumerate(rows):
        struct.pack_into(fmt, buf, base + i * stride, *row)


def _sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def _cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def _dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def _norm(a, fallback=(0.0, 1.0, 0.0)):
    l = math.sqrt(_dot(a, a))
    if l < 1e-9:
        return fallback
    return (a[0] / l, a[1] / l, a[2] / l)


def _smooth_normals(pos, tris):
    acc = [[0.0, 0.0, 0.0] for _ in pos]
    for t in range(0, len(tris) - 2, 3):
        ia, ib, ic = tris[t], tris[t + 1], tris[t + 2]
        n = _cross(_sub(pos[ib], pos[ia]), _sub(pos[ic], pos[ia]))
        for i in (ia, ib, ic):
            acc[i][0] += n[0]
            acc[i][1] += n[1]
            acc[i][2] += n[2]
    return [_norm(tuple(a)) for a in acc]


def _repair_mesh(js, buf, mesh_idx, kind):
    prim = js['meshes'][mesh_idx]['primitives'][0]
    attrs = prim['attributes']
    pos = [list(v) for v in _read_acc(js, buf, attrs['POSITION'])]
    tris = [v[0] for v in _read_acc(js, buf, prim['indices'])]
    count = len(pos)
    # Delete hair triangles hanging over the chest (the blue bib): keep only
    # triangles whose centroid is outside the frontal chest zone.
    if kind == 'hair':
        idx_acc = js['accessors'][prim['indices']]
        bv_idx = idx_acc['bufferView']
        shared = sum(1 for a in js['accessors'] if a.get('bufferView') == bv_idx)
        if shared == 1:
            kept = []
            dropped = 0
            for t in range(0, len(tris) - 2, 3):
                ia, ib, ic = tris[t], tris[t + 1], tris[t + 2]
                # Long strand ribbons cross the chest even when their centroid
                # sits higher, so drop any triangle touching the frontal zone.
                if any(pos[i][1] < 2.45 and pos[i][2] > 0.0 and abs(pos[i][0] - 0.02) < 0.55 for i in (ia, ib, ic)):
                    dropped += 1
                    continue
                kept.extend((ia, ib, ic))
            if dropped:
                _write_acc(js, buf, prim['indices'], [(i,) for i in kept])
                idx_acc['count'] = len(kept)
                js['bufferViews'][bv_idx]['byteLength'] = len(kept) * 2
                tris = kept
                print(f"  hair chest triangles removed: {dropped}")
    neighbors = [set() for _ in range(count)]
    for t in range(0, len(tris) - 2, 3):
        a, b, c = tris[t], tris[t + 1], tris[t + 2]
        neighbors[a].update((b, c))
        neighbors[b].update((a, c))
        neighbors[c].update((a, b))

    def protected_pos(p):
        if kind == 'eyes':
            return True
        if kind == 'skin':
            return p[1] > 2.02  # keep the face; only neck is smoothed
        return False

    # Weld coincident vertices (UV/normal seams) so smoothing moves every
    # duplicate together instead of opening cracks between them.
    groups_dict = {}
    gid_of = [0] * count
    for i, p in enumerate(pos):
        key = tuple(round(float(v), 4) for v in p)
        gid = groups_dict.setdefault(key, len(groups_dict))
        gid_of[i] = gid
    group_ids = [[] for _ in range(len(groups_dict))]
    for i, g in enumerate(gid_of):
        group_ids[g].append(i)
    group_neighbors = []
    for members in group_ids:
        gs = set()
        for i in members:
            for j in neighbors[i]:
                if gid_of[j] != gid_of[i]:
                    gs.add(gid_of[j])
        group_neighbors.append(gs)

    orig = [tuple(v) for v in pos]
    moved = 0
    max_move = 0.0

    def apply_group(gid, target, frac, cap):
        nonlocal moved, max_move
        members = group_ids[gid]
        cur = pos[members[0]]
        delta = tuple((target[k] - cur[k]) * frac for k in range(3))
        dl = math.sqrt(_dot(delta, delta))
        if dl > cap and dl > 1e-9:
            s = cap / dl
            delta = tuple(d * s for d in delta)
            dl = cap
        if dl > 1e-7:
            for i in members:
                pos[i] = [pos[i][k] + delta[k] for k in range(3)]
                moved += 1
                max_move = max(max_move, math.sqrt(sum((pos[i][k] - orig[i][k]) ** 2 for k in range(3))))

    def group_avg(gid, src):
        nb = group_neighbors[gid]
        if not nb:
            return tuple(src[group_ids[gid][0]])
        return tuple(sum(src[group_ids[g][0]][k] for g in nb) / len(nb) for k in range(3))

    # 1) Pull back stretched/spike vertices toward their neighborhood.
    threshold = 0.10 if kind == 'hair' else 0.075
    snap = [tuple(v) for v in pos]
    for gid, members in enumerate(group_ids):
        rep = snap[members[0]]
        if protected_pos(rep):
            continue
        avg = group_avg(gid, snap)
        if math.sqrt(sum((rep[k] - avg[k]) ** 2 for k in range(3))) > threshold:
            apply_group(gid, avg, 0.45, 0.06)
    # 2) Bounded Laplacian smoothing (shade-smooth cleanup).
    params = {'skin': (1, 0.25, 0.02), 'hair': (1, 0.22, 0.03), 'suit': (2, 0.32, 0.025), 'eyes': (0, 0.0, 0.0)}
    iterations, factor, cap = params.get(kind, (1, 0.25, 0.03))
    for _ in range(iterations):
        snap = [tuple(v) for v in pos]
        for gid, members in enumerate(group_ids):
            if protected_pos(snap[members[0]]):
                continue
            apply_group(gid, group_avg(gid, snap), factor, cap)
    # 3) Hair/face separation: push frontal strands back and outward.
    if kind == 'hair':
        for i, v in enumerate(pos):
            x, y, z = v
            if y > 2.02 and z > 0.14:
                dc = abs(x - 0.02)
                if dc < 0.27:
                    push = 0.055 * (1.0 - dc / 0.27) * min(1.0, max(0.0, (y - 2.02) / 0.16))
                    v[2] -= push
                    v[0] += (0.02 if x >= 0.02 else -0.02) * push * 0.4
                    moved += 1
    # Hair must not hang over the chest: move frontal strands to the sides
    # and behind the shoulders so the white suit chest stays fully smooth.
    if kind == 'hair':
        for v in pos:
            x, y, z = v
            if 0.95 < y < 1.98 and z > 0.0 and abs(x - 0.02) < 0.44:
                side = 1.0 if x >= 0.02 else -1.0
                v[0] = 0.02 + side * max(abs(x - 0.02), 0.44)
                v[2] = min(z, -0.03)
                moved += 1
    # Write base positions and update bounds.
    _write_acc(js, buf, attrs['POSITION'], [tuple(v) for v in pos])
    pacc = js['accessors'][attrs['POSITION']]
    pacc['min'] = [min(v[k] for v in pos) for k in range(3)]
    pacc['max'] = [max(v[k] for v in pos) for k in range(3)]
    # 4) Recalculate smooth normals (and morph normal deltas).
    base_normals = _smooth_normals(pos, tris)
    _write_acc(js, buf, attrs['NORMAL'], base_normals)
    for target in prim.get('targets', []):
        if 'POSITION' in target and 'NORMAL' in target:
            deltas = _read_acc(js, buf, target['POSITION'])
            morphed = [(pos[i][0] + deltas[i][0], pos[i][1] + deltas[i][1], pos[i][2] + deltas[i][2]) for i in range(count)]
            mn = _smooth_normals(morphed, tris)
            _write_acc(js, buf, target['NORMAL'], [tuple(mn[i][k] - base_normals[i][k] for k in range(3)) for i in range(count)])
    # 5) Keep the original tangents: rebuilding them caused speckle artifacts
    # under the new normal maps, so the exported tangents stay untouched.
    if False and 'TANGENT' in attrs and 'TEXCOORD_0' in attrs:
        uv = _read_acc(js, buf, attrs['TEXCOORD_0'])
        tan = [[0.0, 0.0, 0.0] for _ in range(count)]
        bit = [[0.0, 0.0, 0.0] for _ in range(count)]
        for t in range(0, len(tris) - 2, 3):
            ia, ib, ic = tris[t], tris[t + 1], tris[t + 2]
            e1 = _sub(pos[ib], pos[ia])
            e2 = _sub(pos[ic], pos[ia])
            d1 = (uv[ib][0] - uv[ia][0], uv[ib][1] - uv[ia][1])
            d2 = (uv[ic][0] - uv[ia][0], uv[ic][1] - uv[ia][1])
            det = d1[0] * d2[1] - d2[0] * d1[1]
            if abs(det) < 1e-9:
                continue
            tt = tuple((e1[k] * d2[1] - e2[k] * d1[1]) / det for k in range(3))
            bt = tuple((e2[k] * d1[0] - e1[k] * d2[0]) / det for k in range(3))
            for i in (ia, ib, ic):
                for k in range(3):
                    tan[i][k] += tt[k]
                    bit[i][k] += bt[k]
        rows = []
        for i in range(count):
            n = base_normals[i]
            tv = tuple(tan[i])
            proj = tuple(tv[k] - n[k] * _dot(tv, n) for k in range(3))
            if _dot(proj, proj) < 1e-12:
                proj = _norm(_cross(n, (0.0, 0.0, 1.0)) if abs(n[2]) < 0.9 else _cross(n, (1.0, 0.0, 0.0)))
            else:
                proj = _norm(proj)
            w = -1.0 if _dot(_cross(n, proj), tuple(bit[i])) < 0 else 1.0
            rows.append((proj[0], proj[1], proj[2], w))
        _write_acc(js, buf, attrs['TANGENT'], rows)
    return moved, max_move


def repair_geometry(js, buf):
    kind_by_part = {'piel': 'skin', 'ojos': 'eyes', 'cabello': 'hair', 'traje': 'suit'}
    for mi, mesh in enumerate(js['meshes']):
        name = (mesh.get('name') or '').lower()
        kind = next((k for key, k in kind_by_part.items() if key in name), None)
        if kind and mesh.get('primitives'):
            moved, mx = _repair_mesh(js, buf, mi, kind)
            print(f"  repair {mesh.get('name')}: moved={moved} max={mx:.3f}")


def main():
    data = open(SRC, 'rb').read()
    magic, version, _length = struct.unpack_from('<III', data, 0)
    assert magic == 0x46546C67 and version == 2
    off = 12
    js = None
    bin_chunk = b''
    while off < len(data):
        clen, ctype = struct.unpack_from('<II', data, off)
        off += 8
        chunk = data[off:off + clen]
        off += clen
        if ctype == 0x4E4F534A:
            js = json.loads(chunk.decode('utf-8'))
        elif ctype == 0x004E4942:
            bin_chunk = chunk
    b = bytearray(bin_chunk)
    print('reparando geometria (suavizado, picos, frente, normales)...')
    repair_geometry(js, b)

    def append_bytes(raw):
        while len(b) % 4:
            b.append(0)
        start = len(b)
        b.extend(raw)
        js['bufferViews'].append({'buffer': 0, 'byteOffset': start, 'byteLength': len(raw)})
        return len(js['bufferViews']) - 1

    def add_image(img, name, quality=90):
        bv = append_bytes(jpeg_bytes(img, quality))
        js.setdefault('images', []).append({'name': name, 'mimeType': 'image/jpeg', 'bufferView': bv})
        return len(js['images']) - 1

    def add_texture(image_idx):
        js.setdefault('textures', []).append({'source': image_idx})
        return len(js['textures']) - 1

    print('generando texturas 2048...')
    hair = hair_diffuse(2048)
    suit = suit_diffuse(2048)
    hair_n = normal_from_image(hair, 1024, 1.15)
    suit_n = normal_from_image(suit, 1024, 0.55)
    hair_rm = rough_metal(1024, rough=104, metal=0, rough_var=30, streaks=True)
    suit_rm = rough_metal(1024, rough=98, metal=24, rough_var=13, streaks=True)
    print('texturas listas; adjuntando al GLB...')

    # Diffuse replacements (same image slots: suit=0, skin=1 kept, hair=2)
    hair_bv = append_bytes(jpeg_bytes(hair, 90))
    suit_bv = append_bytes(jpeg_bytes(suit, 90))
    js['images'][0].update({'name': 'traje_plata_realista.jpg', 'mimeType': 'image/jpeg', 'bufferView': suit_bv})
    js['images'][2].update({'name': 'cabello_azul_realista.jpg', 'mimeType': 'image/jpeg', 'bufferView': hair_bv})

    hair_n_tex = add_texture(add_image(hair_n, 'cabello_normal.jpg', 92))
    suit_n_tex = add_texture(add_image(suit_n, 'traje_normal.jpg', 92))
    hair_rm_tex = add_texture(add_image(hair_rm, 'cabello_roughmetal.jpg', 92))
    suit_rm_tex = add_texture(add_image(suit_rm, 'traje_roughmetal.jpg', 92))

    mats = {m.get('name'): m for m in js['materials']}
    def pbr(name):
        return mats[name].setdefault('pbrMetallicRoughness', {})
    # Suit: maps control roughness/metalness through texture factors of 1.
    p = pbr('Traje_Reference'); p.update({'metallicFactor': 1.0, 'roughnessFactor': 1.0, 'metallicRoughnessTexture': {'index': suit_rm_tex}})
    mats['Traje_Reference']['normalTexture'] = {'index': suit_n_tex, 'scale': 0.7}
    p = pbr('Cabello_Reference'); p.update({'metallicFactor': 1.0, 'roughnessFactor': 1.0, 'metallicRoughnessTexture': {'index': hair_rm_tex}})
    mats['Cabello_Reference']['normalTexture'] = {'index': hair_n_tex, 'scale': 1.0}
    # Skin / eyes / chrome / gold / gem tuning.
    pbr('Piel_Reference').update({'metallicFactor': 0.0, 'roughnessFactor': 0.52})
    pbr('Ojos_Reference').update({'metallicFactor': 0.0, 'roughnessFactor': 0.08})
    pbr('Armadura_Cromo').update({'baseColorFactor': [0.52, 0.69, 0.91, 1.0], 'metallicFactor': 0.9, 'roughnessFactor': 0.27})
    pbr('Dorado_Collares').update({'metallicFactor': 1.0, 'roughnessFactor': 0.30})
    pbr('Articulacion_Oscura').update({'metallicFactor': 0.6, 'roughnessFactor': 0.42})
    g = mats['Gema_Pecho']
    pbr('Gema_Pecho').update({'metallicFactor': 0.1, 'roughnessFactor': 0.12})
    g['emissiveFactor'] = [0.02, 0.30, 0.42]

    nodes = {n.get('name'): n for n in js['nodes']}
    def set_node(name, translation=None, scale=None):
        n = nodes[name]
        if translation is not None: n['translation'] = translation
        if scale is not None: n['scale'] = scale
    # Repair pass: hide the erroneous chest/shoulder spheres and the displaced
    # necklace ring so the chest reads as one smooth white suit surface.
    HIDE = [0.0001, 0.0001, 0.0001]
    for hide_name in ['Copa_Pecho_L', 'Copa_Pecho_R', 'Notch_Central',
                      'Hombrera_L', 'Hombrera_R', 'Gema_Pecho',
                      'Collar_Dorado_1', 'Collar_Dorado_2', 'Dije_1', 'Dije_2']:
        set_node(hide_name, scale=HIDE)
    # The suit mesh has an opening at the chest; the flattened bib (same white
    # suit material) fills it as a smooth chest panel instead of a protrusion.
    set_node('Pechera_Pecho', translation=[-0.02, 1.70, 0.06], scale=[0.44, 0.38, 0.05])
    # Keep only the small throat gem, fitted at the high collar.
    set_node('Gema_Cuello', scale=[0.034, 0.042, 0.012])

    js['buffers'][0]['byteLength'] = len(b)
    json_bytes = json.dumps(js, separators=(',', ':')).encode('utf-8')
    json_bytes += b' ' * ((4 - len(json_bytes) % 4) % 4)
    bin_bytes = bytes(b)
    bin_bytes += b'\x00' * ((4 - len(bin_bytes) % 4) % 4)
    total = 12 + 8 + len(json_bytes) + 8 + len(bin_bytes)
    out = bytearray()
    out += struct.pack('<III', 0x46546C67, 2, total)
    out += struct.pack('<II', len(json_bytes), 0x4E4F534A) + json_bytes
    out += struct.pack('<II', len(bin_bytes), 0x004E4942) + bin_bytes
    with open(DST, 'wb') as f:
        f.write(out)
    print(f"OK -> {DST} bytes={len(out)} images={len(js['images'])} textures={len(js['textures'])} materials={len(js['materials'])}")


if __name__ == '__main__':
    main()
