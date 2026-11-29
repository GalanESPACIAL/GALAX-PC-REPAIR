import json, struct
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "docs" / "Cuerpo_SANARA IA"
src = BASE / "sanara_listo.glb"
data = src.read_bytes()
jlen = struct.unpack_from('<I', data, 12)[0]
j = json.loads(data[20:20+jlen].decode('utf-8','replace'))
bstart = 20 + jlen + 8
buf = data[bstart:]
img = j['images'][0]
bv = j['bufferViews'][img['bufferView']]
off = bv.get('byteOffset', 0); ln = bv['byteLength']
out = BASE / "_texture_preview.jpg"
out.write_bytes(buf[off:off+ln])
print('saved', out, ln, 'bytes')
mesh = j['meshes'][0]
print('primitives:', len(mesh['primitives']))
for i,p in enumerate(mesh['primitives']):
    print(i, p.get('attributes'), 'material', p.get('material'))
print('accessor0 count:', j['accessors'][0].get('count'))
print('bounds min/max:', j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']].get('min'), j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']].get('max'))
print('texture:', j.get('textures'))
print('samplers:', j.get('samplers'))
