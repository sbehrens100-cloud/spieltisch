#!/usr/bin/env python3
"""Verkleinert die eingebetteten Texturen einer GLB (JPEG neu kodiert, max. Kantenlänge).
Geometrie bleibt unverändert. Aufruf: glb_shrink_textures.py in.glb out.glb [maxEdge=1024] [quality=78]"""
import sys, struct, json, io
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
MAX = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
Q = int(sys.argv[4]) if len(sys.argv) > 4 else 78
WEBP = len(sys.argv) > 5 and sys.argv[5] == "webp"  # Texturen als WebP (EXT_texture_webp, three r160 liest das); Alpha bleibt erhalten

d = open(src, 'rb').read()
assert d[:4] == b'glTF'
jl = struct.unpack('<I', d[12:16])[0]
j = json.loads(d[20:20 + jl])
boff = 20 + jl
bl = struct.unpack('<I', d[boff:boff + 4])[0]
bin_ = d[boff + 8:boff + 8 + bl]

# jede bufferView als eigenen Block neu packen
blocks = []
for i, bv in enumerate(j['bufferViews']):
    blocks.append(bytearray(bin_[bv['byteOffset']:bv['byteOffset'] + bv['byteLength']]))

for im in j.get('images', []):
    bvi = im['bufferView']
    img = Image.open(io.BytesIO(bytes(blocks[bvi])))
    w, h = img.size
    s = min(1.0, MAX / max(w, h))
    if s < 1:
        img = img.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    out = io.BytesIO()
    if WEBP:
        img.save(out, 'WEBP', quality=Q, method=6)
        im['mimeType'] = 'image/webp'
    else:
        img.convert('RGB').save(out, 'JPEG', quality=Q, optimize=True, progressive=False)
        im['mimeType'] = 'image/jpeg'
    before = len(blocks[bvi])
    blocks[bvi] = bytearray(out.getvalue())
    print(f"{im.get('name', bvi)}: {w}x{h} {before // 1024} KB -> {img.size[0]}x{img.size[1]} {len(blocks[bvi]) // 1024} KB")

# neu zusammensetzen (4-Byte-Ausrichtung)
newbin = bytearray()
for i, bv in enumerate(j['bufferViews']):
    while len(newbin) % 4:
        newbin.append(0)
    bv['byteOffset'] = len(newbin)
    bv['byteLength'] = len(blocks[i])
    newbin += blocks[i]
while len(newbin) % 4:
    newbin.append(0)
j['buffers'][0]['byteLength'] = len(newbin)
if WEBP:
    for t in j.get('textures', []):
        t.setdefault('extensions', {})['EXT_texture_webp'] = {'source': t['source']}
    j['extensionsUsed'] = sorted(set(j.get('extensionsUsed', []) + ['EXT_texture_webp']))
    j['extensionsRequired'] = sorted(set(j.get('extensionsRequired', []) + ['EXT_texture_webp']))
js = json.dumps(j, separators=(',', ':')).encode()
while len(js) % 4:
    js += b' '
total = 12 + 8 + len(js) + 8 + len(newbin)
with open(dst, 'wb') as f:
    f.write(b'glTF' + struct.pack('<II', 2, total))
    f.write(struct.pack('<I', len(js)) + b'JSON' + js)
    f.write(struct.pack('<I', len(newbin)) + b'BIN\x00' + newbin)
print('fertig:', dst, total // 1024, 'KB')
