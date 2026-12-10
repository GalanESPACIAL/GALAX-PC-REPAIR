"""
Genera la galeria estandarizada de cada producto del catalogo:
  assets/img/galeria/{CODIGO}_medidas.jpg  (diagrama de dimensiones)
  assets/img/galeria/{CODIGO}_info.jpg     (ficha visual de especificaciones)
La foto principal ya existe (assets/img/productos/{CODIGO}.jpg) y el video
promocional ya esta enlazado (_video_url / producto_media.json).

Fuentes de datos: Supabase (REST anon, productos + categorias),
assets/data/catalog.json (productos solo-catalogo) y
assets/data/producto_media.json (fichas inyectadas DOC-*).
Las medidas de pantalla salen del nombre real del producto; el chasis usa
medidas tipicas por clase de tamano (rotuladas con aprox.).
"""
import json
import os
import re
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GALERIA = os.path.join(ROOT, "assets", "img", "galeria")
WORK = os.path.join(ROOT, "admin-android", ".videos_tmp")
os.makedirs(GALERIA, exist_ok=True)
os.makedirs(WORK, exist_ok=True)

FONT_B = r"C:\Windows\Fonts\arialbd.ttf"
FONT_R = r"C:\Windows\Fonts\arial.ttf"
CANVAS_W, CANVAS_H = 1200, 900
CYAN = (34, 211, 238)
WHITE = (240, 253, 255)
MUTED = (143, 176, 200)
GOLD = (251, 191, 36)
GREEN = (52, 211, 153)


def font(sz, bold=True):
    return ImageFont.truetype(FONT_B if bold else FONT_R, sz)


def gradient():
    img = Image.new("RGB", (CANVAS_W, CANVAS_H))
    d = ImageDraw.Draw(img)
    top = (4, 10, 24)
    bot = (10, 24, 46)
    for y in range(CANVAS_H):
        t = y / CANVAS_H
        d.line([(0, y), (CANVAS_W, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    return img


def rounded_mask(w, h, r):
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w, h], radius=r, fill=255)
    return m


def paste_photo(canvas, path, box):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    try:
        im = Image.open(path).convert("RGB")
    except Exception:
        return (x0, y0, x1, y1)
    im = ImageOps.fit(im, (w, h), Image.LANCZOS)
    mask = rounded_mask(w, h, 18)
    canvas.paste(im, (x0, y0), mask)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle(box, radius=18, outline=(34, 211, 238, 90), width=2)
    return box


def wrap(draw, text, fnt, max_w):
    words = str(text).split()
    lines, cur = [], ""
    for wd in words:
        trial = (cur + " " + wd).strip()
        if draw.textlength(trial, font=fnt) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def arrow_h(d, x0, x1, y, color=CYAN):
    d.line([(x0, y), (x1, y)], fill=color, width=4)
    for xx in (x0, x1):
        d.line([(xx, y - 12), (xx, y + 12)], fill=color, width=4)
    d.polygon([(x0, y), (x0 + 14, y - 7), (x0 + 14, y + 7)], fill=color)
    d.polygon([(x1, y), (x1 - 14, y - 7), (x1 - 14, y + 7)], fill=color)


def arrow_v(d, x, y0, y1, color=CYAN):
    d.line([(x, y0), (x, y1)], fill=color, width=4)
    for yy in (y0, y1):
        d.line([(x - 12, yy), (x + 12, yy)], fill=color, width=4)
    d.polygon([(x, y0), (x - 7, y0 + 14), (x + 7, y0 + 14)], fill=color)
    d.polygon([(x, y1), (x - 7, y1 - 14), (x + 7, y1 - 14)], fill=color)


def rot_text(text, fnt, color):
    tmp = Image.new("RGBA", (420, 60), (0, 0, 0, 0))
    ImageDraw.Draw(tmp).text((0, 8), text, font=fnt, fill=color)
    return tmp.rotate(90, expand=True)


def parse_screen(nombre):
    m = re.search(r'(\d{2}(?:\.\d+)?)\s*\\?\s*(?:"|\u2033|in\b|pulg)', nombre or "")
    if m:
        try:
            v = float(m.group(1))
            if 10 <= v <= 60:
                return v
        except Exception:
            pass
    return None


def dims_for(p):
    """Devuelve (ancho_cm, alto_cm, profundidad_cm, pantalla_str|None)."""
    nombre = (p.get("name") or "") + " " + (p.get("model") or "")
    low = nombre.lower()
    cat = (p.get("categoryName") or p.get("category") or "").lower()
    diag = parse_screen(nombre)
    # Reglas especificas por producto (medidas referenciales documentadas)
    if "so-dimm" in low or "m471a1" in low:
        return 7.0, 3.0, 0.4, None
    if "trident z5" in low:
        return 13.3, 4.4, 0.8, None
    if "rog thor" in low:
        return 19.0, 8.6, 15.0, None
    if "x870e hero" in low:
        return 30.5, 4.5, 24.4, None
    if "g34wqi" in low:
        return 81.0, 37.0, 24.0, '34"'
    if "491cqpx" in low:
        return 119.0, 57.0, 32.0, '49"'
    if "geforce rtx 5080 ti" in low:
        return 35.9, 15.0, 7.6, None
    if "alfombrilla" in low:
        return 38.0, 0.3, 25.0, None
    if "parlante interno" in low:
        return 2.1, 1.5, 8.0, None
    if "teclado para laptop" in low:
        return 33.0, 0.5, 12.4, None
    if "legion go" in low:
        return 29.9, 13.1, 4.1, '8.8"'
    if "rog ally" in low:
        return 28.0, 11.3, 3.9, '7"'
    if cat == "monitores" or ("monitor" in low and cat not in ("laptops", "desktops")):
        d = diag or 24.0
        w = round(d * 2.54 * 0.8716, 1)
        h = round(d * 2.54 * 0.4903, 1)
        return w, h, 20.0, f'{d:g}"'
    if "all-in-one" in low or "aio" in low or "imac" in low:
        d = diag or 24.0
        w = round(d * 2.54 * 0.8716, 1)
        h = round(d * 2.54 * 0.4903, 1)
        return w, h, 20.0, f'{d:g}"'
    if "mac studio" in low:
        return 19.7, 12.7, 19.7, None
    if "mac pro" in low:
        return 52.9, 54.8, 21.8, None
    if "mac mini" in low or "mini pc" in low or "thinkcentre tiny" in low or "pn5" in low or "pn6" in low:
        return 19.7, 3.6, 19.7, None
    if cat in ("laptops", "laptop") or (diag and cat not in ("desktops", "computadoras", "componentes", "perifericos", "redes", "accesorios")):
        d = diag or 15.6
        if d <= 11.6:
            dims = (28.4, 1.8, 19.6)
        elif d <= 13.5:
            dims = (30.6, 1.6, 21.2)
        elif d <= 14.5:
            dims = (32.5, 1.8, 22.4)
        elif d <= 15.6:
            dims = (36.0, 2.0, 25.0)
        elif d <= 16.5:
            dims = (35.5, 1.9, 25.0)
        else:
            dims = (39.8, 2.8, 27.5)
        if any(g in low for g in ("gaming", "legion", "omen", "victus", "alienware", "rog", "tuf", "predator", "katana", "raider", "nitro")):
            dims = (dims[0], round(dims[1] + 0.6, 1), dims[2])
        return dims[0], dims[1], dims[2], f'{d:g}"'
    if cat in ("desktops", "computadoras") or "desktop" in low or "optiplex" in low or "tower" in low:
        if "sff" in low:
            return 9.3, 29.0, 29.0, None
        return 20.0, 45.0, 42.0, None
    if "auricular" in low or "hyperx cloud" in low:
        return 19.0, 17.0, 8.0, None
    if "teclado" in low or "keyboard" in low:
        return 45.0, 3.5, 14.0, None
    if "mouse" in low:
        return 12.5, 4.2, 6.6, None
    if "router" in low or "archer" in low:
        return 22.0, 4.5, 15.0, None
    if "ssd" in low or "nvme" in low:
        return 8.0, 0.23, 2.2, None
    if "memoria ram" in low or "ddr5" in low or "ddr4" in low:
        return 13.3, 0.7, 3.1, None
    d = diag or 15.6
    if d <= 13.5:
        dims = (30.6, 1.6, 21.2)
    elif d <= 14.5:
        dims = (32.5, 1.8, 22.4)
    elif d <= 16.5:
        dims = (36.0, 2.0, 25.0)
    else:
        dims = (39.8, 2.8, 27.5)
    return dims[0], dims[1], dims[2], f'{d:g}"'


LABEL_MAP = {
    "cpu": "Procesador", "processor": "Procesador", "procesador": "Procesador",
    "ram": "Memoria", "memory": "Memoria", "memoria": "Memoria",
    "storage": "Almacenamiento", "drive": "Almacenamiento", "almacenamiento": "Almacenamiento",
    "screen": "Pantalla", "display": "Pantalla", "pantalla": "Pantalla",
    "gpu": "Gráficos", "graphics": "Gráficos", "graficos": "Gráficos",
    "color": "Color",
}


def _clean(v):
    return str(v).replace('\\"', '"').replace("\\", "").strip()


def spec_rows(p):
    rows = []
    seen = set()

    def add(lab, val):
        lab = str(lab).strip()[:26]
        val = _clean(val)[:44]
        if not val or lab.startswith("_"):
            return
        key = lab.lower()
        mapped = LABEL_MAP.get(key.lower(), lab)
        if mapped.lower() in seen:
            return
        seen.add(mapped.lower())
        rows.append((mapped, val))

    specs = p.get("specs") if isinstance(p.get("specs"), dict) else {}
    for k, v in specs.items():
        if v not in (None, ""):
            add(k, v)
    if not rows:
        for s in (p.get("specList") or []):
            lab = str(s.get("label", "")).strip() or "Característica"
            val = str(s.get("value", "")).strip()
            if val:
                add(lab, val)
    nombre = p.get("name") or ""
    extra = [
        ("Pantalla", None), ("Procesador", r"(Core i\d+[-\w]*|Ryzen \d+[-\w]*|Apple M\d[-\w]*|Core Ultra \d+|Celeron \w+)"),
        ("Memoria", r"(\d+\s*GB)"), ("Almacenamiento", r"(\d+\s*(?:GB|TB)\s*SSD[^\s,]*)"),
        ("Gráficos", r"(RTX \d+[-\w]*|GTX \d+[-\w]*|RX \d+[-\w]*)"),
    ]
    for label, pat in extra:
        if label.lower() in seen:
            continue
        if pat is None:
            m = parse_screen(nombre)
            if m:
                add(label, f'{m:g}"')
        else:
            m = re.search(pat, nombre)
            if m:
                add(label, m.group(1))
    return rows[:6]


def advantages(p, rows):
    out = []
    m = dict((k.lower(), v) for k, v in rows)
    if "pantalla" in m:
        out.append(f"Pantalla {m['pantalla']} para trabajar y entretenerte")
    if "procesador" in m:
        out.append(f"Rendimiento con {m['procesador']}")
    if "memoria" in m:
        out.append(f"Multitarea fluida con {m['memoria']} de memoria")
    if "almacenamiento" in m:
        out.append(f"Arranque rápido con {m['almacenamiento']}")
    if "gráficos" in m:
        out.append(f"Gráficos {m['gráficos']} para juegos y diseño")
    if not out:
        out.append("Equipo revisado y con garantía GALAX PC REPAIR")
    return out[:3]


def fmt_price(v):
    try:
        f = float(v)
    except Exception:
        return None
    if f <= 0:
        return None
    return "S/ " + (f"{f:,.0f}" if f == int(f) else f"{f:,.2f}").replace(",", " ")


def make_medidas(p, photo_path):
    img = gradient()
    d = ImageDraw.Draw(img)
    name = (p.get("name") or p.get("codigo") or "").split("—")[0].strip()
    d.text((48, 36), "MEDIDAS DEL PRODUCTO", font=font(26), fill=CYAN)
    y = 76
    for line in wrap(d, name, font(36), 1100)[:2]:
        d.text((48, y), line, font=font(36), fill=WHITE)
        y += 46
    box = (90, 215, 940, 660)
    if photo_path:
        paste_photo(img, photo_path, box)
    d = ImageDraw.Draw(img)
    W, H, Dp, screen = dims_for(p)
    # ancho (arriba)
    arrow_h(d, box[0], box[2], box[1] - 34)
    lab = f"Ancho \u2248 {W:g} cm"
    tw = d.textlength(lab, font=font(28))
    d.text(((box[0] + box[2]) / 2 - tw / 2, box[1] - 78), lab, font=font(28), fill=WHITE)
    # alto (derecha, rotado)
    arrow_v(d, box[2] + 40, box[1], box[3])
    lab_h = f"{'Grosor' if (p.get('categoryName') or p.get('category') or '').lower().startswith('laptop') else 'Alto'} \u2248 {H:g} cm"
    rt = rot_text(lab_h, font(28), WHITE)
    img.paste(rt, (int(box[2] + 55), int((box[1] + box[3]) / 2 - rt.height / 2)), rt)
    d = ImageDraw.Draw(img)
    # profundidad (abajo)
    arrow_h(d, box[0], box[2], box[3] + 40)
    lab_d = f"Profundidad \u2248 {Dp:g} cm"
    tw = d.textlength(lab_d, font=font(28))
    d.text(((box[0] + box[2]) / 2 - tw / 2, box[3] + 54), lab_d, font=font(28), fill=WHITE)
    if screen:
        # diagonal de pantalla (linea punteada sobre la foto)
        x0, y0, x1, y1 = box[0] + 60, box[1] + 40, box[2] - 60, box[3] - 40
        steps = 24
        for i in range(steps):
            if i % 2 == 0:
                xa = x0 + (x1 - x0) * i / steps
                ya = y0 + (y1 - y0) * i / steps
                xb = x0 + (x1 - x0) * (i + 1) / steps
                yb = y0 + (y1 - y0) * (i + 1) / steps
                d.line([(xa, ya), (xb, yb)], fill=GOLD, width=4)
        lab_s = f"Pantalla {screen}"
        tw = d.textlength(lab_s, font=font(30))
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        d.rounded_rectangle([cx - tw / 2 - 16, cy - 26, cx + tw / 2 + 16, cy + 26], radius=12, fill=(4, 10, 22))
        d.text((cx - tw / 2, cy - 19), lab_s, font=font(30), fill=GOLD)
    d.text((48, 838), "GALAX PC REPAIR · Medidas referenciales por clase de equipo", font=font(22, bold=False), fill=MUTED)
    return img


def make_info(p, photo_path):
    img = gradient()
    d = ImageDraw.Draw(img)
    rows = spec_rows(p)
    name = (p.get("name") or "").split("—")[0].strip()
    brand = p.get("brand") or ""
    cat = p.get("categoryName") or p.get("category") or ""
    d.text((48, 36), "INFORMACIÓN DEL PRODUCTO", font=font(26), fill=CYAN)
    box = (48, 110, 500, 560)
    if photo_path:
        paste_photo(img, photo_path, box)
    d = ImageDraw.Draw(img)
    x = 540
    y = 118
    eyebrow = " · ".join([s for s in [brand, cat] if s]).upper()
    if eyebrow:
        d.text((x, y), eyebrow, font=font(24), fill=CYAN)
        y += 40
    for line in wrap(d, name, font(42), 610)[:3]:
        d.text((x, y), line, font=font(42), fill=WHITE)
        y += 50
    y += 14
    d.rectangle([x, y, x + 90, y + 5], fill=CYAN)
    y += 26
    for lab, val in rows:
        d.text((x, y), lab, font=font(23, bold=False), fill=MUTED)
        d.text((x + 230, y - 2), val, font=font(26), fill=WHITE)
        y += 44
    y += 8
    d.text((x, y), "VENTAJAS", font=font(24), fill=CYAN)
    y += 38
    for adv in advantages(p, rows):
        d.text((x, y), "•", font=font(26), fill=GREEN)
        for line in wrap(d, adv, font(25, bold=False), 560):
            d.text((x + 38, y), line, font=font(25, bold=False), fill=WHITE)
            y += 34
        y += 6
    price = fmt_price(p.get("price"))
    stock = p.get("stock")
    y = 770
    d.rectangle([48, y - 14, 1152, y + 92], fill=(7, 18, 36))
    d.rounded_rectangle([48, y - 14, 1152, y + 92], radius=16, outline=(34, 211, 238, 80), width=2)
    if price:
        d.text((84, y + 8), price, font=font(52), fill=GOLD)
        d.text((84, y + 64), "Precio en soles", font=font(21, bold=False), fill=MUTED)
    if stock is not None:
        lab = f"Stock: {stock}"
        tw = d.textlength(lab, font=font(34))
        d.text((1152 - 84 - tw, y + 22), lab, font=font(34), fill=GREEN)
    d.text((48, 868), "GALAX PC REPAIR · Ficha referencial del producto", font=font(21, bold=False), fill=MUTED)
    return img


# ---------------------------------------------------------------- fuentes de datos
def anon_key():
    cfg = open(os.path.join(ROOT, "assets", "js", "config.js"), encoding="utf-8", errors="ignore").read()
    return re.search(r"(eyJ[A-Za-z0-9_\-\.]{80,})", cfg).group(1)


def rest_get(path):
    req = urllib.request.Request(
        "https://jrowxzeazlehlcuewemb.supabase.co" + path,
        headers={"apikey": anon_key(), "User-Agent": "GALAX-Galeria/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def db_products():
    rows = rest_get("/rest/v1/productos?select=codigo,nombre,marca,modelo,descripcion,especificaciones,precio_venta,precio_oferta,stock,imagen,categoria_id&order=codigo.asc&limit=400")
    cats = {c["id"]: c["nombre"] for c in rest_get("/rest/v1/categorias?select=id,nombre&limit=100")}
    out = []
    for r in rows:
        specs = {}
        try:
            specs = json.loads(r.get("especificaciones") or "{}")
            if not isinstance(specs, dict):
                specs = {}
        except Exception:
            specs = {}
        out.append({
            "codigo": r["codigo"], "name": r.get("nombre") or r["codigo"],
            "brand": r.get("marca") or "", "model": r.get("modelo") or "",
            "categoryName": cats.get(r.get("categoria_id"), ""),
            "category": cats.get(r.get("categoria_id"), "").lower(),
            "price": r.get("precio_oferta") or r.get("precio_venta"),
            "stock": r.get("stock"), "description": r.get("descripcion") or "",
            "specs": specs, "specText": r.get("descripcion") or "",
            "specList": [{"label": k, "value": str(v)} for k, v in specs.items() if not str(k).startswith("_")],
            "image": r.get("imagen") or "",
        })
    return out


def catalog_products():
    cat = json.load(open(os.path.join(ROOT, "assets", "data", "catalog.json"), encoding="utf-8"))
    return cat.get("products") or []


def injected_products(db_codes):
    media = json.load(open(os.path.join(ROOT, "assets", "data", "producto_media.json"), encoding="utf-8"))
    out = []
    for sec in media.get("sections", []):
        folders = [f for f in (sec.get("folders") or []) if f.get("images")]
        for fi, f in enumerate(folders):
            codes = [c for c in (f.get("match") or []) if c in db_codes]
            if codes:
                continue
            seq = str(fi + 1).zfill(2)
            code = f"DOC-{(sec.get('slug') or sec.get('name') or 'sec').upper()}-{seq}"
            out.append({
                "codigo": code,
                "name": f.get("label") or f.get("name") or code,
                "brand": "", "model": "", "categoryName": sec.get("name", ""),
                "category": sec.get("slug", ""), "price": None, "stock": None,
                "description": "", "specs": {}, "specText": "",
                "specList": [{"label": "Categoría", "value": sec.get("name", "")}],
                "image": (f.get("images") or [""])[0],
            })
    return out


def main_photo(p, code):
    cand_paths = []
    img = p.get("image") or ""
    if img:
        cand_paths.append(img)
    for im in (p.get("images") or []):
        cand_paths.append(im)
    cand_paths.append(f"assets/img/productos/{code}.jpg")
    for c in cand_paths:
        cc = str(c).split("?")[0]
        if cc.startswith("http"):
            tmp = os.path.join(WORK, f"{code}_main.jpg")
            try:
                req = urllib.request.Request(cc, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    open(tmp, "wb").write(r.read())
                return tmp
            except Exception:
                continue
        if cc.lower().endswith((".svg", ".gif")):
            continue
        full = os.path.join(ROOT, cc.replace("/", os.sep))
        if os.path.isfile(full):
            return full
    return None


def main():
    db = db_products()
    db_codes = {p["codigo"] for p in db}
    catalog = catalog_products()
    cat_by = {(p.get("code") or p.get("codigo")): p for p in catalog}
    extra = []
    for code, p in cat_by.items():
        if code not in db_codes:
            extra.append({
                "codigo": code, "name": p.get("name") or code, "brand": p.get("brand") or "",
                "model": p.get("model") or "", "categoryName": p.get("categoryName") or "",
                "category": p.get("category") or "", "price": p.get("price"),
                "stock": p.get("stock"), "description": p.get("description") or "",
                "specs": p.get("specs") or {}, "specText": p.get("specText") or "",
                "specList": p.get("specList") or [], "image": p.get("image") or "",
            })
    inyectados = injected_products(db_codes)
    targets = db + extra + inyectados
    print(f"DB: {len(db)} | solo-catalogo: {len(extra)} | inyectados DOC: {len(inyectados)} | total: {len(targets)}", flush=True)

    ok = fall = skip = 0
    for p in targets:
        code = p["codigo"]
        mpath = os.path.join(GALERIA, code + "_medidas.jpg")
        ipath = os.path.join(GALERIA, code + "_info.jpg")
        if os.path.isfile(mpath) and os.path.isfile(ipath):
            skip += 1
            continue
        photo = main_photo(p, code)
        try:
            m = make_medidas(p, photo)
            m.save(os.path.join(GALERIA, code + "_medidas.jpg"), "JPEG", quality=84, optimize=True)
            inf = make_info(p, photo)
            inf.save(os.path.join(GALERIA, code + "_info.jpg"), "JPEG", quality=84, optimize=True)
            ok += 1
        except Exception as e:
            fall += 1
            print(f"FALLO {code}: {str(e)[:160]}", flush=True)
    print(f"GALERIA nuevas OK={ok} FALLO={fall} omitidas(con foto previa)={skip} -> {GALERIA}", flush=True)


if __name__ == "__main__":
    main()
