"""
Genera un video promocional HD (12 s, 1280x720, MP4 con audio) por producto:
zoom/paneo suave sobre su(s) imagen(es) real(es), nombre y especificaciones
en pantalla, musica electronica suave generada localmente.
Sube los MP4 al bucket publico 'productos' (videos/{CODIGO}.mp4) con la
cuenta administradora local, enlaza _video_url en Supabase (especificaciones)
y actualiza assets/data/catalog.json. Reanudable (.videos_estado.json).

Uso:
  python scripts/generar_videos_productos.py [--solo COD1,COD2]
"""
import concurrent.futures
import io
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
import urllib.error
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "assets", "img", "productos")
CATALOG = os.path.join(ROOT, "assets", "data", "catalog.json")
REPORT = os.path.join(ROOT, "scripts", "reporte_videos.txt")
STATE = os.path.join(ROOT, "scripts", ".videos_estado.json")
ACCESO = os.path.join(ROOT, "admin-android", "ACCESO_ADMIN_LOCAL.txt")
WORK = os.path.join(ROOT, "admin-android", ".videos_tmp")
def _find_ffmpeg():
    cand = shutil.which("ffmpeg")
    if cand:
        return cand
    bases = [
        os.path.join(os.environ.get("TEMP", ""), "opencode", "tools"),
        r"C:\Users\EL SUPREMO\AppData\Local\Temp\opencode\tools",
    ]
    for b in bases:
        p = os.path.join(b, "ffmpeg-essentials", "bin", "ffmpeg.exe")
        if os.path.isfile(p):
            return p
    return "ffmpeg"


FFMPEG = _find_ffmpeg()
FONT = "arialbd.ttf"
FONT_R = "arial.ttf"
SUPABASE_URL = "https://jrowxzeazlehlcuewemb.supabase.co"

UA = {"User-Agent": "Mozilla/5.0 GALAX-Videos/1.0"}


def anon_key():
    cfg = open(os.path.join(ROOT, "assets", "js", "config.js"), encoding="utf-8", errors="ignore").read()
    return re.search(r"(eyJ[A-Za-z0-9_\-\.]{80,})", cfg).group(1)


ANON = anon_key()


# ---------------------------------------------------------------- musica
def make_music(path):
    sr = 44100
    dur = 12
    chords = [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63],
              [196.0, 246.94, 293.66], [164.81, 196.0, 261.63]]
    arp = [440.0, 523.25, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25]
    frames = bytearray()
    for i in range(sr * dur):
        t = i / sr
        seg = int(t // 3) % 4
        local = t - int(t // 3) * 3
        env_pad = min(1.0, local / 0.6) * min(1.0, (3 - local) / 0.6)
        pad = sum(math.sin(2 * math.pi * f * t) for f in chords[seg]) / 3 * 0.16 * env_pad
        step = int(t * 2)
        frac = (t * 2) % 1.0
        pluck = math.sin(2 * math.pi * arp[step % len(arp)] * t) * math.exp(-frac * 5) * 0.10 if frac < 0.5 else 0.0
        fade = min(1.0, t / 0.8) * min(1.0, (dur - t) / 0.8)
        v = max(-1.0, min(1.0, (pad + pluck) * fade))
        s = int(v * 32767 * 0.85)
        frames += s.to_bytes(2, "little", signed=True) * 2
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(bytes(frames))


# ---------------------------------------------------------------- helpers
def esc_text(s):
    s = str(s).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'").replace("%", "\\%")
    return s


def short_name(p):
    name = (p.get("name") or "").split("—")[0].strip()
    return name[:52]


def spec_lines(p):
    lines = []
    specs = p.get("specList") or []
    for s in specs[:2]:
        v = str(s.get("value", "")).strip()
        if v and not v.startswith("{"):
            lines.append(v)
    if not lines and p.get("specText"):
        lines.append(str(p["specText"]).split("·")[0].strip()[:60])
    brand = p.get("brand") or p.get("categoryName") or ""
    return (brand + (" · " if brand else "") + (lines[0] if lines else ""))[:64]


def price_text(p):
    price = p.get("price")
    try:
        v = float(price)
    except Exception:
        return "S/ 0"
    return "S/ " + (f"{v:,.0f}" if v == int(v) else f"{v:,.2f}").replace(",", " ")


class AdminClient:
    def __init__(self):
        cred = open(ACCESO, encoding="utf-8").read()
        self.email = re.search(r"Email: (.+)", cred).group(1).strip()
        self.pwd = re.search(r"Contrasena: (.+)", cred).group(1).strip()
        self._token = None
        self._refresh = None

    def _req(self, method, url, data=None, ctype="application/json", extra=None):
        h = {"apikey": ANON, "Content-Type": ctype, **UA}
        if extra:
            h.update(extra)
        r = urllib.request.Request(url, data=data, headers=h, method=method)
        try:
            with urllib.request.urlopen(r, timeout=120) as resp:
                return resp.status, resp.read()
        except urllib.error.HTTPError as e:
            return e.code, e.read()

    def token(self, force=False):
        if self._token and not force:
            return self._token
        if self._refresh and force:
            body = json.dumps({"refresh_token": self._refresh}).encode()
            st, raw = self._req("POST", f"{SUPABASE_URL}/auth/v1/token?grant_type=refresh_token", body)
        else:
            body = json.dumps({"email": self.email, "password": self.pwd}).encode()
            st, raw = self._req("POST", f"{SUPABASE_URL}/auth/v1/token?grant_type=password", body)
        if st not in (200, 201):
            raise RuntimeError(f"login admin HTTP {st}: {raw[:240]!r}")
        j = json.loads(raw)
        self._token = j["access_token"]
        self._refresh = j.get("refresh_token", self._refresh)
        return self._token

    def upload(self, code, filepath):
        data = open(filepath, "rb").read()
        for attempt in range(2):
            st, raw = self._req(
                "POST", f"{SUPABASE_URL}/storage/v1/object/productos/videos/{code}.mp4",
                data=data, ctype="video/mp4",
                extra={"Authorization": f"Bearer {self.token(force=(attempt == 1))}",
                       "Content-Type": "video/mp4", "x-upsert": "true"})
            if st in (200, 201):
                return f"{SUPABASE_URL}/storage/v1/object/public/productos/videos/{code}.mp4"
            time.sleep(3)
        raise RuntimeError(f"upload {code} HTTP {st}: {raw[:160]!r}")

    def patch_video(self, code, public_url):
        # especificaciones actuales -> _video_url -> PATCH
        st, raw = self._req(
            "GET", f"{SUPABASE_URL}/rest/v1/productos?select=especificaciones&codigo=eq.{code}",
            extra={"Authorization": f"Bearer {self.token()}"})
        specs = {}
        if st == 200:
            rows = json.loads(raw or b"[]")
            if rows:
                raw_specs = rows[0].get("especificaciones")
                try:
                    specs = json.loads(raw_specs) if isinstance(raw_specs, str) and raw_specs.strip() else {}
                    if not isinstance(specs, dict):
                        specs = {}
                except Exception:
                    specs = {}
        specs["_video_url"] = public_url
        body = json.dumps({"especificaciones": json.dumps(specs, ensure_ascii=False)}).encode()
        st, raw = self._req(
            "PATCH", f"{SUPABASE_URL}/rest/v1/productos?codigo=eq.{code}", data=body,
            extra={"Authorization": f"Bearer {self.token()}", "Prefer": "return=minimal"})
        if st not in (200, 204):
            raise RuntimeError(f"patch {code} HTTP {st}: {raw[:160]!r}")


def build_video(p, images, music_path, out_path):
    nseg = max(1, min(3, len(images)))
    segdur = 12.0 / nseg
    frames = int(segdur * 30)
    inputs = []
    filters = []
    for i in range(nseg):
        inputs += ["-loop", "1", "-t", str(segdur), "-i", images[i]]
        if i == 0:
            crop = f"crop=w='1280+320*(1-n/{frames})':h='720+180*(1-n/{frames})':x='(in_w-out_w)/2':y='(in_h-out_h)/2'"
        elif i == 1:
            crop = f"crop=w='1280+320*n/{frames}':h='720+180*n/{frames}':x='(in_w-out_w)/2':y='(in_h-out_h)/2'"
        else:
            crop = f"crop=w=1280:h=720:x='320*n/{frames}':y=90"
        filters.append(
            f"[{i}:v]scale=1600:900:force_original_aspect_ratio=increase,crop=1600:900,"
            f"{crop},scale=1280:720,setsar=1,fps=30,"
            f"fade=t=in:st=0:d=0.4,fade=t=out:st={segdur - 0.4}:d=0.4[v{i}]"
        )
    concat_in = "".join(f"[v{i}]" for i in range(nseg))
    filters.append(f"{concat_in}concat=n={nseg}:v=1:a=0[v0]")
    name = esc_text(short_name(p))
    line2 = esc_text(spec_lines(p))
    price = esc_text(price_text(p))
    filters.append(
        f"[v0]drawtext=fontfile='{FONT}':text='{name}':fontsize=34:fontcolor=white:"
        f"box=1:boxcolor=black@0.45:boxborderw=14:x=36:y=h-150:enable='between(t,0.3,11.7)',"
        f"drawtext=fontfile='{FONT_R}':text='{line2}':fontsize=22:fontcolor=lightcyan:"
        f"box=1:boxcolor=black@0.40:boxborderw=10:x=36:y=h-96:enable='between(t,0.8,11.7)',"
        f"drawtext=fontfile='{FONT}':text='{price}':fontsize=27:fontcolor=gold:"
        f"box=1:boxcolor=black@0.40:boxborderw=10:x=36:y=h-56:enable='between(t,1.2,11.7)',"
        f"fade=t=in:st=0:d=0.6,fade=t=out:st=11.4:d=0.6[vout]"
    )
    audio_idx = nseg
    cmd = [FFMPEG, "-y"]
    for img in images[:nseg]:
        cmd += ["-loop", "1", "-t", str(segdur), "-i", img]
    cmd += ["-i", music_path]
    cmd += ["-filter_complex", ";".join(filters),
            "-map", "[vout]", "-map", f"{audio_idx}:a",
            "-t", "12", "-r", "30",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "112k", "-movflags", "+faststart",
            out_path]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=300, cwd=WORK)
    if r.returncode != 0:
        raise RuntimeError("ffmpeg: " + r.stderr[-1600:])


def resolve_images(p):
    code = p.get("code") or p.get("codigo")
    cands = []
    for key in ("images",):
        for v in (p.get(key) or []):
            cands.append(v)
    if p.get("image"):
        cands.append(p["image"])
    cands.append(f"assets/img/productos/{code}.jpg")
    out = []
    seen = set()
    ordered = []
    primary = os.path.join(ROOT, "assets", "img", "productos", f"{code}.jpg")
    if os.path.isfile(primary):
        ordered.append(primary)
    ordered += cands
    for c in ordered:
        cc = str(c).split("?")[0]
        if cc.startswith("http"):
            continue
        if cc.lower().endswith((".svg", ".gif")):
            continue
        full = c if os.path.isabs(str(c)) else os.path.join(ROOT, cc.replace("/", os.sep))
        if os.path.isfile(full) and full not in seen:
            out.append(full)
            seen.add(full)
        if len(out) >= 3:
            break
    return out


def main():
    solo = None
    if "--solo" in sys.argv:
        solo = set(sys.argv[sys.argv.index("--solo") + 1].split(","))
    cat = json.load(open(CATALOG, encoding="utf-8"))
    prods = cat.get("products") or []
    targets = []
    for p in prods:
        code = p.get("code") or p.get("codigo")
        if code and (solo is None or code in solo):
            targets.append(p)
    print(f"Productos: {len(targets)} | ffmpeg: {FFMPEG}", flush=True)
    if not os.path.isfile(FFMPEG):
        print("ERROR: ffmpeg no encontrado en", FFMPEG)
        return
    os.makedirs(WORK, exist_ok=True)
    for fn in ("arialbd.ttf", "arial.ttf"):
        src_font = os.path.join(r"C:\Windows\Fonts", fn)
        dst_font = os.path.join(WORK, fn)
        if os.path.isfile(src_font) and not os.path.isfile(dst_font):
            shutil.copyfile(src_font, dst_font)
    music = os.path.join(WORK, "_musica_tech.wav")
    if not os.path.isfile(music):
        make_music(music)
        print("musica generada:", music, flush=True)

    estado = {}
    if os.path.isfile(STATE):
        try:
            estado = json.load(open(STATE, encoding="utf-8"))
        except Exception:
            estado = {}

    admin = AdminClient()
    admin.token()
    print("login admin OK", flush=True)

    lock_state = threading.Lock() if False else None
    results = {}

    def work(p):
        code = p.get("code") or p.get("codigo")
        images = resolve_images(p)
        if not images:
            return code, "FALLO", "sin imagen local"
        tmp = os.path.join(WORK, code + ".mp4")
        try:
            build_video(p, images, music, tmp)
            if not os.path.isfile(tmp) or os.path.getsize(tmp) < 50000:
                return code, "FALLO", "mp4 invalido"
            url = admin.upload(code, tmp)
            admin.patch_video(code, url)
            return code, "OK", url
        except Exception as e:
            return code, "FALLO", str(e)[:200]
        finally:
            try:
                if os.path.isfile(tmp):
                    os.remove(tmp)
            except Exception:
                pass

    pending = []
    for p in targets:
        code = p.get("code") or p.get("codigo")
        if estado.get(code, {}).get("estado") == "ok":
            results[code] = ("YA", estado[code].get("url", ""))
        else:
            pending.append(p)
    print(f"pendientes: {len(pending)} | ya listos: {len(targets) - len(pending)}", flush=True)

    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futs = {ex.submit(work, p): (p.get("code") or p.get("codigo")) for p in pending}
        for fut in concurrent.futures.as_completed(futs):
            code = futs[fut]
            try:
                c, status, detail = fut.result()
            except Exception as e:
                c, status, detail = code, "FALLO", str(e)[:200]
            results[c] = (status, detail)
            estado[c] = {"estado": "ok" if status == "OK" else "fallo", "url": detail if status == "OK" else ""}
            json.dump(estado, open(STATE, "w", encoding="utf-8"), ensure_ascii=False)
            print(f"[{c}] {status} {str(detail)[:90]}", flush=True)

    # catalog.json: campo video
    by_code = {p.get("code") or p.get("codigo"): p for p in prods}
    for code, (status, url) in results.items():
        if status in ("OK", "YA") and url and code in by_code:
            by_code[code]["video"] = url
    json.dump(cat, open(CATALOG, "w", encoding="utf-8"), ensure_ascii=False)

    ok = sum(1 for s, _ in results.values() if s == "OK")
    ya = sum(1 for s, _ in results.values() if s == "YA")
    fall = sum(1 for s, _ in results.values() if s == "FALLO")
    lines = [
        "GALAX PC REPAIR - Reporte de videos de producto (12 s, 1280x720, MP4 con musica)",
        f"Total: {len(targets)} | OK: {ok} | Ya tenian: {ya} | Fallaron: {fall}",
        "=" * 100, "",
    ]
    for p in targets:
        code = p.get("code") or p.get("codigo")
        st, detail = results.get(code, ("FALLO", "sin resultado"))
        lines.append(f"{st} {code} | {(p.get('name') or '')[:60]} | {str(detail)[:140]}")
    open(REPORT, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print(f"RESUMEN ok={ok} ya={ya} fallas={fall} -> {REPORT}", flush=True)


import threading  # noqa: E402  (solo para el lock de estado si hiciera falta)

if __name__ == "__main__":
    main()
