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
    top = (10, 38, 140)
    mid = (18, 72, 210)
    bot = (8, 46, 170)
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
    palette = [(6, 26, 110), (12, 54, 190), (24, 96, 255), (52, 128, 255), (96, 170, 255), (150, 190, 255), (120, 90, 230)]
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
    base = Image.new('RGB', (size, size), (216, 226, 240))
    noise = Image.effect_noise((size, size), 18).convert('L')
    img = Image.composite(Image.new('RGB', (size, size), (205, 218, 236)), base, noise.point(lambda v: int(v * 0.35)))
    overlay = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for _ in range(90):
        x, y = RND.random() * size, RND.random() * size
        r = RND.randint(60, 300)
        col = RND.choice([(150, 225, 255), (178, 158, 255), (255, 255, 255), (120, 170, 255)])
        d.ellipse([x - r, y - r * 0.4, x + r, y + r * 0.4], fill=col + (RND.randint(10, 34),))
    for _ in range(1600):
        x = RND.random() * size
        y = RND.random() * size
        ln = RND.randint(20, 160)
        col = RND.choice([(255, 255, 255), (170, 195, 230), (140, 180, 245)])
        d.line([(x, y), (x + RND.randint(-6, 6), y + ln)], fill=col + (RND.randint(18, 60),), width=RND.choice([1, 1, 2]))
    overlay = overlay.filter(ImageFilter.GaussianBlur(26))
    img = Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB')
    seams = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    ds = ImageDraw.Draw(seams)
    for i in range(7):
        y = int(size * (0.12 + i * 0.13) + RND.randint(-24, 24))
        ds.line([(0, y), (size, y + RND.randint(-30, 30))], fill=(105, 135, 190, 90), width=2)
    for i in range(5):
        x = int(size * (0.14 + i * 0.19) + RND.randint(-24, 24))
        ds.line([(x, 0), (x + RND.randint(-30, 30), size)], fill=(105, 135, 190, 70), width=2)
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
    suit_rm = rough_metal(1024, rough=88, metal=72, rough_var=22, streaks=True)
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
    # Integrated chest armor: smaller, flatter cups tucked onto the suit.
    set_node('Copa_Pecho_L', translation=[0.088, 0.268, 0.252], scale=[0.20, 0.17, 0.095])
    set_node('Copa_Pecho_R', translation=[-0.128, 0.268, 0.252], scale=[0.20, 0.17, 0.095])
    set_node('Notch_Central', translation=[-0.02, 0.255, 0.30], scale=[0.035, 0.075, 0.02])
    set_node('Pechera_Pecho', translation=[-0.02, 1.78, 0.02], scale=[0.50, 0.26, 0.06])
    set_node('Hombrera_L', scale=[0.22, 0.17, 0.22])
    set_node('Hombrera_R', scale=[0.22, 0.17, 0.22])
    set_node('Gema_Pecho', translation=[-0.02, 1.70, 0.225])
    # Delicate necklaces at the neckline instead of a thick ring over the cups.
    set_node('Collar_Dorado_1', translation=[-0.02, 1.93, 0.06], scale=[0.82, 0.82, 0.82])
    set_node('Collar_Dorado_2', translation=[-0.02, 1.90, 0.06], scale=[0.82, 0.82, 0.82])
    set_node('Dije_1', translation=[-0.02, 1.90, 0.20], scale=[0.036, 0.044, 0.018])
    set_node('Dije_2', translation=[-0.02, 1.83, 0.22], scale=[0.044, 0.056, 0.02])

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
