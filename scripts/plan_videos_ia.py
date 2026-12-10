"""
Plan de videos IA por producto (219): para cada producto del catalogo genera
una entrada lista para tools.generate_video con:
  - foto original como imagen inicial (fidelidad obligatoria)
  - prompt de demostracion con manos (segun categoria / producto)
  - narracion en espanol desde las especificaciones reales del catalogo
  - salida independiente assets/video/ai/{CODIGO}.mp4
Orden de tandas de 10: primero los 11 productos mas nuevos, luego destacados,
despues el resto del catalogo.

Uso:  python scripts/plan_videos_ia.py
Salida: scripts/videos_ia_manifest.json
"""
import json
import os
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "assets" / "data" / "catalog.json"
OUT = ROOT / "scripts" / "videos_ia_manifest.json"

NEWEST = ["PER-002", "COM-004", "PER-004", "GPU-001", "PER-003", "RAM-002", "RAM-001",
          "COM-003", "MON-006", "MON-005", "LAP-004", "FUEN-001"]

USAGE = {
    "laptops": "open the lid with both hands, type briefly on the keyboard, use the touchpad and show the side ports",
    "computadoras": "press the power button, connect a monitor cable and a USB device with both hands",
    "desktops": "press the power button, connect a monitor cable and a USB device with both hands",
    "monitores": "adjust the stand tilt with one hand, press the power button and connect the video cable at the back",
    "componentes": "carefully hold the component with both hands, point out its connectors and mount it into the matching slot of a motherboard or PC case",
    "perifericos": "use the device naturally with the fingers and show its connector and cable",
    "redes": "connect the network cable with both hands and point at the status lights",
    "accesorios": "hold and rotate the accessory with both hands showing its main parts",
}
OVERRIDE = {
    "PER-002": "grip the black gaming mouse naturally with the right hand, move it smoothly across a large desk mousepad, click the main buttons, tilt the scroll wheel and press a side thumb button, the blue RGB G logo and scroll wheel lighting pulsing softly",
    "COM-004": "pick up the small black SPEAKER buzzer, show it to the camera and plug its connector into the SPEAKER header pins of a desktop motherboard; a short beep sounds",
    "GPU-001": "carefully hold the large triple-fan graphics card with both hands and install it into the PCIe x16 slot of a motherboard, then connect the 16-pin power cable",
    "PER-004": "place a gaming mouse on the pad and move it smoothly across the surface with gliding fingertip movements",
    "PER-003": "hold the laptop replacement keyboard with both hands and align it over the laptop palm rest area",
    "FUEN-001": "hold the modular power supply with both hands, connect a modular cable to its connector panel and show the fan grill",
    "RAM-001": "hold the two RGB DDR5 memory sticks with both hands and install them into the motherboard DIMM slots until they click",
    "RAM-002": "hold the small SO-DIMM memory module between the fingers and insert it into a laptop expansion slot at an angle",
    "COM-003": "hold the motherboard with both hands over a PC case and point out the CPU socket, RAM slots and M.2 slots",
    "MON-005": "adjust the ultrawide monitor stand tilt with one hand and press the power button under the frame",
    "MON-006": "adjust the monitor tilt with one hand and connect the display cable at the back",
    "LAP-004": "open the gaming laptop lid with both hands, type briefly showing the backlit keyboard and use the touchpad",
}


def resolve(image):
    if not image:
        return None
    p = unquote(str(image).split("?")[0])
    if p.startswith(("http://", "https://")):
        return None
    if p.startswith("assets/"):
        return ROOT / p
    if p.startswith("docs/"):
        return ROOT / p
    if p.startswith("../assets/"):
        return ROOT / p[3:]
    if p.startswith("./"):
        return ROOT / "docs" / p[2:]
    return ROOT / "assets" / p


def short_name(p):
    return (p.get("name") or p.get("code") or "").split("—")[0].strip()


def narration(p):
    name = short_name(p)
    vals = []
    for s in (p.get("specList") or [])[:3]:
        v = str(s.get("value") or "").strip()
        if v and v not in vals:
            vals.append(v)
    specs = (" con " + ", ".join(vals)) if vals else ""
    return f"{name}{specs}. Producto verificado por GALAX PC REPAIR en Lima, Peru."


def prompt_for(p):
    name = p.get("name") or p.get("code")
    brand = p.get("brand") or ""
    usage = OVERRIDE.get(p["code"]) or USAGE.get(p.get("category") or "", USAGE["componentes"])
    return (
        f"Photorealistic product demonstration video starting exactly from the reference photo of the {name} "
        f"by {brand}. Keep the product identical to the reference photo: same design, shape, colors, proportions, "
        f"labels and details; do not substitute another model and do not invent features. Only a person's hands "
        f"are visible, never a face: the hands {usage}. Smooth professional camera movement, clean bright tech "
        f"workspace, shallow depth of field. A clear friendly female voiceover in Spanish narrates: "
        f"\"{narration(p)}\" Soft subtle handling sounds and a gentle tech ambience. Spanish subtitles at the "
        f"bottom synchronized with the narration. At the end, hold a clean steady view of the product."
    )


def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    products = catalog["products"]
    by_code = {p["code"]: p for p in products}

    ordered = []
    for code in NEWEST:
        if code in by_code:
            ordered.append(by_code[code])
    ordered += [p for p in products if p.get("featured") and p not in ordered]
    ordered += [p for p in products if p not in ordered]
    assert len(ordered) == len(products) == 219, (len(ordered), len(products))

    entries = []
    missing_photo = []
    for i, p in enumerate(ordered):
        photo = resolve(p.get("image") or (p.get("images") or [None])[0])
        if photo is None or not Path(photo).exists():
            missing_photo.append(p["code"])
            continue
        entries.append({
            "orden": i + 1,
            "tanda": i // 10 + 1,
            "codigo": p["code"],
            "nombre": p.get("name"),
            "marca": p.get("brand"),
            "categoria": p.get("category"),
            "foto_referencia": str(photo),
            "salida": f"assets/video/ai/{p['code']}.mp4",
            "salida_abs": str(ROOT / "assets" / "video" / "ai" / f"{p['code']}.mp4"),
            "video_actual": p.get("video") or "",
            "prompt": prompt_for(p),
            "duration": 10,
            "aspect": "auto",
            "resolution": "720p",
            "sound": True,
        })
    OUT.write_text(json.dumps(entries, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"manifest: {len(entries)} entradas -> {OUT}")
    print(f"sin foto local: {missing_photo}")
    print(f"tandas de 10: {(len(entries) + 9) // 10}")
    print("tanda 1:", [e["codigo"] for e in entries[:10]])
    print("ejemplo GPU-001:")
    gpu = next(e for e in entries if e["codigo"] == "GPU-001")
    print(" ", gpu["prompt"][:300])


if __name__ == "__main__":
    main()
