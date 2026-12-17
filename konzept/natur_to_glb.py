#!/usr/bin/env python3
"""Naturstudio-Export (JSON aus natur_hook.html) → GLB mit eingebetteten Texturen.
Aufruf: natur_to_glb.py nat_0.json out.glb texdir [maxTex=1024]
Geometrie wird verschweißt (Position+Normale+UV), Texturen als WebP (EXT_texture_webp, three.js r160 liest das)."""
import json, sys, struct, io, os
import numpy as np
from PIL import Image

src, dst, texdir = sys.argv[1], sys.argv[2], sys.argv[3]
MAXT = int(sys.argv[4]) if len(sys.argv) > 4 else 1024
d = json.load(open(src))
buf = bytearray(); views = []; accs = []; meshes = []; mats = []; nodes = []; images = []; textures = []; tex_index = {}; mat_index = {}

def add_view(data, target=None):
    while len(buf) % 4: buf.append(0)
    v = {"buffer": 0, "byteOffset": len(buf), "byteLength": len(data)}
    if target: v["target"] = target
    views.append(v); buf.extend(data); return len(views) - 1
def add_acc(arr, ctype, atype, target, minmax=False):
    v = add_view(arr.tobytes(), target); a = {"bufferView": v, "componentType": ctype, "count": len(arr), "type": atype}
    if minmax: a["min"] = arr.min(0).tolist(); a["max"] = arr.max(0).tolist()
    accs.append(a); return len(accs) - 1
def texture(key):
    if key in tex_index: return tex_index[key]
    im = Image.open(os.path.join(texdir, f"nat_{key}.webp"))
    w, h = im.size; s = min(1.0, MAXT / max(w, h))
    if s < 1: im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    has_a = im.mode == "RGBA" and im.getchannel("A").getextrema()[0] < 255
    out = io.BytesIO(); im.save(out, "WEBP", quality=84, method=6)
    bv = add_view(out.getvalue())
    images.append({"name": key, "mimeType": "image/webp", "bufferView": bv})
    textures.append({"source": len(images) - 1, "extensions": {"EXT_texture_webp": {"source": len(images) - 1}}, "sampler": 0})
    tex_index[key] = (len(textures) - 1, has_a); return tex_index[key]
def material(m):
    key = json.dumps(m, sort_keys=True)
    if key in mat_index: return mat_index[key]
    c = m["color"]; rgb = [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]
    g = {"name": (m["map"] or "farbe"), "pbrMetallicRoughness": {"baseColorFactor": rgb + [1.0], "metallicFactor": float(m["metalness"]), "roughnessFactor": float(m["roughness"])}}
    if m["map"]:
        ti, has_a = texture(m["map"]); g["pbrMetallicRoughness"]["baseColorTexture"] = {"index": ti}
        if m["alphaTest"] > 0: g["alphaMode"] = "MASK"; g["alphaCutoff"] = float(m["alphaTest"])
    if m["side"] == 2: g["doubleSided"] = True
    mats.append(g); mat_index[key] = len(mats) - 1; return mat_index[key]
def weld(pos, nor, uv):
    cols = [pos, nor] + ([uv] if uv is not None else [])
    key = np.round(np.hstack(cols), 4)
    _, idx, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return idx, inv.astype(np.uint32).ravel()

prims = []
for me in d["meshes"]:
    pos = np.array(me["pos"], np.float32).reshape(-1, 3)
    nor = np.array(me["nor"], np.float32).reshape(-1, 3) if me["nor"] else None
    uv = np.array(me["uv"], np.float32).reshape(-1, 2) if me["uv"] else None
    col = np.array(me["col"], np.float32).reshape(-1, 3) if me["col"] else None
    if nor is None:  # Flächennormalen
        v = pos.reshape(-1, 3, 3); n = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); n /= np.maximum(1e-9, np.linalg.norm(n, axis=1))[:, None]; nor = np.repeat(n, 3, axis=0).astype(np.float32)
    if uv is not None: uv = uv.copy(); uv[:, 1] = 1 - uv[:, 1]
    idx, inv = weld(pos, nor, uv)
    attrs = {"POSITION": add_acc(pos[idx], 5126, "VEC3", 34962, True), "NORMAL": add_acc(nor[idx], 5126, "VEC3", 34962)}
    if uv is not None: attrs["TEXCOORD_0"] = add_acc(uv[idx], 5126, "VEC2", 34962)
    if col is not None: attrs["COLOR_0"] = add_acc(col[idx], 5126, "VEC3", 34962)
    p = {"attributes": attrs, "indices": add_acc(inv, 5125, "SCALAR", 34963), "material": material(me["mat"])}
    meshes.append({"name": me["name"], "primitives": [p]})
    nodes.append({"name": me["name"], "mesh": len(meshes) - 1})
root = {"name": d["name"], "children": list(range(len(nodes)))}
nodes.append(root)
j = {"asset": {"version": "2.0", "generator": "Spieltisch natur_to_glb (Naturstudio-Export)"}, "scene": 0, "scenes": [{"nodes": [len(nodes) - 1]}], "nodes": nodes, "meshes": meshes, "materials": mats, "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": 0}],
     "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497}]}
if images: j["images"] = images; j["textures"] = textures; j["extensionsUsed"] = ["EXT_texture_webp"]; j["extensionsRequired"] = ["EXT_texture_webp"]
while len(buf) % 4: buf.append(0)
j["buffers"][0]["byteLength"] = len(buf)
js = json.dumps(j, separators=(",", ":")).encode()
while len(js) % 4: js += b" "
total = 12 + 8 + len(js) + 8 + len(buf)
with open(dst, "wb") as f:
    f.write(b"glTF" + struct.pack("<II", 2, total)); f.write(struct.pack("<I", len(js)) + b"JSON" + js); f.write(struct.pack("<I", len(buf)) + b"BIN\x00" + bytes(buf))
print(dst, total // 1024, "KB", sum(accs[p["primitives"][0]["indices"]]["count"] // 3 for p in meshes), "Dreiecke")
