"""
Descarga fotos reales de producto (DuckDuckGo Images) para los productos
que actualmente usan renders de Blender en assets/img/productos/{CODIGO}.jpg.

- Lee assets/data/catalog.json (y, si un JPG render no esta en el catalogo,
  busca su nombre en Supabase via REST con la clave anon publica).
- Por cada producto busca "{modelo} official product photo", filtra por
  dominio (oficial > retail > otros; bloquea bancos con marca de agua),
  exige >=700 px de ancho y sobrescribe el .jpg optimizado a 900 px.
- Si no hay foto valida con el modelo exacto, reintenta con la serie general.
- Si aun asi no hay, conserva el render actual y lo registra en el reporte.
- Escribe scripts/reporte_fotos.txt con el resultado por producto.
- Reanudable: guarda estado en scripts/.fotos_estado.json (reenviable).

Uso:
  python scripts/descargar_fotos_reales.py [--solo CODIGO1,CODIGO2]
"""
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "assets", "img", "productos")
CATALOG = os.path.join(ROOT, "assets", "data", "catalog.json")
REPORT = os.path.join(ROOT, "scripts", "reporte_fotos.txt")
STATE = os.path.join(ROOT, "scripts", ".fotos_estado.json")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 GALAX-Admin-Fotos/1.0"}

BLOCK = ("dreamstime", "alamy", "shutterstock", "istockphoto", "gettyimages",
         "vecteezy", "pngtree", "depositphotos", "123rf", "adobestock", "freepik")
OFFICIAL = ("hp.com", "dell.com", "lenovo.com", "asus.com", "acer.com", "msi.com",
            "apple.com", "samsung.com", "lg.com", "huawei.com", "razer.com", "microsoft.com")
RETAIL = ("bestbuy.com", "bhphotovideo.com", "newegg.com", "amazon", "microcenter.com",
          "currys", "pcworld", "costco.com", "walmart", "mediaexpert", "mediamarkt",
          "kilimall", "exceptionalcdn", "wikimedia.org", "wikipedia.org")


def _int(v):
    try:
        return int(v)
    except Exception:
        return 0


def tier(url):
    low = url.lower()
    if any(b in low for b in BLOCK):
        return 99
    if any(d in low for d in OFFICIAL):
        return 0
    if any(d in low for d in RETAIL):
        return 1
    return 2


def load_targets():
    cat = json.load(open(CATALOG, encoding="utf-8"))
    prods = cat.get("products", [])
    by_code = {}
    for p in prods:
        code = p.get("code") or p.get("codigo")
        if code:
            by_code[code] = p
    targets = []
    for p in prods:
        code = p.get("code") or p.get("codigo")
        img = (p.get("image") or "")
        if code and img == f"assets/img/productos/{code}.jpg":
            targets.append({"codigo": code, "nombre": p.get("name") or p.get("nombre") or code,
                            "marca": p.get("brand") or p.get("marca") or "",
                            "modelo": p.get("model") or p.get("modelo") or ""})
    # JPGs render en carpeta que no estan en catalog.json (buscar nombre en Supabase)
    known = {t["codigo"] for t in targets}
    folder_codes = []
    if os.path.isdir(IMG_DIR):
        import datetime
        hoy = datetime.date.today()
        for fn in os.listdir(IMG_DIR):
            if fn.lower().endswith(".jpg"):
                stem = fn[:-4]
                if re.match(r"^(PC|LAP|MON)-\d+$", stem) and stem not in known:
                    # solo renders generados hoy por render_productos.py (no fotos preexistentes)
                    try:
                        if datetime.date.fromtimestamp(os.path.getmtime(os.path.join(IMG_DIR, fn))) == hoy:
                            folder_codes.append(stem)
                    except Exception:
                        pass
    for code in sorted(folder_codes):
        nombre, imagen_db = fetch_name_from_supabase(code)
        # Solo si en Supabase ya apunta a nuestro render (no fotos preexistentes)
        if nombre and imagen_db == f"assets/img/productos/{code}.jpg":
            targets.append({"codigo": code, "nombre": nombre, "marca": "", "modelo": ""})
            print(f"[extra] {code} no estaba en catalog.json; nombre desde Supabase: {nombre[:60]}")
    return targets


def fetch_name_from_supabase(code):
    try:
        cfg = open(os.path.join(ROOT, "assets", "js", "config.js"), encoding="utf-8", errors="ignore").read()
        m = re.search(r"(eyJ[A-Za-z0-9_\-\.]{80,})", cfg)
        murl = re.search(r"https://[a-z0-9-]+\.supabase\.co", cfg)
        if not m or not murl:
            return None, None
        url = murl.group(0) + f"/rest/v1/productos?select=nombre,imagen&codigo=eq.{code}"
        req = urllib.request.Request(url, headers={"apikey": m.group(1), **UA})
        with urllib.request.urlopen(req, timeout=30) as r:
            rows = json.load(r)
            if rows:
                return rows[0].get("nombre"), rows[0].get("imagen")
    except Exception:
        return None, None
    return None, None


def designation(nombre):
    return nombre.split("—")[0].split(" - ")[0].strip()


def download_candidate(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read(9_000_000)
    if len(data) < 12000:
        raise ValueError("archivo muy pequeno")
    im = Image.open(io.BytesIO(data))
    im.verify()
    im = Image.open(io.BytesIO(data))
    return im, data


GENERIC_TOKENS = {"laptop", "notebook", "official", "product", "photo", "inch", "desktop",
                  "computer", "monitor", "windows", "ssd", "ram", "core", "intel", "amd",
                  "ryzen", "black", "silver", "white", "grey", "gray", "blue", "the", "with"}
KNOWN_BRANDS = ("hp", "dell", "lenovo", "asus", "acer", "msi", "apple", "lg", "samsung",
                "huawei", "razer", "microsoft", "gigabyte", "huawei")


def relevance_tokens(desig):
    low = desig.lower()
    toks = [t for t in re.findall(r"[a-z0-9]+", low) if len(t) >= 3 and t not in GENERIC_TOKENS]
    brand = next((b for b in KNOWN_BRANDS if re.search(r"\b" + b + r"\b", low)), None)
    others = [t for t in toks if t != brand]
    return brand, others


def bing_images(query):
    """Busqueda de imagenes en Bing (fuente alterna). Devuelve [{'image','title','width','height'}]."""
    import html as _html
    url = "https://www.bing.com/images/search?q=" + urllib.parse.quote(query) + "&form=HDRSC2"
    req = urllib.request.Request(url, headers={**UA, "Accept-Language": "en-US,en;q=0.9"})
    with urllib.request.urlopen(req, timeout=40) as r:
        page = r.read().decode("utf-8", errors="ignore")
    out = []
    for m in re.finditer(r'm="(\{.*?\})"', page):
        try:
            obj = json.loads(_html.unescape(m.group(1)))
        except Exception:
            continue
        img = obj.get("murl") or ""
        if img:
            out.append({"image": img, "title": obj.get("t", ""), "source": obj.get("purl", ""),
                        "width": obj.get("w", 0), "height": obj.get("h", 0)})
        if len(out) >= 14:
            break
    return out


def search_and_fetch(ddgs, queries, min_width, brand=None, others=None):
    seen = set()

    def process(results, limit=8):
        cands = []
        for r in results:
            u = r.get("image") or ""
            if not u or u in seen:
                continue
            seen.add(u)
            cands.append(r)
        cands.sort(key=lambda r: (tier(r.get("image", "") + " " + r.get("source", "")),
                                  -_int(r.get("width"))))
        for r in cands[:limit]:
            u = r.get("image") or ""
            tt = tier(u + " " + (r.get("source") or ""))
            if tt >= 99:
                continue
            if brand or others:
                hay = ((r.get("title") or "") + " " + u).lower()
                if brand and brand not in hay:
                    continue
                if others and not any(tok in hay for tok in others):
                    continue
            w = _int(r.get("width"))
            if w and w < min_width:
                continue
            try:
                im, _data = download_candidate(u)
            except Exception:
                continue
            if im.width < min_width:
                continue
            return im, u, r.get("title", ""), im.width, im.height
        return None

    # 1) DuckDuckGo (con un reintento tras pausa si la busqueda falla)
    for query in queries:
        results = []
        for intento in range(2):
            try:
                results = list(ddgs.images(query, max_results=14))
                break
            except Exception as e:
                print(f"   busqueda DDG fallo ({query[:36]}...): {e}")
                time.sleep(6)
        found = process(results)
        if found:
            return found
        time.sleep(2.0)

    # 2) Bing Images (fuente alterna)
    for query in queries:
        try:
            results = bing_images(query)
        except Exception as e:
            print(f"   busqueda Bing fallo ({query[:36]}...): {e}")
            time.sleep(3)
            continue
        found = process(results, limit=10)
        if found:
            return found
        time.sleep(2.0)
    return None


def main():
    solo = None
    if "--solo" in sys.argv:
        solo = set(sys.argv[sys.argv.index("--solo") + 1].split(","))
    targets = load_targets()
    if solo:
        targets = [t for t in targets if t["codigo"] in solo]
    print(f"Productos con render a reemplazar: {len(targets)}", flush=True)

    estado = {}
    if os.path.isfile(STATE):
        try:
            estado = json.load(open(STATE, encoding="utf-8"))
        except Exception:
            estado = {}

    from ddgs import DDGS

    report_lines = []
    ok = fallaron = ya = 0
    with DDGS() as ddgs:
        for idx, t in enumerate(targets, 1):
            code = t["codigo"]
            dest = os.path.join(IMG_DIR, code + ".jpg")
            if estado.get(code, {}).get("estado") == "ok" and os.path.isfile(dest):
                ya += 1
                report_lines.append(f"YA {code} | {t['nombre'][:70]} | foto real previa ({estado[code].get('fuente','')})")
                continue
            desig = designation(t["nombre"])
            brand = t.get("marca") or ""
            queries = [
                f"{desig} official product photo",
                f"{desig} product photo white background",
            ]
            serie = " ".join(desig.split()[:3])
            if serie and serie.lower() not in desig.lower():
                queries.append(f"{serie} laptop product photo" if "laptop" in t["nombre"].lower() else f"{serie} product photo")
            brand_tok, other_toks = relevance_tokens(desig)
            found = search_and_fetch(ddgs, queries, min_width=700, brand=brand_tok, others=other_toks)
            if not found:
                found = search_and_fetch(ddgs, queries, min_width=600, brand=brand_tok, others=other_toks)
            if not found:
                fallaron += 1
                report_lines.append(f"FALLO {code} | {t['nombre'][:70]} | sin foto >=600px (se conserva render)")
                print(f"[{idx}/{len(targets)}] FALLO {code}", flush=True)
                estado[code] = {"estado": "fallo", "nombre": t["nombre"]}
                continue
            im, url, title, w, h = found
            im = im.convert("RGB")
            if im.width > 900:
                im.thumbnail((900, 900), Image.LANCZOS)
            tmp = dest + ".tmp.jpg"
            im.save(tmp, "JPEG", quality=84, optimize=True)
            os.replace(tmp, dest)
            ok += 1
            estado[code] = {"estado": "ok", "fuente": url[:160], "tam_original": f"{w}x{h}"}
            report_lines.append(f"OK {code} | {t['nombre'][:70]} | {w}x{h} | {url[:120]}")
            print(f"[{idx}/{len(targets)}] OK {code} {w}x{h} {url[:80]}", flush=True)
            json.dump(estado, open(STATE, "w", encoding="utf-8"), ensure_ascii=False)
            time.sleep(0.8)

    header = [
        "GALAX PC REPAIR - Reporte de fotos reales de productos",
        f"Total procesados: {len(targets)} | OK: {ok} | Ya actualizados: {ya} | Fallaron (conservan render): {fallaron}",
        "=" * 100,
        "",
    ]
    with open(REPORT, "w", encoding="utf-8") as f:
        f.write("\n".join(header + report_lines) + "\n")
    print(f"\nRESUMEN ok={ok} ya={ya} fallas={fallaron} -> {REPORT}", flush=True)


if __name__ == "__main__":
    main()
