"""
Genera los assets festivos ORIGINALES del proyecto (sin material de terceros):
- Gorritos/accesorios PNG transparentes para Airi (assets/festive/hats/)
- Fondos JPG por festividad (assets/festive/backgrounds/)
- Lazos de sonido MP3 sintetizados (assets/festive/sounds/)
Uso: python scripts/generar_festivos.py
"""
import math, random, struct, subprocess, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
HATS = ROOT / 'assets' / 'festive' / 'hats'
BGS = ROOT / 'assets' / 'festive' / 'backgrounds'
SNDS = ROOT / 'assets' / 'festive' / 'sounds'
for d in (HATS, BGS, SNDS):
    d.mkdir(parents=True, exist_ok=True)
SS = 3  # supersample


def canvas(w, h):
    return Image.new('RGBA', (w*SS, h*SS), (0, 0, 0, 0)), ImageDraw.Draw(Image.new('RGBA', (w*SS, h*SS)))


def new_canvas(w=512, h=512):
    im = Image.new('RGBA', (w*SS, h*SS), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def save_hat(im, name):
    out = im.resize((im.width//SS, im.height//SS), Image.LANCZOS)
    out.save(HATS / name)
    print('hat', name, out.size)


def heart_pts(cx, cy, s):
    pts = []
    for i in range(41):
        t = 2*math.pi*i/40
        x = 16*math.sin(t)**3
        y = 13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)
        pts.append((cx + x*s/16, cy - y*s/16))
    return pts


def draw_santa():
    im, d = new_canvas()
    S = SS
    RED = (214, 40, 40, 255); WHITE = (245, 245, 245, 255); DARKRED = (168, 24, 32, 255)
    # cono flexible doblado a la derecha
    pts = [(145*S, 395*S), (185*S, 295*S), (235*S, 268*S), (315*S, 282*S), (385*S, 335*S),
           (400*S, 385*S), (355*S, 395*S)]
    d.polygon(pts, fill=RED)
    d.polygon([(300*S, 300*S), (385*S, 335*S), (400*S, 385*S), (355*S, 395*S), (325*S, 330*S)], fill=DARKRED)
    # brim blanco
    d.rounded_rectangle([80*S, 385*S, 440*S, 462*S], radius=36*S, fill=WHITE)
    d.rounded_rectangle([80*S, 385*S, 440*S, 416*S], radius=16*S, fill=(225, 230, 238, 255))
    # pompon
    d.ellipse([405*S, 315*S, 480*S, 390*S], fill=WHITE)
    d.ellipse([415*S, 325*S, 470*S, 380*S], fill=(230, 235, 242, 255))
    save_hat(im, 'santa.png')


def draw_bruja():
    im, d = new_canvas()
    S = SS
    BLUE = (36, 86, 224, 255); DARK = (24, 52, 168, 255); GOLD = (245, 197, 66, 255)
    # ala ancha
    d.ellipse([70*S, 380*S, 450*S, 455*S], fill=DARK)
    d.ellipse([95*S, 372*S, 425*S, 442*S], fill=BLUE)
    # cono doblado
    pts = [(185*S, 390*S), (245*S, 130*S), (330*S, 70*S), (395*S, 95*S), (360*S, 150*S), (315*S, 230*S), (335*S, 390*S)]
    d.polygon(pts, fill=BLUE)
    d.polygon([(315*S, 230*S), (360*S, 150*S), (395*S, 95*S), (330*S, 70*S), (290*S, 180*S), (275*S, 390*S)], fill=DARK)
    # banda dorada
    d.polygon([(200*S, 335*S), (328*S, 335*S), (330*S, 368*S), (198*S, 368*S)], fill=GOLD)
    # estrellitas
    for (x, y, r) in [(270, 200, 13), (315, 280, 10), (250, 300, 8)]:
        d.polygon([(x*S, (y-r)*S), ((x+r*0.35)*S, (y-r*0.35)*S), ((x+r)*S, y*S), ((x+r*0.35)*S, (y+r*0.35)*S),
                   (x*S, (y+r)*S), ((x-r*0.35)*S, (y+r*0.35)*S), ((x-r)*S, y*S), ((x-r*0.35)*S, (y-r*0.35)*S)], fill=GOLD)
    save_hat(im, 'bruja.png')


def ear(cx, top_y, tilt):
    # oreja de conejo: elipse rotada via poligono parametric
    pts = []
    for i in range(41):
        t = 2*math.pi*i/40
        x = math.cos(t)*34; y = math.sin(t)*150
        xr = x*math.cos(tilt)-y*math.sin(tilt); yr = x*math.sin(tilt)+y*math.cos(tilt)
        pts.append((cx+xr, top_y+yr+150))
    return pts


def draw_conejo():
    im, d = new_canvas()
    S = SS
    WHITE = (248, 248, 250, 255); PINK = (249, 168, 200, 255); EDGE = (205, 212, 225, 255)
    for cx, tilt in ((185, -0.16), (330, 0.16)):
        outer = [(x*S, y*S) for x, y in ear(cx, 30, tilt)]
        d.polygon(outer, fill=WHITE)
        d.polygon(outer, outline=EDGE, width=4*S)
        inner_pts = []
        for i in range(41):
            t = 2*math.pi*i/40
            x = math.cos(t)*17; y = math.sin(t)*105
            xr = x*math.cos(tilt)-y*math.sin(tilt); yr = x*math.sin(tilt)+y*math.cos(tilt)
            inner_pts.append(((cx+xr)*S, (30+yr+150)*S))
        d.polygon(inner_pts, fill=PINK)
    save_hat(im, 'conejo.png')


def top_y_inner(y_off):
    return 30+y_off+150


def draw_fiesta():
    im, d = new_canvas()
    S = SS
    cols = [(214,40,40,255), (245,197,66,255), (52,211,153,255), (34,211,238,255)]
    cx, top, bot, halfw = 256, 70, 400, 140
    for i in range(6):
        f0 = i/6; f1 = (i+1)/6
        poly = [(cx-halfw*f0, top+(bot-top)*f0), (cx+halfw*f0, top+(bot-top)*f0),
                (cx+halfw*f1, top+(bot-top)*f1), (cx-halfw*f1, top+(bot-top)*f1)]
        d.polygon([(x*S, y*S) for x, y in poly], fill=cols[i % 4])
    d.ellipse([(cx-42)*S, (top-58)*S, (cx+42)*S, (top+26)*S], fill=(245, 197, 66, 255))
    d.rounded_rectangle([(cx-halfw-14)*S, 392*S, (cx+halfw+14)*S, 442*S], radius=25*S, fill=(245, 245, 245, 255))
    save_hat(im, 'fiesta.png')


def draw_corazones():
    im, d = new_canvas()
    S = SS
    d.arc([90*S, 300*S, 425*S, 470*S], start=15, end=165, fill=(245, 197, 66, 255), width=10*S)
    for (x, y, s, c) in [(170, 250, 95, (232, 72, 110, 255)), (258, 205, 125, (214, 40, 80, 255)), (345, 255, 85, (244, 114, 140, 255))]:
        d.polygon([(px*S, py*S) for px, py in heart_pts(x*S, y*S, s*S)], fill=c)
        hx, hy = x*S, y*S
        d.ellipse([hx-0.28*s*S, hy-0.42*s*S, hx-0.05*s*S, hy-0.18*s*S], fill=(255, 200, 215, 160))
    save_hat(im, 'corazones.png')


def draw_peru():
    im, d = new_canvas()
    S = SS
    cx, cy = 256, 230
    # cintas
    d.polygon([(cx-26*S, (cy+60)*S), (cx-88*S, (cy+215)*S), (cx-30*S, (cy+225)*S), (cx+4*S, (cy+120)*S)], fill=(214, 40, 40, 255))
    d.polygon([(cx+26*S, (cy+60)*S), (cx+88*S, (cy+215)*S), (cx+30*S, (cy+225)*S), (cx-4*S, (cy+120)*S)], fill=(245, 245, 245, 255))
    d.polygon([(cx-6*S, (cy+60)*S), (cx+44*S, (cy+200)*S), (cx+10*S, (cy+228)*S), (cx-24*S, (cy+110)*S)], fill=(214, 40, 40, 255))
    # roseta
    for r, c in [(150, (214,40,40,255)), (118, (245,245,245,255)), (86, (214,40,40,255)), (52, (245,245,245,255)), (24, (245,197,66,255))]:
        d.ellipse([(cx-r)*S, (cy-r)*S, (cx+r)*S, (cy+r)*S], fill=c)
    for i in range(12):
        a = 2*math.pi*i/12
        x = cx+math.cos(a)*132; y = cy+math.sin(a)*132
        d.line([(cx*S + math.cos(a)*118*S, cy*S + math.sin(a)*118*S), (x*S, y*S)], fill=(180, 30, 30, 255), width=5*S)
    save_hat(im, 'peru.png')


def draw_flores():
    im, d = new_canvas()
    S = SS
    d.arc([90*S, 190*S, 425*S, 460*S], start=200, end=340, fill=(74, 160, 90, 255), width=14*S)
    cols = [(244,114,182,255), (250,204,92,255), (248,248,250,255), (192,132,252,255), (251,146,60,255)]
    for i in range(7):
        a = math.radians(195 + i*25)
        cx = 256 + math.cos(a)*150; cy = 330 + math.sin(a)*95
        for k in range(5):
            pa = a + k*2*math.pi/5
            px = cx+math.cos(pa)*34; py = cy+math.sin(pa)*34
            d.ellipse([(px-26)*S, (py-26)*S, (px+26)*S, (py+26)*S], fill=cols[i % len(cols)])
        d.ellipse([(cx-13)*S, (cy-13)*S, (cx+13)*S, (cy+13)*S], fill=(253, 224, 71, 255))
    save_hat(im, 'flores.png')


# ---------------- Fondos ----------------
def gradient(w, h, top, mid, bot):
    im = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(im)
    top = np.array(top, float); mid = np.array(mid, float); bot = np.array(bot, float)
    for y in range(h):
        t = y/(h-1)
        c = top*(1-t*2)+mid*(t*2) if t < 0.5 else mid*(1-(t-0.5)*2)+bot*((t-0.5)*2)
        d.line([(0, y), (w, y)], fill=tuple(int(x) for x in c))
    return im, d


def save_bg(im, name):
    im.save(BGS / name, quality=88)
    print('bg', name, im.size)


def draw_backgrounds():
    W, H = 1600, 900
    rnd = random.Random(7)
    # Navidad
    im, d = gradient(W, H, (8, 18, 52), (16, 42, 96), (26, 60, 128))
    for _ in range(260):
        x, y, r = rnd.randrange(W), rnd.randrange(H), rnd.randrange(2, 7)
        d.ellipse([x-r, y-r, x+r, y+r], fill=(255, 255, 255))
    for _ in range(26):
        x, y, r = rnd.randrange(W), rnd.randrange(H-160), rnd.randrange(10, 30)
        d.ellipse([x-r, y-r, x+r, y+r], outline=(245, 197, 66), width=2)
    for tx in (140, 240, 1320, 1440):
        for i in range(3):
            wdt = 130 - i*32; y0 = 640 - i*85
            d.polygon([(tx, y0), (tx-wdt//2, y0+120), (tx+wdt//2, y0+120)], fill=(18, 64, 48))
        d.rectangle([tx-10, 835, tx+10, 880], fill=(90, 58, 30))
    save_bg(im, 'navidad.jpg')
    # Halloween
    im, d = gradient(W, H, (10, 6, 24), (32, 12, 52), (52, 20, 66))
    d.ellipse([1180, 80, 1420, 320], fill=(249, 168, 60))
    d.ellipse([1080, 60, 1500, 340], fill=(40, 16, 64))
    for _ in range(160):
        x, y, r = rnd.randrange(W), rnd.randrange(H), rnd.randrange(1, 4)
        d.ellipse([x-r, y-r, x+r, y+r], fill=(220, 200, 255))
    for (x, y, s) in [(220, 620, 90), (420, 700, 70), (1250, 660, 100)]:
        d.ellipse([x-s, y-s*0.8, x+s, y+s*0.8], fill=(249, 115, 22))
        d.polygon([(x-s*0.45, y-s*0.1), (x-s*0.15, y-s*0.45), (x+s*0.1, y-s*0.1)], fill=(20, 10, 10))
        d.polygon([(x+s*0.15, y-s*0.1), (x+s*0.45, y-s*0.45), (x+s*0.6, y-s*0.02)], fill=(20, 10, 10))
    save_bg(im, 'halloween.jpg')
    # Año Nuevo: fuegos artificiales
    im, d = gradient(W, H, (6, 10, 36), (12, 22, 66), (22, 30, 84))
    cols = [(34, 211, 238), (245, 197, 66), (244, 114, 182), (248, 248, 250), (52, 211, 153)]
    for _ in range(7):
        cx, cy = rnd.randrange(150, W-150), rnd.randrange(120, 480)
        col = cols[rnd.randrange(len(cols))]
        for k in range(26):
            a = 2*math.pi*k/26 + rnd.random()*0.2
            L = rnd.randrange(60, 150)
            d.line([(cx, cy), (cx+math.cos(a)*L, cy+math.sin(a)*L)], fill=col, width=3)
            d.ellipse([cx+math.cos(a)*L-4, cy+math.sin(a)*L-4, cx+math.cos(a)*L+4, cy+math.sin(a)*L+4], fill=col)
    save_bg(im, 'anonuevo.jpg')
    # San Valentín
    im, d = gradient(W, H, (66, 14, 42), (150, 30, 80), (214, 66, 120))
    for _ in range(46):
        x, y, s = rnd.randrange(W), rnd.randrange(H), rnd.randrange(14, 52)
        pts = [(px, py) for (px, py) in heart_pts(x, y, s)]
        d.polygon(pts, outline=(255, 180, 205))
    save_bg(im, 'sanvalentin.jpg')
    # Pascua
    im, d = gradient(W, H, (214, 240, 252), (232, 248, 226), (252, 230, 240))
    egg_cols = [(249, 168, 200), (147, 197, 253), (253, 224, 171), (167, 243, 208), (221, 214, 254)]
    for i, (x, y) in enumerate([(220, 700), (420, 760), (640, 720), (900, 765), (1120, 715), (1340, 755)]):
        c = egg_cols[i % len(egg_cols)]
        d.ellipse([x-62, y-82, x+62, y+82], fill=c, outline=(255, 255, 255), width=4)
        d.arc([x-62, y-20, x+62, y+40], start=0, end=180, fill=(255, 255, 255), width=6)
    for _ in range(120):
        x, y, r = rnd.randrange(W), rnd.randrange(H-260), rnd.randrange(5, 13)
        d.ellipse([x-r, y-r, x+r, y+r], fill=rnd.choice([(255,255,255), (253,224,171), (249,168,200)]))
    save_bg(im, 'pascua.jpg')
    # Fiestas Patrias
    im, d = gradient(W, H, (252, 240, 240), (255, 255, 255), (252, 232, 232))
    d.rectangle([0, 0, W, 210], fill=(214, 40, 40))
    d.rectangle([0, H-210, W, H], fill=(214, 40, 40))
    for y in range(H):
        pass
    # franjas suaves: difuminar bordes con lineas intermedias
    for i in range(28):
        y = 210 + i*3
        d.line([(0, y), (W, y)], fill=(242 - i*3, 120 - i*2, 120 - i*2))
        y2 = H-210 - i*3
        d.line([(0, y2), (W, y2)], fill=(242 - i*3, 120 - i*2, 120 - i*2))
    save_bg(im, 'fiestaspatrias.jpg')
    # Primavera
    im, d = gradient(W, H, (210, 246, 226), (236, 252, 238), (254, 240, 220))
    for _ in range(130):
        x, y, r = rnd.randrange(W), rnd.randrange(H), rnd.randrange(6, 16)
        d.ellipse([x-r, y-r*0.6, x+r, y+r*0.6], fill=rnd.choice([(249,168,200), (253,224,171), (255,255,255), (167,243,208)]))
    save_bg(im, 'primavera.jpg')
    # Cumpleaños
    im, d = gradient(W, H, (20, 16, 52), (42, 26, 92), (66, 34, 110))
    cols = [(214,40,40), (245,197,66), (52,211,153), (34,211,238), (244,114,182), (248,248,250)]
    for _ in range(240):
        x, y = rnd.randrange(W), rnd.randrange(H)
        L = rnd.randrange(18, 44); a = rnd.random()*math.pi
        x2, y2 = x+math.cos(a)*L, y+math.sin(a)*L
        d.line([(x, y), (x2, y2)], fill=rnd.choice(cols), width=7)
    save_bg(im, 'cumpleanos.jpg')


# ---------------- Sonidos (sintesis original) ----------------
SR = 22050
def tone(freq, dur, vol=0.5, decay=3.0, harm=0.3):
    t = np.arange(int(SR*dur)) / SR
    env = np.exp(-decay*t/dur) * (1-np.exp(-60*t))
    sig = np.sin(2*np.pi*freq*t) + harm*np.sin(2*np.pi*freq*2*t) + 0.12*np.sin(2*np.pi*freq*3*t)
    return sig*env*vol

def melody(notes, note_dur=0.5, vol=0.5, decay=3.0, gap=0.06):
    out = []
    for f in notes:
        if f is None:
            out.append(np.zeros(int(SR*(note_dur+gap))))
        else:
            out.append(tone(f, note_dur, vol, decay))
            out.append(np.zeros(int(SR*gap)))
    return np.concatenate(out) if out else np.zeros(SR)

def loop24(sig, vol=0.85):
    sig = sig[:SR*24]
    if len(sig) < SR*24:
        sig = np.pad(sig, (0, SR*24-len(sig)))
    # fundido cruzado en los extremos para loop suave
    fade = int(SR*0.4)
    head = sig[:fade].copy(); tail = sig[-fade:].copy()
    ramp = np.linspace(0, 1, fade)
    sig[:fade] = tail*(1-ramp) + head*ramp
    mx = np.max(np.abs(sig)) or 1.0
    return (sig/mx*vol*32767).astype(np.int16)

def save_mp3(sig16, name, sr=None):
    sr = sr or SR
    channels = 2 if getattr(sig16, 'ndim', 1) == 2 else 1
    wav_path = SNDS / (name.replace('.mp3', '.wav'))
    with wave.open(str(wav_path), 'wb') as w:
        w.setnchannels(channels); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(sig16.tobytes())
    import imageio_ffmpeg
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    bitrate = '160k' if channels == 2 else '96k'
    subprocess.run([ff, '-y', '-i', str(wav_path), '-codec:a', 'libmp3lame', '-b:a', bitrate, str(SNDS / name)],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    wav_path.unlink(missing_ok=True)
    print('sonido', name, (SNDS / name).stat().st_size, 'bytes')

N = {'C4':261.63,'D4':293.66,'E4':329.63,'F4':349.23,'G4':392.0,'A4':440.0,'B4':493.88,
     'C5':523.25,'D5':587.33,'E5':659.25,'G5':783.99,'A5':880.0,'C6':1046.5,
     'A3':220.0,'B3':246.94,'E3':164.81,'F3':174.61,'G3':196.0,'A2':110.0,'E2':82.41,'C3':130.81,'D3':146.83,'F2':87.31}

def _mf(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def _x_add(mix, freq, start, dur, vol, tau, partials, attack=0.004, rel=0.06, chan=None, detune=1.0, sr=44100):
    i0 = int(start * sr)
    n = int(dur * sr)
    if i0 >= len(mix) or n <= 0:
        return
    n = min(n, len(mix) - i0)
    t = np.arange(n) / sr
    f = freq * detune
    sig = np.zeros(n)
    for mult, amp, dtau in partials:
        sig += amp * np.sin(2 * np.pi * f * mult * t) * np.exp(-t / max(tau * dtau, 1e-4))
    if attack > 0:
        sig *= np.minimum(1.0, t / attack)
    rel_n = min(int(rel * sr), n // 2)
    if rel_n > 0:
        sig[-rel_n:] *= np.linspace(1.0, 0.0, rel_n)
    if mix.ndim == 2:
        if chan in (0, 1):
            mix[i0:i0 + n, chan] += sig * vol
        else:
            mix[i0:i0 + n, 0] += sig * vol
            mix[i0:i0 + n, 1] += sig * vol
    else:
        mix[i0:i0 + n] += sig * vol


_BELL = ((1.0, 1.0, 1.0), (2.0, 0.32, 0.55), (2.74, 0.16, 0.30), (5.43, 0.045, 0.16))
_PAD = ((1.0, 1.0, 1.0), (2.0, 0.18, 0.7))
_BASS = ((1.0, 1.0, 1.0), (2.0, 0.35, 0.8), (3.0, 0.12, 0.6))


def christmas_arrangement():
    """Navidad en bucle de 24s a 120 BPM (12 compases 4/4): melodía de
    campanas reconocible sobre su armonía, bajo, pads cálidos, cascabeles
    y dinámica por secciones. Estéreo 44.1 kHz, fundido mínimo en extremos."""
    sr = 44100
    eighth = 0.25
    mix = np.zeros((sr * 24, 2))
    rng = np.random.default_rng(7)

    def sleigh(start, vol):
        n = int(0.07 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        noise = np.diff(np.concatenate(([0.0], rng.standard_normal(n))))
        noise *= np.exp(-np.arange(n) / (sr * 0.02)) * np.linspace(1.0, 0.0, n)
        mix[i0:i0 + n, 0] += noise * vol
        mix[i0:i0 + n, 1] += np.roll(noise, 3) * vol

    def kick(start, vol):
        n = int(0.14 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 55 + 65 * np.exp(-t * 30)
        phase = 2 * np.pi * np.cumsum(freq) / sr
        sig = np.sin(phase) * np.exp(-t / 0.05) * vol
        mix[i0:i0 + n, 0] += sig
        mix[i0:i0 + n, 1] += sig

    # (raíz del bajo, voicing del pad) por compás
    chords = [('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)),
              ('F', 41, (53, 57, 60)), ('C', 48, (60, 64, 67)), ('G', 43, (55, 59, 62)), ('G', 43, (55, 59, 62)),
              ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67))]
    # Melodía (MIDI, duración en corcheas): frase de 8 compases + repetición de la primera mitad
    phrase = [(76, 2), (76, 2), (76, 4), (76, 2), (76, 2), (76, 4),
              (76, 2), (79, 2), (72, 2), (74, 2), (76, 8),
              (77, 2), (77, 2), (77, 2), (77, 2), (77, 2), (76, 2), (76, 2), (76, 2),
              (76, 2), (74, 2), (74, 2), (76, 2), (74, 6), (67, 2)]
    events = phrase + phrase[:11]

    for bar, (_name, root, voicing) in enumerate(chords):
        bstart = bar * 2.0
        for midi in voicing:
            _x_add(mix, _mf(midi), bstart, 2.0, 0.045, 1.2, _PAD, attack=0.35, rel=0.30, chan=0, detune=1.0015, sr=sr)
            _x_add(mix, _mf(midi), bstart, 2.0, 0.045, 1.2, _PAD, attack=0.35, rel=0.30, chan=1, detune=0.9985, sr=sr)
        for beat, off in enumerate((0, 7, 12, 7)):
            _x_add(mix, _mf(root + off), bstart + beat * 0.5, 0.48, 0.30 if bar < 8 else 0.34, 0.20, _BASS, attack=0.008, rel=0.05, sr=sr)
        if bar >= 4:
            _x_add(mix, _mf(root + 24), bstart, 0.9, 0.07, 0.22, _BELL, sr=sr)
        if bar >= 8:
            kick(bstart, 0.10)
            kick(bstart + 1.0, 0.10)

    onset = 0
    for midi, dur_e in events:
        bar = onset // 8
        start = onset * eighth
        vol = 0.52 if bar < 4 else (0.56 if bar < 8 else 0.62)
        if onset % 8 == 0:
            vol *= 1.15
        elif onset % 2 == 1:
            vol *= 0.88
        dur = min(max(dur_e * eighth, 0.35), 1.5)
        _x_add(mix, _mf(midi), start, dur, vol, 0.38, _BELL, sr=sr)
        if bar >= 8:
            _x_add(mix, _mf(midi + 12), start, 0.9, 0.16, 0.25, _BELL, sr=sr)
        onset += dur_e

    for idx in range(96):
        bar = idx // 8
        if bar >= 4 and idx % 2 == 1:
            sleigh(idx * eighth, 0.05 if bar < 8 else 0.07)
        elif bar >= 8 and idx % 4 == 0:
            sleigh(idx * eighth, 0.035)

    mix = np.tanh(mix * 1.15)
    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.89
    fade = int(sr * 0.015)
    ramp = np.linspace(0.0, 1.0, fade)
    mix[:fade] *= ramp[:, None]
    mix[-fade:] *= (1.0 - ramp)[:, None]
    return (mix * 32767).astype(np.int16)


def cyber_huayno_arrangement():
    """«Cyber-Huayno Navideño»: misma melodía festiva principal, reconstruida
    en galope huayno 2/4 a 132 BPM (24 compases = bucle de 21.818s), con
    percusión glitch 7/8, cascadas áureas de cascabeles, quena/zampoña
    andinas, celesta, campanas tubulares, bombo legüero, bajo synthwave y
    coro de voces sintéticas. Estéreo 44.1 kHz, paneo espacial y
    normalización lineal de pico (sin saturación)."""
    sr = 44100
    beat = 60.0 / 132.0
    eighth = beat / 2
    sixteenth = beat / 4
    bar_dur = 2 * beat
    bars = 24
    mix = np.zeros((int(sr * bars * bar_dur), 2))
    rng = np.random.default_rng(11)
    FLUTE = ((1.0, 1.0, 1.0), (2.0, 0.25, 0.6), (3.0, 0.06, 0.4))
    ZAMP = ((1.0, 1.0, 1.0), (3.0, 0.32, 0.5), (5.0, 0.08, 0.3))
    TUBULAR = ((1.0, 1.0, 1.0), (2.02, 0.25, 0.6), (2.74, 0.12, 0.35))

    def gains(pan):
        ang = (pan + 1) * np.pi / 4
        return np.cos(ang) * 1.41421356, np.sin(ang) * 1.41421356

    def addp(midi, start, dur, vol, tau, partials, pan=0.0, attack=0.004, rel=0.06):
        gl, gr = gains(pan)
        if gl > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gl, tau, partials, attack=attack, rel=rel, chan=0, sr=sr)
        if gr > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gr, tau, partials, attack=attack, rel=rel, chan=1, sr=sr)

    def noise_hit(start, vol, dur=0.08, bright=True, pan=0.0):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        raw = rng.standard_normal(n)
        if bright:
            raw = np.diff(np.concatenate(([0.0], raw)))
        else:
            raw = np.convolve(raw, np.ones(3) / 3, mode='same')
        raw *= np.exp(-np.arange(n) / (sr * 0.025)) * np.linspace(1.0, 0.0, n)
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += raw * vol * gl
        mix[i0:i0 + n, 1] += raw * vol * gr

    def bombo(start, vol):
        n = int(0.22 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 38 + 62 * np.exp(-t * 22)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.09) * vol
        mix[i0:i0 + n, 0] += sig
        mix[i0:i0 + n, 1] += sig

    def glitch(start, vol, pan=0.0):
        n = int(0.05 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 700 + 2500 * np.exp(-t * 90)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.012) * vol
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += sig * gl
        mix[i0:i0 + n, 1] += sig * gr
        noise_hit(start, vol * 0.5, 0.03, True, pan)

    def quena(midi, start, dur, vol, pan):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        vib = 1 + 0.007 * np.sin(2 * np.pi * 4.8 * t) * np.minimum(1.0, t / 0.4)
        phase = 2 * np.pi * np.cumsum(_mf(midi) * vib) / sr
        sig = np.sin(phase) + 0.25 * np.sin(2 * phase) + 0.06 * np.sin(3 * phase)
        breath = rng.standard_normal(n) * 0.05
        env = np.minimum(1.0, t / 0.09)
        rel_n = min(int(0.18 * sr), n // 2)
        if rel_n > 0:
            env[-rel_n:] *= np.linspace(1.0, 0.0, rel_n)
        sig = (sig + breath) * env * vol
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += sig * gl
        mix[i0:i0 + n, 1] += sig * gr

    def choir_voice(midi, start, dur, vol, chan, detune=1.0):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        f = _mf(midi) * detune
        vib = 1 + 0.004 * np.sin(2 * np.pi * 5.0 * t) * np.minimum(1.0, t / 0.5)
        phase = 2 * np.pi * np.cumsum(f * vib) / sr
        sig = np.zeros(n)
        for k in range(1, 9):
            fk = f * k
            formant = 1 + 1.6 * np.exp(-((fk - 750) / 260) ** 2) + 1.2 * np.exp(-((fk - 1200) / 320) ** 2)
            sig += (formant / k) * np.sin(k * phase)
        env = 1 - np.exp(-t / 0.18)
        rel_n = min(int(0.30 * sr), n // 2)
        if rel_n > 0:
            env[-rel_n:] *= np.linspace(1.0, 0.05, rel_n)
        mix[i0:i0 + n, chan] += sig * env * vol

    chords4 = [('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)),
               ('F', 41, (53, 57, 60)), ('C', 48, (60, 64, 67)), ('G', 43, (55, 59, 62)), ('G', 43, (55, 59, 62)),
               ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67)), ('C', 48, (60, 64, 67))]
    chords = chords4 * 2
    phrase = [(76, 2), (76, 2), (76, 4), (76, 2), (76, 2), (76, 4),
              (76, 2), (79, 2), (72, 2), (74, 2), (76, 8),
              (77, 2), (77, 2), (77, 2), (77, 2), (77, 2), (76, 2), (76, 2), (76, 2),
              (76, 2), (74, 2), (74, 2), (76, 2), (74, 6), (67, 2)]
    events = phrase + phrase[:11]
    quena_phrases = {3: [(74, 2), (76, 2)], 7: [(79, 2), (81, 2)], 11: [(76, 1), (79, 1), (81, 2)],
                     15: [(81, 2), (79, 1), (76, 1)], 19: [(74, 2), (76, 1), (79, 1)], 23: [(76, 4)]}
    golden = (0.0, 0.236, 0.382, 0.618, 0.809)
    golden_micro = (0.0, 0.006, -0.004, 0.008, -0.005)
    golden_notes = (84, 86, 88, 91, 96)

    for bar, (_name, root, voicing) in enumerate(chords):
        bstart = bar * bar_dur
        # Bombo legüero: galope sincopado (semicorcheas 0, 3, 4, 7)
        for slot, vol in ((0, 0.50), (3, 0.25), (4, 0.40), (7, 0.20)):
            bombo(bstart + slot * sixteenth, vol)
        # Caja andina suave en contratiempos
        noise_hit(bstart + 2 * sixteenth, 0.10, 0.09, False, 0.0)
        noise_hit(bstart + 6 * sixteenth, 0.10, 0.09, False, 0.0)
        # Bajo synthwave en corcheas (galope) + fantasmita en la semicorchea 7
        for beat_i, off in enumerate((0, 0, 7, 12)):
            _x_add(mix, _mf(root + off), bstart + beat_i * eighth, eighth * 0.92, 0.30, 0.16, _BASS, attack=0.006, rel=0.03, sr=sr)
        _x_add(mix, _mf(root), bstart + 7 * sixteenth, sixteenth * 0.9, 0.12, 0.10, _BASS, attack=0.006, rel=0.02, sr=sr)
        # Pads cálidos + coro etéreo (izq/dcha desafinados) + campana tubular
        for midi in voicing:
            _x_add(mix, _mf(midi), bstart, bar_dur, 0.025, 1.2, _PAD, attack=0.35, rel=0.30, chan=0, detune=1.0015, sr=sr)
            _x_add(mix, _mf(midi), bstart, bar_dur, 0.025, 1.2, _PAD, attack=0.35, rel=0.30, chan=1, detune=0.9985, sr=sr)
            choir_voice(midi, bstart, bar_dur, 0.050, 0, 1.0012)
            choir_voice(midi, bstart, bar_dur, 0.050, 1, 0.9988)
        _x_add(mix, _mf(root), bstart, 2.2, 0.16, 1.0, TUBULAR, sr=sr)
        # Toque Lidio: #11 brillante y suave en compases de tónica
        if _name == 'C' and bar % 4 == 3:
            _x_add(mix, _mf(78), bstart + beat, 0.8, 0.05, 0.30, _BELL, sr=sr)
        # Celesta: arpegio de corcheas desde la segunda mitad
        if bar >= 4:
            for e in range(4):
                addp(voicing[e % 3] + 24, bstart + e * eighth, 0.35, 0.045, 0.18, _BELL, pan=-0.4 + 0.27 * e)
        # Zampoña cibernética: semicorcheas ping-pong desde la tercera sección
        if bar >= 8:
            seq = [voicing[0] + 12, voicing[1] + 12, voicing[2] + 12, voicing[1] + 12,
                   voicing[0] + 12, voicing[1] + 12, voicing[2] + 12, voicing[1] + 12]
            for s_i, nz in enumerate(seq):
                addp(nz, bstart + s_i * sixteenth, 0.11, 0.07, 0.08, ZAMP, pan=-0.55 if s_i % 2 == 0 else 0.55)
        # Cascada áurea de cascabeles cada 2 compases (paneada izq→der)
        if bar % 2 == 0:
            for gi, frac in enumerate(golden):
                addp(golden_notes[gi], bstart + frac * bar_dur + golden_micro[gi], 0.5, 0.055, 0.18, _BELL,
                     pan=-0.6 + 0.3 * gi)
        # Quena andina: frases pentatónicas de respuesta
        if bar in quena_phrases:
            acc = 0
            notes_q = quena_phrases[bar]
            for qi, (qm, qd) in enumerate(notes_q):
                pan = -0.35 + (0.7 * qi / max(1, len(notes_q) - 1) if len(notes_q) > 1 else 0.35)
                quena(qm, bstart + acc * eighth, qd * eighth, 0.17, pan)
                acc += qd

    # Glitch 7/8: acentos cada 7 corcheas contra el galope 2/4 (con stutter)
    for idx in range(bars * 4):
        cyc = idx % 7
        if cyc in (0, 3, 5):
            glitch(idx * eighth, 0.07 if cyc == 0 else 0.05, pan=-0.5 + 0.25 * (idx % 5))
            if cyc == 5:
                glitch(idx * eighth + sixteenth, 0.035, pan=0.5)

    onset = 0
    for midi, dur_e in events:
        bar = onset // 4
        start = onset * eighth
        vol = 0.50 if bar < 8 else (0.56 if bar < 16 else 0.62)
        if onset % 4 == 0:
            vol *= 1.15
        elif onset % 2 == 1:
            vol *= 0.88
        dur = min(max(dur_e * eighth, 0.30), 1.4)
        addp(midi, start, dur, vol, 0.38, _BELL)
        if bar < 8:
            pass
        if bar >= 16:
            addp(midi + 12, start, 0.9, 0.14, 0.25, _BELL)
        onset += dur_e

    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.89
    fade = int(sr * 0.012)
    ramp = np.linspace(0.0, 1.0, fade)
    mix[:fade] *= ramp[:, None]
    mix[-fade:] *= (1.0 - ramp)[:, None]
    return (mix * 32767).astype(np.int16)


def new_year_arrangement():
    """«Quantum-Festejo de Año Nuevo»: festejo peruano 12/8 a 138 BPM
    (8 compases = 20.87s de bucle) fusionado con Drum & Bass futurista:
    cajón subgrave, quijada metálica glitch, tictac atómico, guitarra
    criolla eléctrica con eco, metales synth, bajo synthwave con bass
    drops, descorche de champán, fuegos artificiales y cánticos de coro.
    Estéreo 44.1 kHz, paneo espacial, normalización lineal (sin saturar)."""
    sr = 44100
    quarter = 60.0 / 138.0
    eighth = quarter / 2
    sixteenth = quarter / 4
    dotted = 3 * eighth
    bar_dur = 12 * eighth
    bars = 8
    mix = np.zeros((int(sr * bars * bar_dur), 2))
    rng = np.random.default_rng(23)
    GUITAR = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.7), (3.0, 0.25, 0.5), (4.0, 0.12, 0.35))
    BRASS = tuple((float(k), (1.0 / k) * np.exp(-(k - 1) / 3.0), 0.9) for k in range(1, 9))
    CHANT = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.8), (3.0, 0.35, 0.6), (4.0, 0.2, 0.45))
    ZBASS = ((1.0, 1.0, 1.0), (2.0, 0.4, 0.8), (3.0, 0.15, 0.6))

    def gains(pan):
        ang = (pan + 1) * np.pi / 4
        return np.cos(ang) * 1.41421356, np.sin(ang) * 1.41421356

    def addp(midi, start, dur, vol, tau, partials, pan=0.0, attack=0.004, rel=0.06):
        gl, gr = gains(pan)
        if gl > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gl, tau, partials, attack=attack, rel=rel, chan=0, sr=sr)
        if gr > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gr, tau, partials, attack=attack, rel=rel, chan=1, sr=sr)

    def noise_hit(start, vol, dur=0.08, bright=True, pan=0.0):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        raw = rng.standard_normal(n)
        if bright:
            raw = np.diff(np.concatenate(([0.0], raw)))
        else:
            raw = np.convolve(raw, np.ones(3) / 3, mode='same')
        raw *= np.exp(-np.arange(n) / (sr * 0.025)) * np.linspace(1.0, 0.0, n)
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += raw * vol * gl
        mix[i0:i0 + n, 1] += raw * vol * gr

    def cajon(start, vol, pan=0.0):
        n = int(0.16 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 65 + 115 * np.exp(-t * 26)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.055) * vol
        click = rng.standard_normal(n) * np.exp(-t / 0.004) * vol * 0.35
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += (sig + click) * gl
        mix[i0:i0 + n, 1] += (sig + click) * gr

    def quijada(start, vol, pan=0.0):
        gl, gr = gains(pan)
        for off, v in ((0.0, 1.0), (0.018, 0.7), (0.041, 0.45)):
            n = int(0.05 * sr)
            i0 = int((start + off) * sr)
            if i0 >= len(mix):
                continue
            n = min(n, len(mix) - i0)
            t = np.arange(n) / sr
            sig = np.zeros(n)
            for f, amp in ((3800, 0.6), (5400, 0.45), (7600, 0.3)):
                sig += amp * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.010)
            sig += np.diff(np.concatenate(([0.0], rng.standard_normal(n)))) * np.exp(-t / 0.008) * 0.5
            mix[i0:i0 + n, 0] += sig * vol * v * gl
            mix[i0:i0 + n, 1] += sig * vol * v * gr

    def tick(start, vol, hi=False, pan=0.0):
        n = int(0.03 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        f = 3200 if hi else 2400
        sig = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) * vol
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += sig * gl
        mix[i0:i0 + n, 1] += sig * gr

    def snare(start, vol, pan=0.0):
        noise_hit(start, vol, 0.14, False, pan)
        noise_hit(start, vol * 0.6, 0.07, True, pan)

    def bass_drop(start, vol=0.55):
        n = int(0.55 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 34 + 116 * np.exp(-t * 7)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.20) * vol
        sig += np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.20) * vol * 0.4
        mix[i0:i0 + n, 0] += sig
        mix[i0:i0 + n, 1] += sig

    def champagne_pop(start, vol=0.5, pan=0.0):
        n = int(0.10 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 180 + 520 * np.exp(-t * 45)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.018) * vol
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += sig * gl
        mix[i0:i0 + n, 1] += sig * gr
        noise_hit(start, vol * 0.5, 0.05, True, pan)

    def firework(start, vol=0.16, pan=0.0):
        for _ in range(6):
            off = float(rng.uniform(0.0, 0.35))
            noise_hit(start + off, vol * float(rng.uniform(0.4, 1.0)), 0.04, True, pan + float(rng.uniform(-0.3, 0.3)))
        n = int(0.20 * sr)
        i0 = int(start * sr)
        if i0 < len(mix):
            n = min(n, len(mix) - i0)
            t = np.arange(n) / sr
            sig = np.sin(2 * np.pi * 68 * t) * np.exp(-t / 0.07) * vol * 0.7
            mix[i0:i0 + n, 0] += sig
            mix[i0:i0 + n, 1] += sig

    def riser(start, dur, vol=0.12):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 200 * np.exp(t / dur * np.log(12))
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * vol * (t / dur)
        noise = rng.standard_normal(n) * vol * 0.6 * (t / dur)
        mix[i0:i0 + n, 0] += sig + noise
        mix[i0:i0 + n, 1] += sig + np.roll(noise, 7)

    chords = [('Am', 45, (57, 60, 64)), ('F', 41, (53, 57, 60)), ('C', 48, (60, 64, 67)), ('G', 43, (55, 59, 62)),
              ('Am', 45, (57, 60, 64)), ('F', 41, (53, 57, 60)), ('C', 48, (60, 64, 67)), ('Am', 45, (57, 60, 64))]
    melody = [(69, 2), (72, 2), (76, 2), (81, 2), (79, 2), (76, 2),
              (81, 2), (77, 2), (81, 2), (84, 2), (81, 2), (77, 2),
              (76, 2), (79, 2), (84, 2), (88, 2), (86, 2), (83, 2),
              (83, 2), (79, 2), (86, 2), (83, 2), (79, 4),
              (81, 2), (76, 2), (81, 2), (84, 2), (83, 2), (81, 2),
              (77, 2), (81, 3), (84, 3), (81, 2), (77, 2),
              (76, 2), (79, 2), (84, 4), (86, 2), (83, 2),
              (81, 2), (79, 2), (76, 2), (81, 6)]

    for bar, (_name, root, voicing) in enumerate(chords):
        bstart = bar * bar_dur
        # Cajón de festejo (grupos de 3 corcheas con síncopa)
        for slot, vol in ((0, 0.50), (3, 0.28), (4, 0.42), (6, 0.50), (9, 0.28), (10, 0.36)):
            cajon(bstart + slot * eighth, vol * (0.85 if bar < 2 else 1.0), pan=-0.15 if slot % 2 else 0.15)
        # Quijada metálica glitch
        for slot in (2, 5, 7, 11):
            quijada(bstart + slot * eighth, 0.16, pan=-0.5 if slot % 2 else 0.5)
        # Tictac atómico: corcheas siempre; semicorcheas en intro y subida final
        for e in range(12):
            tick(bstart + e * eighth, 0.035, hi=(e % 2 == 1), pan=-0.3 if e % 2 else 0.3)
        if bar < 2 or bar == 7:
            for s_i in range(24):
                tick(bstart + s_i * sixteenth, 0.022, hi=(s_i % 2 == 1), pan=0.0)
        # Breakbeat DnB: golpe en 1 y 3 (tiempos punteados), snare en 2 y 4
        if bar >= 1:
            cajon(bstart, 0.30, 0.0)
            cajon(bstart + 6 * eighth, 0.30, 0.0)
            snare(bstart + 3 * eighth, 0.30)
            snare(bstart + 9 * eighth, 0.30)
            snare(bstart + 10 * eighth, 0.12, -0.3)
        # Bajo synthwave en corcheas con patrón de galope
        for e, off in enumerate((0, 0, 12, 0, 0, 7, 0, 12, 0, 0, 7, 10)):
            _x_add(mix, _mf(root + off), bstart + e * eighth, eighth * 0.92, 0.26, 0.12, ZBASS, attack=0.006, rel=0.02, sr=sr)
        # Guitarra criolla eléctrica: arpegio con eco espacial (punto-doble corchea)
        if bar >= 2:
            pat = (0, 1, 2, 1)
            for s_i in range(24):
                nz = voicing[pat[s_i % 4]] + 12
                st = bstart + s_i * sixteenth
                addp(nz, st, 0.11, 0.085, 0.09, GUITAR, pan=-0.4 if s_i % 2 == 0 else 0.4)
                addp(nz, st + dotted, 0.11, 0.030, 0.09, GUITAR, pan=0.4 if s_i % 2 == 0 else -0.4)
        else:
            for e in range(12):
                addp(voicing[e % 3] + 12, bstart + e * eighth, 0.18, 0.07, 0.10, GUITAR, pan=-0.3 if e % 2 else 0.3)
        # Metales synth eufóricos en los tiempos punteados (desde el 3er compás)
        if bar >= 2:
            for bi, slot in enumerate((0, 3, 6, 9)):
                for ni, nz in enumerate(voicing):
                    addp(nz + 12, bstart + slot * eighth, 0.24, 0.085, 0.20, BRASS, pan=-0.35 + 0.35 * ni)
        # Cánticos de multitud (voces de coro rítmicas) en la segunda mitad
        if bar >= 4:
            for slot in (0, 3, 6, 9):
                addp(voicing[0] + 12, bstart + slot * eighth, 0.34, 0.10, 0.30, CHANT, attack=0.04, rel=0.05)
                addp(voicing[2] + 12, bstart + slot * eighth, 0.34, 0.07, 0.30, CHANT, pan=0.3, attack=0.04, rel=0.05)
        # Campana tubular al inicio de cada 2 compases
        if bar % 2 == 0:
            _x_add(mix, _mf(root), bstart, 1.8, 0.14, 0.9, _BELL, sr=sr)

    # Cuenta regresiva: subida de tensión + descorche + bass drop + fuegos (arranque del compás 5)
    riser(6 * bar_dur + 6 * eighth, 6 * eighth, 0.10)
    champagne_pop(4 * bar_dur, 0.50, 0.0)
    bass_drop(4 * bar_dur, 0.55)
    firework(4 * bar_dur, 0.16, -0.3)
    firework(4 * bar_dur + 6 * eighth, 0.13, 0.35)
    champagne_pop(7 * bar_dur + 6 * eighth, 0.35, 0.2)
    firework(7 * bar_dur, 0.15, 0.25)
    firework(7 * bar_dur + 4 * eighth, 0.11, -0.35)

    onset = 0
    for midi, dur_e in melody:
        bar = onset // 12
        vol = 0.46 if bar < 2 else (0.54 if bar < 4 else 0.60)
        if onset % 12 == 0:
            vol *= 1.15
        addp(midi, onset * eighth, min(max(dur_e * eighth, 0.30), 1.3), vol, 0.34, _BELL)
        if bar >= 4:
            addp(midi + 12, onset * eighth, 0.8, 0.12, 0.22, _BELL, pan=0.25)
        onset += dur_e

    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.89
    fade = int(sr * 0.012)
    ramp = np.linspace(0.0, 1.0, fade)
    mix[:fade] *= ramp[:, None]
    mix[-fade:] *= (1.0 - ramp)[:, None]
    return (mix * 32767).astype(np.int16)


def halloween_arrangement():
    """«Chicha-Terror Cibernético»: chicha peruana 4/4 a 115 BPM (12 compases
    = 25.04s de bucle) fusionada con dark techno industrial: güiro metálico
    con eco espectral, timbales abismales, guitarra eléctrica con wah y
    ecos infinitos, órgano de iglesia embrujada, campanas fúnebres distantes
    y coro fantasma de IA. Menor armónica, disonancias de suspenso, espacial
    3D y masterización lineal cristalina."""
    sr = 44100
    quarter = 60.0 / 115.0
    eighth = quarter / 2
    sixteenth = quarter / 4
    dotted = 3 * eighth
    bar_dur = 4 * quarter
    bars = 12
    mix = np.zeros((int(sr * bars * bar_dur), 2))
    rng = np.random.default_rng(31)
    GUITAR = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.7), (3.0, 0.25, 0.5), (4.0, 0.12, 0.35))
    ORGAN = ((1.0, 1.0, 1.0), (2.0, 0.6, 0.7), (3.0, 0.45, 0.6), (4.0, 0.2, 0.5))
    SAW = tuple((float(k), (1.0 / k) * np.exp(-(k - 1) / 2.5), 0.9) for k in range(1, 9))
    CHANT = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.8), (3.0, 0.35, 0.6), (4.0, 0.2, 0.45))
    TUBULAR = ((1.0, 1.0, 1.0), (2.02, 0.25, 0.6), (2.74, 0.12, 0.35))
    ZBASS = ((1.0, 1.0, 1.0), (2.0, 0.4, 0.8), (3.0, 0.15, 0.6))

    def gains(pan):
        ang = (pan + 1) * np.pi / 4
        return np.cos(ang) * 1.41421356, np.sin(ang) * 1.41421356

    def addp(midi, start, dur, vol, tau, partials, pan=0.0, attack=0.004, rel=0.06):
        gl, gr = gains(pan)
        if gl > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gl, tau, partials, attack=attack, rel=rel, chan=0, sr=sr)
        if gr > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gr, tau, partials, attack=attack, rel=rel, chan=1, sr=sr)

    def noise_hit(start, vol, dur=0.08, bright=True, pan=0.0):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        raw = rng.standard_normal(n)
        if bright:
            raw = np.diff(np.concatenate(([0.0], raw)))
        else:
            raw = np.convolve(raw, np.ones(3) / 3, mode='same')
        raw *= np.exp(-np.arange(n) / (sr * 0.025)) * np.linspace(1.0, 0.0, n)
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += raw * vol * gl
        mix[i0:i0 + n, 1] += raw * vol * gr

    def kickdark(start, vol):
        n = int(0.18 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 45 + 75 * np.exp(-t * 30)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.08) * vol
        mix[i0:i0 + n, 0] += sig
        mix[i0:i0 + n, 1] += sig

    def timbal(start, vol, pan, base):
        n = int(0.20 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = base * 0.45 + base * 0.55 * np.exp(-t * 28)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.09) * vol
        click = rng.standard_normal(n) * np.exp(-t / 0.005) * vol * 0.25
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += (sig + click) * gl
        mix[i0:i0 + n, 1] += (sig + click) * gr

    def guiro(start, vol, pan):
        gl, gr = gains(pan)
        for gi in range(5):
            off = gi * 0.038
            n = int(0.035 * sr)
            i0 = int((start + off) * sr)
            if i0 >= len(mix):
                continue
            n = min(n, len(mix) - i0)
            t = np.arange(n) / sr
            sig = np.sin(2 * np.pi * (3400 - gi * 260) * t) * np.exp(-t / 0.008) * vol * (1.0 - gi * 0.16)
            sig += np.diff(np.concatenate(([0.0], rng.standard_normal(n)))) * np.exp(-t / 0.006) * vol * 0.5
            mix[i0:i0 + n, 0] += sig * gl
            mix[i0:i0 + n, 1] += sig * gr

    def lead_wah(midi, start, dur, vol, pan):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        f = _mf(midi)
        sig = np.zeros(n)
        for k in range(1, 7):
            wah = 0.7 + 0.3 * np.sin(2 * np.pi * 1.7 * t + (k - 1) * 0.7)
            sig += (1.0 / k) * wah * np.sin(2 * np.pi * f * k * t) * np.exp(-t / max(dur * 0.9, 0.05))
        env = np.minimum(1.0, t / 0.01)
        mix[i0:i0 + n, 0] += sig * env * vol * gains(pan)[0]
        mix[i0:i0 + n, 1] += sig * env * vol * gains(pan)[1]

    chord_seq = [('Am', 45, (57, 60, 64)), ('Am', 45, (57, 60, 64)), ('Dm', 38, (62, 65, 69)), ('E', 40, (52, 56, 59)),
                 ('Am', 45, (57, 60, 64)), ('Am', 45, (57, 60, 64)), ('F', 41, (53, 57, 60)), ('E', 40, (52, 56, 59)),
                 ('Am', 45, (57, 60, 64)), ('Dm', 38, (62, 65, 69)), ('E', 40, (52, 56, 59)), ('Am', 45, (57, 60, 64))]
    melody = [(69, 2), (72, 2), (76, 2), (81, 2), (80, 2), (76, 2), (72, 3), (71, 1),
              (74, 2), (77, 2), (81, 2), (79, 2), (80, 2), (83, 2), (76, 2), (80, 2),
              (81, 2), (76, 2), (72, 2), (76, 2), (83, 2), (81, 2), (80, 2), (76, 2),
              (77, 2), (81, 2), (84, 2), (81, 2), (83, 2), (80, 2), (76, 4),
              (69, 2), (76, 2), (81, 2), (84, 2), (86, 2), (84, 2), (81, 2), (77, 2),
              (80, 2), (83, 2), (88, 2), (83, 2), (81, 4), (76, 2), (69, 2)]

    for bar, (_name, root, voicing) in enumerate(chord_seq):
        bstart = bar * bar_dur
        # Órgano de iglesia embrujada + coro fantasma sostenidos
        for midi in voicing:
            addp(midi, bstart, bar_dur, 0.055, 2.5, ORGAN, attack=0.30, rel=0.40)
            if bar >= 4:
                addp(midi + 12, bstart, bar_dur, 0.040, 2.5, CHANT, pan=-0.25, attack=0.45, rel=0.40)
                addp(midi + 12, bstart, bar_dur, 0.040, 2.5, CHANT, pan=0.25, attack=0.45, rel=0.40)
        # Cluster disonante de suspenso al cierre de cada frase de 4 compases
        if bar in (3, 7, 11):
            for midi in (voicing[0] + 1, voicing[1] + 1, voicing[2] + 1):
                addp(midi, bstart + 3 * quarter, quarter * 0.9, 0.045, 0.35, SAW, attack=0.05, rel=0.08)
        # Dark techno: golpe en los 4 tiempos + subgrave en contratiempos
        if bar >= 1:
            for b in range(4):
                kickdark(bstart + b * quarter, 0.34)
        for e in (1, 3, 5, 7):
            _x_add(mix, _mf(root), bstart + e * eighth, eighth * 0.92, 0.22, 0.14, ZBASS, attack=0.006, rel=0.02, sr=sr)
        # Timbales abismales descendentes
        for slot, vol in ((2, 0.34), (5, 0.26), (6, 0.30), (11, 0.22)):
            timbal(bstart + slot * eighth, vol, pan=-0.3 if slot % 2 else 0.3, base=175 - slot * 7)
        # Güiro metálico con eco espectral a tresillo
        for slot in (0, 2, 4, 6):
            pan = -0.4 if slot % 4 == 0 else 0.4
            guiro(bstart + slot * eighth, 0.16, pan)
            guiro(bstart + slot * eighth + 3 * eighth, 0.07, -pan)
        # Guitarra criolla eléctrica: arpegio de semicorcheas con eco infinito
        if bar >= 2:
            pat = (0, 1, 2, 1)
            for s_i in range(16):
                nz = voicing[pat[s_i % 4]] + 12
                st = bstart + s_i * sixteenth
                addp(nz, st, 0.12, 0.080, 0.09, GUITAR, pan=-0.4 if s_i % 2 == 0 else 0.4)
                addp(nz, st + 3 * eighth, 0.12, 0.028, 0.09, GUITAR, pan=0.4 if s_i % 2 == 0 else -0.4)
        # Campana fúnebre distante cada 2 compases, con eco
        if bar % 2 == 0:
            pan = -0.35 if (bar // 2) % 2 == 0 else 0.35
            addp(root + 12, bstart, 2.2, 0.16, 1.1, TUBULAR, pan=pan)
            addp(root + 12, bstart + dotted, 1.6, 0.07, 1.1, TUBULAR, pan=-pan)

    onset = 0
    for midi, dur_e in melody:
        bar = onset // 8
        start = onset * eighth
        vol = 0.30 if bar < 4 else (0.36 if bar < 8 else 0.42)
        lead_wah(midi, start, min(max(dur_e * eighth, 0.30), 1.2), vol, pan=-0.15)
        addp(midi, start, min(max(dur_e * eighth, 0.30), 1.2), vol * 0.45, 0.30, _BELL, pan=0.15)
        if bar >= 8:
            addp(midi + 12, start, 0.8, 0.10, 0.22, _BELL, pan=-0.3)
        onset += dur_e

    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.89
    fade = int(sr * 0.012)
    ramp = np.linspace(0.0, 1.0, fade)
    mix[:fade] *= ramp[:, None]
    mix[-fade:] *= (1.0 - ramp)[:, None]
    return (mix * 32767).astype(np.int16)


def valentin_arrangement():
    """«Vals-Neón Cuántico»: vals peruano 3/4 a 96 BPM (12 compases = 22.5s
    de bucle) con pulsos dream-synth, latidos subgraves de corazón y
    percusión electrónica aterciopelada con eco. Guitarra criolla con
    arpegios y bordoneo, violín eléctrico etéreo, arpa espacial, bajo
    fretless, pads cálidos de neón y coro íntimo de IA. Melódico menor que
    resuelve a mayores luminosos. Estéreo 44.1 kHz, normalización lineal."""
    sr = 44100
    quarter = 60.0 / 96.0
    eighth = quarter / 2
    bar_dur = 3 * quarter
    bars = 12
    mix = np.zeros((int(sr * bars * bar_dur), 2))
    rng = np.random.default_rng(41)
    GUITAR = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.7), (3.0, 0.25, 0.5), (4.0, 0.12, 0.35))
    SAWARM = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.7), (3.0, 0.3, 0.55), (4.0, 0.15, 0.4))
    CHANT = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.8), (3.0, 0.35, 0.6), (4.0, 0.2, 0.45))
    ZBASS = ((1.0, 1.0, 1.0), (2.0, 0.4, 0.8), (3.0, 0.15, 0.6))

    def gains(pan):
        ang = (pan + 1) * np.pi / 4
        return np.cos(ang) * 1.41421356, np.sin(ang) * 1.41421356

    def addp(midi, start, dur, vol, tau, partials, pan=0.0, attack=0.004, rel=0.06):
        gl, gr = gains(pan)
        if gl > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gl, tau, partials, attack=attack, rel=rel, chan=0, sr=sr)
        if gr > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gr, tau, partials, attack=attack, rel=rel, chan=1, sr=sr)

    def noise_hit(start, vol, dur=0.09, pan=0.0):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        raw = np.diff(np.concatenate(([0.0], rng.standard_normal(n))))
        raw *= np.exp(-np.arange(n) / (sr * 0.03)) * np.linspace(1.0, 0.0, n)
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += raw * vol * gl
        mix[i0:i0 + n, 1] += raw * vol * gr

    def heart_pulse(start, vol):
        for off, v in ((0.0, 1.0), (0.16, 0.6)):
            n = int(0.16 * sr)
            i0 = int((start + off) * sr)
            if i0 >= len(mix):
                continue
            n = min(n, len(mix) - i0)
            t = np.arange(n) / sr
            freq = 42 + 28 * np.exp(-t * 30)
            sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.05) * vol * v
            mix[i0:i0 + n, 0] += sig
            mix[i0:i0 + n, 1] += sig

    def soft_kick(start, vol):
        n = int(0.14 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 48 + 55 * np.exp(-t * 28)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.07) * vol
        mix[i0:i0 + n, 0] += sig
        mix[i0:i0 + n, 1] += sig

    def violin(midi, start, dur, vol, pan):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1.0, np.maximum(0.0, (t - 0.2) / 0.3))
        phase = 2 * np.pi * np.cumsum(_mf(midi) * vib) / sr
        sig = np.zeros(n)
        for k in range(1, 6):
            sig += (1.0 / (k ** 0.8)) * np.sin(k * phase)
        env = np.minimum(1.0, t / 0.09)
        rel_n = min(int(0.18 * sr), n // 2)
        if rel_n > 0:
            env[-rel_n:] *= np.linspace(1.0, 0.0, rel_n)
        sig = sig * env * vol * 0.55
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += sig * gl
        mix[i0:i0 + n, 1] += sig * gr

    chords = [('Am', 45, (57, 60, 64)), ('F', 41, (53, 57, 60)), ('C', 48, (60, 64, 67)), ('G', 43, (55, 59, 62)),
              ('Am', 45, (57, 60, 64)), ('F', 41, (53, 57, 60)), ('C', 48, (60, 64, 67)), ('G', 43, (55, 59, 62)),
              ('Am', 45, (57, 60, 64)), ('F', 41, (53, 57, 60)), ('C', 48, (60, 64, 67)), ('Am', 45, (57, 60, 64))]
    melody = [(69, 3), (72, 3), (69, 2), (72, 2), (77, 2), (76, 3), (79, 3),
              (74, 2), (79, 2), (83, 2), (81, 3), (76, 3), (77, 2), (81, 2), (84, 2),
              (83, 3), (79, 3), (81, 2), (79, 2), (76, 2), (78, 2), (76, 2), (72, 2),
              (81, 3), (77, 3), (80, 2), (76, 2), (72, 2), (69, 6)]

    for bar, (_name, root, voicing) in enumerate(chords):
        bstart = bar * bar_dur
        # Latido de corazón subgrave en el tiempo 1 + pulso suave por tiempo
        heart_pulse(bstart, 0.42)
        for b in range(3):
            soft_kick(bstart + b * quarter, 0.16)
        # Shaker aterciopelado en corcheas con eco espacial al tiempo siguiente
        for e in range(6):
            noise_hit(bstart + e * eighth, 0.035, 0.07, pan=-0.3 if e % 2 else 0.3)
            noise_hit(bstart + e * eighth + quarter, 0.012, 0.07, pan=0.3 if e % 2 else -0.3)
        # Bordoneo fretless: raíz larga en 1, quinta cálida en 3
        _x_add(mix, _mf(root), bstart, quarter * 0.95, 0.30, 0.30, ZBASS, attack=0.01, rel=0.05, sr=sr)
        _x_add(mix, _mf(root + 7), bstart + 2 * quarter, quarter * 0.9, 0.18, 0.25, ZBASS, attack=0.01, rel=0.05, sr=sr)
        # Guitarra criolla: arpegio de semicorcheas con eco a tresillo
        pat = (0, 1, 2, 1)
        for s_i in range(12):
            nz = voicing[pat[s_i % 4]] + 12
            st = bstart + s_i * (quarter / 4)
            addp(nz, st, 0.14, 0.085, 0.10, GUITAR, pan=-0.35 if s_i % 2 == 0 else 0.35)
            addp(nz, st + quarter, 0.14, 0.028, 0.10, GUITAR, pan=0.35 if s_i % 2 == 0 else -0.35)
        # Pads cálidos de neón + coro íntimo en los acordes
        for midi in voicing:
            addp(midi, bstart, bar_dur, 0.045, 2.5, SAWARM, attack=0.45, rel=0.40)
            if bar >= 2:
                addp(midi + 12, bstart, bar_dur, 0.038, 2.5, CHANT, pan=-0.2, attack=0.5, rel=0.40)
                addp(midi + 12, bstart, bar_dur, 0.038, 2.5, CHANT, pan=0.2, attack=0.5, rel=0.40)
        # Arpa espacial: glissando ascendente al abrir cada 4 compases
        if bar in (3, 7, 11):
            for gi in range(8):
                addp(voicing[gi % 3] + 24, bstart + gi * (quarter / 4), 0.35, 0.070, 0.30, _BELL, pan=-0.4 + 0.11 * gi)

    onset = 0
    for midi, dur_e in melody:
        bar = onset // 6
        vol = 0.34 if bar < 4 else (0.40 if bar < 8 else 0.46)
        violin(midi, onset * eighth, max(dur_e * eighth, 0.35), vol, pan=-0.1)
        if bar >= 8:
            addp(midi + 12, onset * eighth, 0.7, 0.07, 0.25, _BELL, pan=0.3)
        onset += dur_e

    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.89
    fade = int(sr * 0.012)
    ramp = np.linspace(0.0, 1.0, fade)
    mix[:fade] *= ramp[:, None]
    mix[-fade:] *= (1.0 - ramp)[:, None]
    return (mix * 32767).astype(np.int16)


def pascua_arrangement():
    """«Marinera-Primavera Cuántica»: marinera norteña 6/8 a 126 BPM
    (16 compases = 22.857s de bucle) con Future Bass cristalino: banda de
    metales con eco espacial, cajón peruano subgrave, tarola digitalizada
    con repiques, guitarra criolla de punteos, arpa andina luminosa,
    campanas tubulares, pads celestiales y coros angelicales de IA.
    Progresión mayor/Lidia radiante (G–A–Em–D). Estéreo, normalización lineal."""
    sr = 44100
    quarter = 60.0 / 126.0
    eighth = quarter / 2
    sixteenth = quarter / 4
    bar_dur = 6 * eighth
    bars = 16
    mix = np.zeros((int(sr * bars * bar_dur), 2))
    rng = np.random.default_rng(53)
    GUITAR = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.7), (3.0, 0.25, 0.5), (4.0, 0.12, 0.35))
    BRASS = ((1.0, 1.0, 1.0), (2.0, 0.45, 0.8), (3.0, 0.25, 0.65), (4.0, 0.14, 0.5), (5.0, 0.08, 0.4))
    SAWARM = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.7), (3.0, 0.3, 0.55), (4.0, 0.15, 0.4))
    CHANT = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.8), (3.0, 0.35, 0.6), (4.0, 0.2, 0.45))
    TUBULAR = ((1.0, 1.0, 1.0), (2.02, 0.25, 0.6), (2.74, 0.12, 0.35))
    ZBASS = ((1.0, 1.0, 1.0), (2.0, 0.4, 0.8), (3.0, 0.15, 0.6))

    def gains(pan):
        ang = (pan + 1) * np.pi / 4
        return np.cos(ang) * 1.41421356, np.sin(ang) * 1.41421356

    def addp(midi, start, dur, vol, tau, partials, pan=0.0, attack=0.004, rel=0.06):
        gl, gr = gains(pan)
        if gl > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gl, tau, partials, attack=attack, rel=rel, chan=0, sr=sr)
        if gr > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gr, tau, partials, attack=attack, rel=rel, chan=1, sr=sr)

    def noise_hit(start, vol, dur=0.08, bright=True, pan=0.0):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        raw = rng.standard_normal(n)
        if bright:
            raw = np.diff(np.concatenate(([0.0], raw)))
        else:
            raw = np.convolve(raw, np.ones(3) / 3, mode='same')
        raw *= np.exp(-np.arange(n) / (sr * 0.025)) * np.linspace(1.0, 0.0, n)
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += raw * vol * gl
        mix[i0:i0 + n, 1] += raw * vol * gr

    def cajon(start, vol, pan=0.0):
        n = int(0.16 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 65 + 115 * np.exp(-t * 26)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.055) * vol
        click = rng.standard_normal(n) * np.exp(-t / 0.004) * vol * 0.35
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += (sig + click) * gl
        mix[i0:i0 + n, 1] += (sig + click) * gr

    def soft_kick(start, vol):
        n = int(0.16 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 48 + 60 * np.exp(-t * 28)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.075) * vol
        mix[i0:i0 + n, 0] += sig
        mix[i0:i0 + n, 1] += sig

    def bass_drop_lum(start, vol=0.5):
        n = int(0.55 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 36 + 124 * np.exp(-t * 7)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.20) * vol
        mix[i0:i0 + n, 0] += sig
        mix[i0:i0 + n, 1] += sig

    pat4 = [('G', 43, (55, 59, 62)), ('A', 45, (57, 61, 64)), ('Em', 40, (52, 55, 59)), ('D', 38, (50, 54, 57))]
    chords = pat4 * 4
    melody = [(67, 2), (71, 2), (74, 2), (76, 2), (81, 2), (85, 2), (83, 2), (79, 2), (76, 2),
              (74, 2), (78, 2), (81, 2), (79, 2), (74, 2), (71, 2), (73, 2), (76, 2), (81, 2),
              (79, 2), (83, 2), (88, 2), (86, 2), (81, 2), (78, 2), (67, 2), (71, 2), (74, 2),
              (76, 2), (81, 2), (85, 2), (83, 2), (79, 2), (76, 2), (74, 2), (78, 2), (81, 2),
              (79, 2), (83, 2), (86, 2), (85, 2), (81, 2), (76, 2), (79, 2), (76, 2), (71, 2),
              (74, 2), (71, 2), (67, 2)]

    for bar, (_name, root, voicing) in enumerate(chords):
        bstart = bar * bar_dur
        # Cajón de marinera (grupos de 3 corcheas) + golpe Future Bass
        for slot, vol in ((0, 0.48), (2, 0.28), (3, 0.44), (5, 0.34)):
            cajon(bstart + slot * eighth, vol, pan=-0.15 if slot % 2 else 0.15)
        if bar >= 1:
            soft_kick(bstart, 0.32)
            soft_kick(bstart + 3 * eighth, 0.32)
        # Tarola digitalizada: contratiempos + repique al cierre del compás
        noise_hit(bstart + 2 * eighth, 0.13, 0.07, True, -0.3)
        noise_hit(bstart + 5 * eighth, 0.13, 0.07, True, 0.3)
        for ri, roff in enumerate((0.0, 0.05, 0.09, 0.12)):
            noise_hit(bstart + 5 * eighth + roff + eighth * 0.5, 0.05 + 0.03 * ri, 0.04, True, -0.2 + 0.13 * ri)
        if bar >= 2:
            noise_hit(bstart + 2 * eighth, 0.10, 0.09, False, 0.0)
            noise_hit(bstart + 5 * eighth, 0.10, 0.09, False, 0.0)
        # Bajo synthwave en corcheas con patrón de galope 6/8
        for e, off in enumerate((0, 0, 7, 0, 12, 7)):
            _x_add(mix, _mf(root + off), bstart + e * eighth, eighth * 0.92, 0.26, 0.12, ZBASS, attack=0.006, rel=0.02, sr=sr)
        # Guitarra criolla: punteos cristalinos de semicorcheas con eco a tresillo
        pat = (0, 1, 2, 1)
        for s_i in range(12):
            nz = voicing[pat[s_i % 4]] + 12
            st = bstart + s_i * sixteenth
            addp(nz, st, 0.12, 0.080, 0.09, GUITAR, pan=-0.4 if s_i % 2 == 0 else 0.4)
            addp(nz, st + 3 * eighth, 0.12, 0.028, 0.09, GUITAR, pan=0.4 if s_i % 2 == 0 else -0.4)
        # Pads celestiales + coro angelical
        for midi in voicing:
            addp(midi, bstart, bar_dur, 0.045, 2.5, SAWARM, attack=0.40, rel=0.35)
            if bar >= 2:
                addp(midi + 12, bstart, bar_dur, 0.040, 2.5, CHANT, pan=-0.25, attack=0.5, rel=0.35)
                addp(midi + 12, bstart, bar_dur, 0.040, 2.5, CHANT, pan=0.25, attack=0.5, rel=0.35)
        # Arpa andina luminosa: glissando al abrir cada 4 compases
        if bar % 4 == 0:
            for gi in range(8):
                addp(voicing[gi % 3] + 24, bstart + gi * sixteenth, 0.35, 0.065, 0.30, _BELL, pan=-0.4 + 0.11 * gi)
        # Campana tubular de Pascua cada 2 compases, con eco
        if bar % 2 == 0:
            pan = -0.3 if (bar // 2) % 2 == 0 else 0.3
            addp(root + 12, bstart, 2.0, 0.15, 1.0, TUBULAR, pan=pan)
            addp(root + 12, bstart + 3 * eighth, 1.4, 0.06, 1.0, TUBULAR, pan=-pan)
        # Bass drop luminoso cada 4 compases
        if bar in (3, 7, 11, 15):
            bass_drop_lum(bstart, 0.50)
        # Destellos cristalinos de Future Bass en la segunda mitad
        if bar >= 8:
            for s_i in range(12):
                if s_i % 6 == 3:
                    addp(90 + (s_i % 4), bstart + s_i * sixteenth, 0.25, 0.030, 0.20, _BELL, pan=-0.4 if s_i % 2 else 0.4)

    onset = 0
    for midi, dur_e in melody:
        bar = onset // 6
        vol = 0.30 if bar < 4 else (0.36 if bar < 8 else 0.42)
        st = onset * eighth
        addp(midi, st, min(max(dur_e * eighth, 0.30), 1.1), vol, 0.32, BRASS, pan=-0.12, attack=0.02, rel=0.08)
        addp(midi, st + 3 * eighth, min(max(dur_e * eighth, 0.30), 1.1), vol * 0.30, 0.32, BRASS, pan=0.35, attack=0.02, rel=0.08)
        if bar >= 8:
            addp(midi + 12, st, 0.7, 0.08, 0.22, _BELL, pan=0.25)
        onset += dur_e

    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.89
    fade = int(sr * 0.012)
    ramp = np.linspace(0.0, 1.0, fade)
    mix[:fade] *= ramp[:, None]
    mix[-fade:] *= (1.0 - ramp)[:, None]
    return (mix * 32767).astype(np.int16)


def fiestas_arrangement():
    """«Zamacueca-Cósmica Imperial»: landó/zamacueca afroperuana en 12/8 a
    118 BPM (8 compases = 24.4s de bucle) con midtempo bass futurista:
    cajón subgrave, palmas criollas cuantizadas, quijada metálica, guitarra
    criolla eléctrica con bordoneos y eco, trompetas imperiales, quenas
    andinas con eco monumental, campanas de bronce y coros épicos de IA.
    Menor armónico heroico que resuelve en fanfarria mayor (Picardía)."""
    sr = 44100
    quarter = 60.0 / 118.0
    eighth = quarter / 2
    sixteenth = quarter / 4
    dotted = 3 * eighth
    bar_dur = 12 * eighth
    bars = 8
    mix = np.zeros((int(sr * bars * bar_dur), 2))
    rng = np.random.default_rng(67)
    GUITAR = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.7), (3.0, 0.25, 0.5), (4.0, 0.12, 0.35))
    BRASS = ((1.0, 1.0, 1.0), (2.0, 0.45, 0.8), (3.0, 0.25, 0.65), (4.0, 0.14, 0.5), (5.0, 0.08, 0.4))
    SAWARM = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.7), (3.0, 0.3, 0.55), (4.0, 0.15, 0.4))
    CHANT = ((1.0, 1.0, 1.0), (2.0, 0.5, 0.8), (3.0, 0.35, 0.6), (4.0, 0.2, 0.45))
    TUBULAR = ((1.0, 1.0, 1.0), (2.02, 0.25, 0.6), (2.74, 0.12, 0.35))
    ZBASS = ((1.0, 1.0, 1.0), (2.0, 0.4, 0.8), (3.0, 0.15, 0.6))

    def gains(pan):
        ang = (pan + 1) * np.pi / 4
        return np.cos(ang) * 1.41421356, np.sin(ang) * 1.41421356

    def addp(midi, start, dur, vol, tau, partials, pan=0.0, attack=0.004, rel=0.06):
        gl, gr = gains(pan)
        if gl > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gl, tau, partials, attack=attack, rel=rel, chan=0, sr=sr)
        if gr > 0.02:
            _x_add(mix, _mf(midi), start, dur, vol * gr, tau, partials, attack=attack, rel=rel, chan=1, sr=sr)

    def noise_hit(start, vol, dur=0.08, bright=True, pan=0.0):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        raw = rng.standard_normal(n)
        if bright:
            raw = np.diff(np.concatenate(([0.0], raw)))
        else:
            raw = np.convolve(raw, np.ones(3) / 3, mode='same')
        raw *= np.exp(-np.arange(n) / (sr * 0.025)) * np.linspace(1.0, 0.0, n)
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += raw * vol * gl
        mix[i0:i0 + n, 1] += raw * vol * gr

    def cajon(start, vol, pan=0.0):
        n = int(0.18 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 60 + 120 * np.exp(-t * 26)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.06) * vol
        click = rng.standard_normal(n) * np.exp(-t / 0.004) * vol * 0.35
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += (sig + click) * gl
        mix[i0:i0 + n, 1] += (sig + click) * gr

    def quijada(start, vol, pan=0.0):
        gl, gr = gains(pan)
        for off, v in ((0.0, 1.0), (0.018, 0.7), (0.041, 0.45)):
            n = int(0.05 * sr)
            i0 = int((start + off) * sr)
            if i0 >= len(mix):
                continue
            n = min(n, len(mix) - i0)
            t = np.arange(n) / sr
            sig = np.zeros(n)
            for f, amp in ((3800, 0.6), (5400, 0.45), (7600, 0.3)):
                sig += amp * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.010)
            sig += np.diff(np.concatenate(([0.0], rng.standard_normal(n)))) * np.exp(-t / 0.008) * 0.5
            mix[i0:i0 + n, 0] += sig * vol * v * gl
            mix[i0:i0 + n, 1] += sig * vol * v * gr

    def kickdark(start, vol):
        n = int(0.18 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 45 + 75 * np.exp(-t * 30)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.08) * vol
        mix[i0:i0 + n, 0] += sig
        mix[i0:i0 + n, 1] += sig

    def bass_drop_imp(start, vol=0.52):
        n = int(0.60 * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        freq = 34 + 130 * np.exp(-t * 7)
        sig = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t / 0.22) * vol
        mix[i0:i0 + n, 0] += sig
        mix[i0:i0 + n, 1] += sig

    def quena(midi, start, dur, vol, pan):
        n = int(dur * sr)
        i0 = int(start * sr)
        if i0 >= len(mix):
            return
        n = min(n, len(mix) - i0)
        t = np.arange(n) / sr
        vib = 1 + 0.007 * np.sin(2 * np.pi * 4.8 * t) * np.minimum(1.0, t / 0.4)
        phase = 2 * np.pi * np.cumsum(_mf(midi) * vib) / sr
        sig = np.sin(phase) + 0.25 * np.sin(2 * phase) + 0.06 * np.sin(3 * phase)
        breath = rng.standard_normal(n) * 0.05
        env = np.minimum(1.0, t / 0.09)
        rel_n = min(int(0.18 * sr), n // 2)
        if rel_n > 0:
            env[-rel_n:] *= np.linspace(1.0, 0.0, rel_n)
        sig = (sig + breath) * env * vol
        gl, gr = gains(pan)
        mix[i0:i0 + n, 0] += sig * gl
        mix[i0:i0 + n, 1] += sig * gr

    chords = [('Dm', 38, (50, 53, 57)), ('Dm', 38, (50, 53, 57)), ('Bb', 46, (58, 62, 65)), ('A', 45, (57, 61, 64)),
              ('Gm', 43, (55, 58, 62)), ('Dm', 38, (50, 53, 57)), ('A', 45, (57, 61, 64)), ('D', 38, (50, 54, 57))]
    melody = [(74, 3), (77, 3), (81, 3), (77, 3), (76, 3), (74, 3), (73, 3), (74, 3),
              (70, 3), (74, 3), (77, 3), (82, 3), (81, 3), (80, 3), (76, 3), (81, 3),
              (79, 3), (82, 3), (86, 3), (82, 3), (81, 3), (77, 3), (76, 3), (74, 3),
              (73, 3), (76, 3), (80, 3), (81, 3), (78, 3), (81, 3), (86, 6)]
    quena_phrases = {1: [(76, 3), (74, 3), (73, 3), (74, 3)], 3: [(81, 3), (80, 3), (76, 3), (81, 3)],
                     5: [(79, 3), (77, 3), (76, 3), (74, 3)], 7: [(81, 3), (78, 3), (86, 6)]}

    for bar, (_name, root, voicing) in enumerate(chords):
        bstart = bar * bar_dur
        # Cajón de landó/zamacueca (grupos de 3 corcheas + síncopa)
        for slot, vol in ((0, 0.50), (3, 0.28), (4, 0.42), (6, 0.50), (9, 0.28), (10, 0.36)):
            cajon(bstart + slot * eighth, vol, pan=-0.15 if slot % 2 else 0.15)
        # Palmas criollas cuantizadas + fantasmas de semicorchea
        for slot in (2, 5, 8, 11):
            noise_hit(bstart + slot * eighth, 0.13, 0.07, False, pan=-0.25 if slot % 2 else 0.25)
        for s_i in range(0, 24, 4):
            noise_hit(bstart + (s_i + 2) * sixteenth, 0.045, 0.04, False, 0.0)
        # Quijada metálica glitch
        for slot in (1, 5, 7, 11):
            quijada(bstart + slot * eighth, 0.17, pan=-0.5 if slot % 2 else 0.5)
        # Midtempo: golpe en tiempos punteados + bajo synthwave galopante
        if bar >= 1:
            for slot in (0, 3, 6, 9):
                kickdark(bstart + slot * eighth, 0.32)
        for e, off in enumerate((0, 0, 12, 0, 0, 7, 0, 12, 0, 0, 7, 10)):
            _x_add(mix, _mf(root + off), bstart + e * eighth, eighth * 0.92, 0.27, 0.12, ZBASS, attack=0.006, rel=0.02, sr=sr)
        # Guitarra criolla eléctrica: bordoneo en tiempos + arpegio con eco monumental
        pat = (0, 1, 2, 1)
        for s_i in range(24):
            nz = voicing[pat[s_i % 4]] + 12
            st = bstart + s_i * sixteenth
            addp(nz, st, 0.12, 0.082, 0.09, GUITAR, pan=-0.4 if s_i % 2 == 0 else 0.4)
            addp(nz, st + dotted, 0.12, 0.030, 0.09, GUITAR, pan=0.4 if s_i % 2 == 0 else -0.4)
        for b in range(4):
            addp(root + 12, bstart + b * dotted, 0.30, 0.10, 0.20, GUITAR, pan=0.0)
        # Pads oscuros + coro épico de IA
        for midi in voicing:
            addp(midi, bstart, bar_dur, 0.045, 2.5, SAWARM, attack=0.40, rel=0.35)
            if bar >= 2:
                addp(midi + 12, bstart, bar_dur, 0.042, 2.5, CHANT, pan=-0.25, attack=0.5, rel=0.35)
                addp(midi + 12, bstart, bar_dur, 0.042, 2.5, CHANT, pan=0.25, attack=0.5, rel=0.35)
        # Campana de bronce cada 2 compases, con eco a tresillo
        if bar % 2 == 0:
            pan = -0.3 if (bar // 2) % 2 == 0 else 0.3
            addp(root + 12, bstart, 2.2, 0.15, 1.0, TUBULAR, pan=pan)
            addp(root + 12, bstart + dotted, 1.6, 0.06, 1.0, TUBULAR, pan=-pan)
        # Quena andina: respuesta pentatónica/armónica con eco monumental
        if bar in quena_phrases:
            acc = 0
            for qm, qd in quena_phrases[bar]:
                quena(qm, bstart + acc * eighth, qd * eighth, 0.16, pan=-0.2)
                quena(qm, bstart + acc * eighth + dotted, qd * eighth, 0.07, pan=0.3)
                acc += qd

    # Fanfarria imperial: trompetas con la melodía + eco espacial a tresillo
    onset = 0
    for midi, dur_e in melody:
        bar = onset // 12
        vol = 0.30 if bar < 2 else (0.36 if bar < 4 else 0.42)
        st = onset * eighth
        addp(midi, st, min(max(dur_e * eighth, 0.32), 1.3), vol, 0.35, BRASS, pan=-0.12, attack=0.02, rel=0.08)
        addp(midi, st + dotted, min(max(dur_e * eighth, 0.32), 1.3), vol * 0.32, 0.35, BRASS, pan=0.35, attack=0.02, rel=0.08)
        if bar >= 4:
            addp(midi + 12, st, 0.8, 0.08, 0.22, _BELL, pan=0.25)
        onset += dur_e

    # Bass drops majestuosos al abrir la fanfarria (compases 5 y 8)
    bass_drop_imp(4 * bar_dur, 0.50)
    bass_drop_imp(7 * bar_dur, 0.52)

    peak = np.max(np.abs(mix)) or 1.0
    mix = mix / peak * 0.89
    fade = int(sr * 0.012)
    ramp = np.linspace(0.0, 1.0, fade)
    mix[:fade] *= ramp[:, None]
    mix[-fade:] *= (1.0 - ramp)[:, None]
    return (mix * 32767).astype(np.int16)


def draw_sounds():
    # Navidad: «Cyber-Huayno Navideño» (misma melodía, nuevo ritmo/timbre)
    save_mp3(cyber_huayno_arrangement(), 'navidad.mp3', sr=44100)
    # Halloween: «Chicha-Terror Cibernético» 4/4 a 115 BPM (wah, órgano, campanas)
    save_mp3(halloween_arrangement(), 'halloween.mp3', sr=44100)
    # Año Nuevo: «Quantum-Festejo» 12/8 a 138 BPM (cajón, quijada, DnB, champán)
    save_mp3(new_year_arrangement(), 'anonuevo.mp3', sr=44100)
    # San Valentín: «Vals-Neón Cuántico» en 3/4 a 96 BPM
    save_mp3(valentin_arrangement(), 'sanvalentin.mp3', sr=44100)
    # Pascua: «Marinera-Primavera Cuántica» 6/8 a 126 BPM (metales, cajón, arpa)
    save_mp3(pascua_arrangement(), 'pascua.mp3', sr=44100)
    # Fiestas Patrias: «Zamacueca-Cósmica Imperial» 12/8 a 118 BPM
    save_mp3(fiestas_arrangement(), 'fiestaspatrias.mp3', sr=44100)
    # Primavera: melodia ligera
    seq7 = [N['G4'], N['B4'], N['D5'], N['C5'], N['B4'], N['A4'], N['G4'], N['A4'], N['B4'], N['D5']]
    s = melody(seq7, 0.5, 0.45, 2.0)
    save_mp3(loop24(s), 'primavera.mp3')
    # Cumpleanos: fanfarria de arpegios (original)
    seq8 = [N['C4'], N['E4'], N['G4'], N['C5'], N['G4'], N['C5'], N['E5'], N['G5'], N['C6'], None, N['G5'], N['E5'], N['C5']]
    s = melody(seq8, 0.42, 0.5, 2.2)
    save_mp3(loop24(s), 'cumpleanos.mp3')


# ---------------- Mascota Galaxito (lobito cyber animado) ----------------
def _draw_hat(d, hat, bob):
    S = 1
    def Y(y): return y + bob
    if hat == 'santa':
        d.polygon([(180,135+bob), (225,60+bob), (300,75+bob), (345,125+bob), (315,150+bob), (280,140+bob)], fill=(214, 40, 40, 255))
        d.polygon([(280,140+bob), (345,125+bob), (315,150+bob)], fill=(168, 24, 32, 255))
        d.rounded_rectangle([166, 128+bob, 350, 162+bob], radius=17, fill=(245, 245, 245, 255))
        d.ellipse([322, 98+bob, 372, 148+bob], fill=(245, 245, 245, 255))
    elif hat == 'bruja':
        d.ellipse([150, 132+bob, 362, 172+bob], fill=(24, 52, 168, 255))
        d.polygon([(215,140+bob), (245,40+bob), (300,55+bob), (330,140+bob)], fill=(36, 86, 224, 255))
        d.polygon([(300,55+bob), (345,80+bob), (320,110+bob)], fill=(24, 52, 168, 255))
        d.rectangle([232, 116+bob, 318, 140+bob], fill=(245, 197, 66, 255))
    elif hat == 'conejo':
        for cx, tilt in ((205, -0.14), (307, 0.14)):
            pts = []
            for i in range(25):
                t = 2*math.pi*i/24
                x = math.cos(t)*24; y = math.sin(t)*88
                xr = x*math.cos(tilt)-y*math.sin(tilt); yr = x*math.sin(tilt)+y*math.cos(tilt)
                pts.append((cx+xr, 118+yr+bob))
            d.polygon(pts, fill=(248, 248, 250, 255))
            pts2 = []
            for i in range(25):
                t = 2*math.pi*i/24
                x = math.cos(t)*11; y = math.sin(t)*52
                xr = x*math.cos(tilt)-y*math.sin(tilt); yr = x*math.sin(tilt)+y*math.cos(tilt)
                pts2.append((cx+xr, 124+yr+bob))
            d.polygon(pts2, fill=(249, 168, 200, 255))
        d.polygon([(158, 138+bob), (354, 138+bob), (340, 168+bob), (256, 182+bob), (172, 168+bob)], fill=(248, 248, 250, 255))
    elif hat in ('fiesta', 'cumple'):
        cols = [(214,40,40,255), (245,197,66,255), (52,211,153,255), (34,211,238,255)] if hat == 'fiesta' else [(34,211,238,255), (244,114,182,255), (245,197,66,255), (52,211,153,255)]
        d.polygon([(196,150+bob), (256,42+bob), (316,150+bob)], fill=cols[0])
        for i in range(3):
            f0 = 0.30 + i*0.22; f1 = f0 + 0.13
            x0 = 256-(60*(1-f0)); x1 = 256+(60*(1-f0)); x2 = 256+(60*(1-f1)); x3 = 256-(60*(1-f1))
            y0 = 150-108*f0; y1 = 150-108*f1
            d.polygon([(x0,y0+bob), (x1,y0+bob), (x2,y1+bob), (x3,y1+bob)], fill=cols[(i+1) % 4])
        d.ellipse([232, 18+bob, 280, 66+bob], fill=(245, 197, 66, 255))
        d.rounded_rectangle([186, 142+bob, 326, 168+bob], radius=12, fill=(245, 245, 245, 255))
    elif hat == 'corazones':
        d.arc([150, 90+bob, 362, 220+bob], start=180, end=360, fill=(245, 197, 66, 255), width=7)
        for (x, y, s, c) in [(200, 105, 62, (232,72,110,255)), (256, 82, 80, (214,40,80,255)), (312, 108, 56, (244,114,182,255))]:
            d.polygon(heart_pts(x, y+bob, s), fill=c)
    elif hat == 'peru':
        # Chullo rojiblanco con orejeras, franja blanca y pompón
        d.pieslice([150, 55+bob, 362, 215+bob], start=180, end=360, fill=(200, 30, 45, 255))
        d.rounded_rectangle([150, 150+bob, 186, 228+bob], radius=14, fill=(200, 30, 45, 255))
        d.rounded_rectangle([326, 150+bob, 362, 228+bob], radius=14, fill=(200, 30, 45, 255))
        d.rectangle([150, 214+bob, 186, 228+bob], fill=(245, 245, 245, 255))
        d.rectangle([326, 214+bob, 362, 228+bob], fill=(245, 245, 245, 255))
        d.rectangle([148, now := 132+bob, 364, 150+bob], fill=(245, 245, 245, 255))
        for dx, dy in [(-38, -22), (0, -30), (38, -22), (-58, -6), (58, -6)]:
            d.ellipse([256 + dx - 5, 120 + dy + bob, 256 + dx + 5, 130 + dy + bob], fill=(245, 245, 245, 255))
        d.ellipse([242, 40+bob, 270, 68+bob], fill=(245, 245, 245, 255))
    elif hat == 'flores':
        cols = [(244,114,182,255), (250,204,92,255), (248,248,250,255), (192,132,252,255), (251,146,60,255)]
        for i in range(6):
            a = math.radians(195 + i*30)
            cx = 256+math.cos(a)*118; cy = 175+math.sin(a)*62+bob
            for kk in range(5):
                pa = a + kk*2*math.pi/5
                px = cx+math.cos(pa)*26; py = cy+math.sin(pa)*26
                d.ellipse([px-20, py-20, px+20, py+20], fill=cols[i % len(cols)])
            d.ellipse([cx-10, cy-10, cx+10, cy+10], fill=(253, 224, 71, 255))


def _wolf_frame(hat, t01, blink):
    im = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    bob = int(round(5*math.sin(2*math.pi*t01)))
    wag = math.sin(2*math.pi*t01*2)
    if hat == 'conejo':
        main_c, dark_c, light_c, belly_c, foot_c, muzzle_c = (125, 148, 190, 255), (110, 130, 165, 255), (150, 175, 210, 255), (219, 228, 242, 255), (90, 110, 150, 255), (232, 238, 247, 255)
    else:
        main_c, dark_c, light_c, belly_c, foot_c, muzzle_c = (125, 148, 190, 255), (110, 130, 165, 255), (150, 175, 210, 255), (219, 228, 242, 255), (90, 110, 150, 255), (232, 238, 247, 255)
    # cola (detras, derecha) con meneo
    ca, sa = math.cos(wag*0.18), math.sin(wag*0.18)
    tp = []
    for (x, y) in [(330,430), (400,400), (430,330), (405,320), (355,385), (330,415)]:
        tp.append((335+(x-335)*ca-(y-425)*sa, 425+(x-335)*sa+(y-425)*ca+bob))
    d.polygon(tp, fill=dark_c)
    d.polygon([(360,390+bob), (430,330+bob), (405,320+bob), (355,385+bob)], fill=light_c)
    # cuerpo sentado
    d.ellipse([140, 330+bob, 372, 505+bob], fill=main_c)
    d.ellipse([195, 365+bob, 317, 495+bob], fill=belly_c)
    d.rounded_rectangle([205, 430+bob, 235, 495+bob], radius=14, fill=dark_c)
    d.rounded_rectangle([277, 430+bob, 307, 495+bob], radius=14, fill=dark_c)
    d.ellipse([190, 478+bob, 250, 505+bob], fill=foot_c)
    d.ellipse([262, 478+bob, 322, 505+bob], fill=foot_c)
    d.ellipse([128, 452+bob, 205, 500+bob], fill=dark_c)
    d.ellipse([307, 452+bob, 384, 500+bob], fill=dark_c)
    # cabeza
    hx, hy = 256, 235+bob
    d.polygon([(175,175+bob), (195,85+bob), (240,160+bob)], fill=dark_c)
    d.polygon([(337,175+bob), (317,85+bob), (272,160+bob)], fill=dark_c)
    inner_ear = (249, 168, 200, 255) if hat != 'conejo' else (70, 92, 128, 255)
    d.polygon([(190,160+bob), (200,105+bob), (225,150+bob)], fill=inner_ear)
    d.polygon([(322,160+bob), (312,105+bob), (287,150+bob)], fill=inner_ear)
    d.ellipse([hx-108, hy-98, hx+108, hy+98], fill=main_c)
    d.ellipse([hx-95, hy+10, hx-30, hy+80], fill=light_c)
    d.ellipse([hx+30, hy+10, hx+95, hy+80], fill=light_c)
    d.ellipse([hx-52, hy+28, hx+52, hy+92], fill=muzzle_c)
    d.ellipse([hx-17, hy+30, hx+17, hy+52], fill=(34, 44, 66, 255))
    d.arc([hx-26, hy+48, hx+26, hy+84], start=15, end=165, fill=(34, 44, 66, 255), width=5)
    for ex in (hx-42, hx+42):
        if blink:
            d.line([(ex-13, hy-8+bob), (ex+13, hy-8+bob)], fill=(30, 50, 80, 255), width=6)
        else:
            d.ellipse([ex-14, hy-22+bob, ex+14, hy+12+bob], fill=(34, 211, 238, 255))
            d.ellipse([ex-5, hy-14+bob, ex+4, hy-5+bob], fill=(255, 255, 255, 255))
    d.line([(hx-88, hy+38+bob), (hx-68, hy+38+bob)], fill=(34, 211, 238, 255), width=5)
    d.line([(hx+68, hy+38+bob), (hx+88, hy+38+bob)], fill=(34, 211, 238, 255), width=5)
    d.arc([hx-62, hy+78+bob, hx+62, hy+130+bob], start=15, end=165, fill=(30, 41, 59, 255), width=12)
    d.ellipse([hx-11, hy+92+bob, hx+11, hy+114+bob], fill=(34, 211, 238, 255))
    _draw_hat(d, hat, bob)
    if hat == 'conejo':
        ex, ey = 358, 462 + bob
        d.ellipse([ex - 27, ey - 34, ex + 27, ey + 34], fill=(168, 230, 190, 255), outline=(90, 160, 110, 255), width=2)
        for dy, col in ((-18, (255, 143, 179, 255)), (-6, (255, 209, 102, 255)), (6, (255, 143, 179, 255)), (18, (255, 209, 102, 255))):
            halfw = 20 if abs(dy) > 12 else 24
            d.line([(ex - halfw, ey + dy), (ex + halfw, ey + dy)], fill=col, width=7)
        for dx, dy in ((-13, 0), (0, -12), (13, 0), (-6, 12), (8, 13)):
            d.ellipse([ex + dx - 4, ey + dy - 4, ex + dx + 4, ey + dy + 4], fill=(255, 209, 102, 255))
        d.ellipse([ex - 16, ey - 22, ex - 4, ey - 10], fill=(255, 255, 255, 200))
    if hat == 'peru':
        cx2, cy2 = 188, 362 + bob
        d.polygon([(cx2 - 10, cy2 + 10), (cx2 - 2, cy2 + 10), (cx2 - 6, cy2 + 30)], fill=(200, 30, 45, 255))
        d.polygon([(cx2 + 2, cy2 + 10), (cx2 + 10, cy2 + 10), (cx2 + 6, cy2 + 30)], fill=(200, 30, 45, 255))
        d.ellipse([cx2 - 16, cy2 - 16, cx2 + 16, cy2 + 16], fill=(214, 40, 40, 255))
        d.ellipse([cx2 - 10, cy2 - 10, cx2 + 10, cy2 + 10], fill=(245, 245, 245, 255))
        d.ellipse([cx2 - 5, cy2 - 5, cx2 + 5, cy2 + 5], fill=(214, 40, 40, 255))
    return im


def draw_mascots():
    out_dir = ROOT / 'assets' / 'festive' / 'mascot'
    out_dir.mkdir(parents=True, exist_ok=True)
    variants = {
        'navidad': 'santa', 'halloween': 'bruja', 'pascua': 'conejo', 'anonuevo': 'fiesta',
        'sanvalentin': 'corazones', 'fiestaspatrias': 'peru', 'primavera': 'flores', 'cumpleanos': 'cumple',
    }
    for cel, hat in variants.items():
        frames = []
        for f in range(24):
            fr = _wolf_frame(hat, f/24, f in (17, 18)).resize((384, 384), Image.LANCZOS)
            frames.append(fr)
        path = out_dir / f'galaxito-{cel}.gif'
        frames[0].save(path, save_all=True, append_images=frames[1:], duration=90, loop=0, disposal=2, optimize=True)
        print('mascota', cel, hat, path.stat().st_size, 'bytes')


if __name__ == '__main__':
    # Gorritos festivos eliminados permanentemente: no se regeneran.
    draw_mascots()
    draw_backgrounds()
    draw_sounds()
    print('LISTO assets festivos en', ROOT / 'assets' / 'festive')
