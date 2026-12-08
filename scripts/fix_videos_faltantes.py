"""
Segunda pasada de videos: productos sin imagen raster local.
- ACC/COM/DES/PER/RED: descarga foto real (DDG/Bing) -> {CODIGO}.jpg y catalog.json.
- PC-006/PC-174/PC-197/LAP-001/LAP-002/LAP-003: datos desde Supabase (REST).
Genera el video 12s 720p, lo sube a storage y enlaza _video_url en Supabase.
"""
import json
import os
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import generar_videos_productos as gv
import descargar_fotos_reales as df

ROOT = gv.ROOT
WORK = gv.WORK
os.makedirs(WORK, exist_ok=True)

admin = gv.AdminClient()
admin.token()
print("login admin OK", flush=True)

cat = json.load(open(gv.CATALOG, encoding="utf-8"))
by_code = {p.get("code") or p.get("codigo"): p for p in cat.get("products", [])}

results = {}


def rest_get(path):
    req = urllib.request.Request(
        gv.SUPABASE_URL + path,
        headers={"apikey": gv.ANON, "Authorization": f"Bearer {admin.token()}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def db_product(code):
    rows = rest_get(f"/rest/v1/productos?select=codigo,nombre,marca,modelo,descripcion,especificaciones,precio_venta,stock,categoria_id,imagen&codigo=eq.{code}")
    if not rows:
        return None
    r = rows[0]
    cats = rest_get(f"/rest/v1/categorias?select=id,nombre&id=eq.{r['categoria_id']}")
    cat_name = cats[0]["nombre"] if cats else ""
    specs = {}
    try:
        specs = json.loads(r.get("especificaciones") or "{}")
        if not isinstance(specs, dict):
            specs = {}
    except Exception:
        specs = {}
    spec_list = [{"label": k, "value": str(v)} for k, v in specs.items() if not k.startswith("_")]
    return {
        "code": code, "name": r.get("nombre") or code, "brand": r.get("marca") or "",
        "model": r.get("modelo") or "", "categoryName": cat_name,
        "category": cat_name.lower(), "price": r.get("precio_venta"),
        "description": r.get("descripcion") or "", "specText": r.get("descripcion") or "",
        "specs": specs, "specList": spec_list, "image": r.get("imagen") or "",
        "images": [r.get("imagen")] if r.get("imagen") else [],
        "stock": r.get("stock"),
    }


def local_or_download(url_or_path, code):
    if not url_or_path:
        return None
    if url_or_path.startswith("http"):
        tmp = os.path.join(WORK, f"{code}_src.jpg")
        req = urllib.request.Request(url_or_path, headers=gv.UA)
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = resp.read()
        open(tmp, "wb").write(data)
        return tmp
    full = os.path.join(ROOT, url_or_path.split("?")[0].replace("/", os.sep))
    return full if os.path.isfile(full) else None


def make_video(p, code, image_paths, in_db=True):
    if not image_paths:
        return "FALLO", "sin imagen fuente"
    tmp_mp4 = os.path.join(WORK, code + ".mp4")
    try:
        gv.build_video(p, image_paths, os.path.join(WORK, "_musica_tech.wav"), tmp_mp4)
        url = admin.upload(code, tmp_mp4)
        if in_db:
            admin.patch_video(code, url)
        return "OK", url
    except Exception as e:
        return "FALLO", str(e)[:220]
    finally:
        try:
            if os.path.isfile(tmp_mp4):
                os.remove(tmp_mp4)
        except Exception:
            pass


# --- 1) Catalogo sin foto raster: descargar foto real primero ---
from ddgs import DDGS

catalog_only = ["ACC-001", "COM-001", "COM-002", "DES-001", "PER-001", "PER-002", "RED-001"]
with DDGS() as ddgs:
    for code in catalog_only:
        p = by_code.get(code)
        if not p:
            results[code] = ("FALLO", "no en catalogo")
            continue
        nombre = p.get("name") or code
        desig = df.designation(nombre)
        brand_tok, other_toks = df.relevance_tokens(desig)
        found = df.search_and_fetch(ddgs, [f"{desig} official product photo", f"{desig} product photo white background"],
                                    min_width=700, brand=brand_tok, others=other_toks) or \
                df.search_and_fetch(ddgs, [f"{desig} product photo"], min_width=600, brand=brand_tok, others=other_toks)
        if not found:
            results[code] = ("FALLO", "sin foto real descargable")
            print(f"[{code}] FALLO foto", flush=True)
            continue
        im, url, title, w, h = found
        im = im.convert("RGB")
        if im.width > 900:
            im.thumbnail((900, 900))
        dest = os.path.join(ROOT, "assets", "img", "productos", code + ".jpg")
        im.save(dest, "JPEG", quality=84, optimize=True)
        p["image"] = f"assets/img/productos/{code}.jpg"
        p["images"] = [f"assets/img/productos/{code}.jpg"]
        p["imageKind"] = "foto"
        print(f"[{code}] foto real {w}x{h} {url[:70]}", flush=True)
        st, detail = make_video(p, code, [dest], in_db=False)
        results[code] = (st, detail)
        if st == "OK":
            p["video"] = detail
        print(f"[{code}] video {st}", flush=True)

# --- 2) Productos de BD sin video (PC-006/174/197 + LAP-001/002/003) ---
for code in ["PC-006", "PC-174", "PC-197", "LAP-001", "LAP-002", "LAP-003"]:
    p = db_product(code)
    if not p:
        results[code] = ("FALLO", "no en DB")
        continue
    src = local_or_download(p.get("image"), code)
    images = [src] if src else []
    if not images:
        # respaldo: jpg render/foto en productos
        cand = os.path.join(ROOT, "assets", "img", "productos", code + ".jpg")
        if os.path.isfile(cand):
            images = [cand]
    st, detail = make_video(p, code, images, in_db=True)
    results[code] = (st, detail)
    print(f"[{code}] video {st} {str(detail)[:80]}", flush=True)
    if st == "OK" and code in by_code:
        by_code[code]["video"] = detail

json.dump(cat, open(gv.CATALOG, "w", encoding="utf-8"), ensure_ascii=False)
print("catalog.json actualizado")

lines = ["", "SEGUNDA PASADA (fix_videos_faltantes.py):", "=" * 100]
for code in sorted(results):
    st, detail = results[code]
    lines.append(f"{st} {code} | {str(detail)[:150]}")
with open(gv.REPORT, "a", encoding="utf-8") as f:
    f.write("\n".join(lines) + "\n")
ok = sum(1 for s, _ in results.values() if s == "OK")
print(f"RESUMEN fix ok={ok} fallas={len(results)-ok}", flush=True)
