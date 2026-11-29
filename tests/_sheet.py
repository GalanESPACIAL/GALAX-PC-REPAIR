from PIL import Image, ImageDraw
from pathlib import Path
files = ['_stage_idle.png', '_stage_wave_default.png', '_stage_wave_a.png', '_stage_wave_b.png', '_stage_wave_c.png']
paths = [Path('tests') / f for f in files]
imgs = [Image.open(p).convert('RGB') for p in paths]
w, h = imgs[0].size
scale = 0.55
tw, th = int(w * scale), int(h * scale)
sheet = Image.new('RGB', (tw * 2, (th + 30) * 3), (10, 12, 24))
d = ImageDraw.Draw(sheet)
xs = [0, tw]
ys = [0, th + 30, 2 * (th + 30)]
for i, (name, im) in enumerate(zip(files, imgs)):
    r, c = divmod(i, 2)
    sheet.paste(im.resize((tw, th)), (xs[c], ys[r] + 30))
    d.text((xs[c] + 8, ys[r] + 8), name.replace('_stage_', '').replace('.png', ''), fill=(200, 230, 255))
sheet.save('tests/_stage_sheet.png')
print(sheet.size)
