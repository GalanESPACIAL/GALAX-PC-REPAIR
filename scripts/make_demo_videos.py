"""
Videos demostrativos cortos (slideshow profesional) para productos sin video:
GPU-001, PER-004 y COM-004. Secuencia: portada -> foto principal ->
medidas -> informacion (galeria estandarizada), con zoom suave.
Salida: assets/video/{CODIGO}.mp4 (H.264, faststart) y actualiza el
campo `video` en assets/data/catalog.json y galax_data.js.
"""
import json
import os

import imageio.v2 as imageio
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS = 1280, 720, 24
BG = (13, 11, 31)
CYAN = (34, 211, 238)
WHITE = (240, 253, 255)
MUTED = (143, 176, 200)
GOLD = (251, 191, 36)
FONT_B = r"C:\Windows\Fonts\arialbd.ttf"
FONT_R = r"C:\Windows\Fonts\arial.ttf"
CODES = ["GPU-001", "PER-004", "COM-004"]


def font(sz, bold=True):
    return ImageFont.truetype(FONT_B if bold else FONT_R, sz)


def fit_canvas(im, tw=1600, th=900):
    canvas = Image.new("RGB", (tw, th), BG)
    fitted = ImageOps.contain(im.convert("RGB"), (tw - 80, th - 64), Image.LANCZOS)
    canvas.paste(fitted, ((tw - fitted.width) // 2, (th - fitted.height) // 2))
    return canvas


def zoom_frames(base, nframes, zoom=0.07):
    bw, bh = base.size
    frames = []
    for i in range(nframes):
        t = i / max(1, nframes - 1)
        s = 1.0 + zoom * t
        cw, ch = int(bw / s), int(bh / s)
        x0, y0 = (bw - cw) // 2, (bh - ch) // 2
        crop = base.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.LANCZOS)
        frames.append(crop)
    return frames


def title_card(p):
    img = Image.new("RGB", (1600, 900), BG)
    d = ImageDraw.Draw(img)
    for y in range(900):
        t = y / 900
        top, bot = (4, 10, 24), (10, 24, 46)
        d.line([(0, y), (1600, y)], fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    d.text((90, 250), "GALAX PC REPAIR", font=font(34), fill=CYAN)
    name = (p.get("name") or p.get("code") or "").split("—")[0].strip()
    words, lines, cur = name.split(), [], ""
    for wd in words:
        trial = (cur + " " + wd).strip()
        if d.textlength(trial, font=font(64)) <= 1420 or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    y = 320
    for line in lines[:3]:
        d.text((90, y), line, font=font(64), fill=WHITE)
        y += 84
    d.rectangle([90, y + 6, 240, y + 14], fill=CYAN)
    price = p.get("price")
    if isinstance(price, (int, float)) and price > 0:
        d.text((90, y + 44), f"S/ {price:,.0f}".replace(",", " "), font=font(54), fill=GOLD)
        d.text((400, y + 62), "Precio en soles", font=font(30, bold=False), fill=MUTED)
    d.text((90, 800), "Video demostrativo · Foto, medidas e informacion del producto", font=font(28, bold=False), fill=MUTED)
    return img


def load_product_images(p, code):
    paths = []
    main = (p.get("image") or "").split("?")[0]
    candidates = [main] + list(p.get("images") or [])
    for c in candidates:
        c = str(c).split("?")[0]
        if c.startswith("http"):
            continue
        full = os.path.join(ROOT, c.replace("/", os.sep))
        if os.path.isfile(full) and full not in paths:
            paths.append(full)
    gal = os.path.join(ROOT, "assets", "img", "galeria")
    for suf in ("_medidas.jpg", "_info.jpg"):
        f = os.path.join(gal, code + suf)
        if os.path.isfile(f):
            paths.append(f)
    return paths[:1] + [x for x in paths[1:] if x not in paths[:1]][:3]


def make_video(p, code, out_path):
    slides = [title_card(p)]
    for path in load_product_images(p, code):
        with Image.open(path) as im:
            slides.append(fit_canvas(im.copy()))
    durations = [1.4] + [2.6] * (len(slides) - 1)
    writer = imageio.get_writer(
        out_path, fps=FPS, codec="libx264", bitrate="2000k",
        output_params=["-pix_fmt", "yuv420p", "-movflags", "+faststart"],
    )
    total = 0
    for slide, dur in zip(slides, durations):
        n = int(dur * FPS)
        for fr in zoom_frames(slide, n):
            writer.append_data(np.asarray(fr))
            total += 1
    writer.close()
    return total / FPS, os.path.getsize(out_path)


def main():
    os.makedirs(os.path.join(ROOT, "assets", "video"), exist_ok=True)
    cat_path = os.path.join(ROOT, "assets", "data", "catalog.json")
    catalog = json.load(open(cat_path, encoding="utf-8"))
    by_code = {p["code"]: p for p in catalog["products"]}
    for code in CODES:
        p = by_code[code]
        assert not (p.get("video") or "").strip(), f"{code} ya tiene video"
        out = os.path.join(ROOT, "assets", "video", code + ".mp4")
        dur, size = make_video(p, code, out)
        p["video"] = f"assets/video/{code}.mp4"
        print(f"{code}: {dur:.1f}s, {size/1024:.0f} KB -> assets/video/{code}.mp4", flush=True)
    with open(cat_path, "w", encoding="utf-8") as f:
        f.write(json.dumps(catalog, ensure_ascii=False) + "\n")

    gd_path = os.path.join(ROOT, "assets", "data", "galax_data.js")
    raw = open(gd_path, encoding="utf-8").read()
    prefix = "window.GALAX_LOCAL_DATA = "
    assert raw.startswith(prefix)
    body = raw[len(prefix):].rstrip()
    assert body.endswith(";")
    data = json.loads(body[:-1])
    gd_by = {p["code"]: p for p in data["catalog"]["products"]}
    for code in CODES:
        if code in gd_by:
            gd_by[code]["video"] = f"assets/video/{code}.mp4"
    with open(gd_path, "w", encoding="utf-8") as f:
        f.write(prefix + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("OK catalog.json + galax_data.js actualizados")


if __name__ == "__main__":
    main()
