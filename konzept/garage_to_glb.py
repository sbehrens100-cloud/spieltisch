#!/usr/bin/env python3
"""Turbo-Tails-Garage → Spieltisch-Kart-GLB.

Eingabe: JSON-Export eines prozeduralen Garage-Fahrzeugs (Gruppen Chassis/Cockpit/Front_L/… mit
Meshes je Material; erzeugt per Playwright aus Turbo-Tails-3D-Garage.html, siehe PROJECT_STATE.md).
Ausgabe: GLB nach ASSET-SPEC.md – Front −Z, Y hoch, Maßstab wie blitz.glb, Knoten KartRoot, Chassis,
Cockpit, Wheel_FL/FR/RL/RR, DriverSeat, ExhaustSocket_L/R, AttackSocket_*, ShieldSocket,
UltimateSocket, CameraTarget. Materialien PBR (Farbe, Metall, Rauigkeit, Emission, Transparenz).

Aufruf: python3 -I garage_to_glb.py tt_1.json hai.glb 0.72
"""
import json, sys, struct, numpy as np

src, dst, scale = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else .72
d = json.load(open(src))
ROT = np.array([[-1, 0, 0], [0, 1, 0], [0, 0, -1]], float) * scale  # π um Y (Front +Z → −Z) + Maßstab

# ---- glTF-Puffer ----
buf = bytearray(); views = []; accs = []; meshes = []; mats = []; nodes = []; mat_index = {}
def add_view(data, target):
    while len(buf) % 4: buf.append(0)
    views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": len(data), "target": target}); buf.extend(data); return len(views) - 1
def add_acc(arr, ctype, atype, target, minmax=False):
    v = add_view(arr.tobytes(), target); a = {"bufferView": v, "componentType": ctype, "count": len(arr), "type": atype}
    if minmax: a["min"] = arr.min(0).tolist(); a["max"] = arr.max(0).tolist()
    accs.append(a); return len(accs) - 1
def material(m):
    key = json.dumps(m, sort_keys=True)
    if key in mat_index: return mat_index[key]
    c = m["color"]; rgb = [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]
    kind = m["name"].split("_")[-1]
    name = {"p": "lacquer", "g": "metal", "s": "frame", "t": "tyre", "l": "lamp", "f": "glass", "w": "wax"}.get(kind, kind) + "_%06x" % c
    g = {"name": name, "pbrMetallicRoughness": {"baseColorFactor": rgb + [m["opacity"] if m["transparent"] else 1.0], "metallicFactor": float(m["metalness"]), "roughnessFactor": float(m["roughness"])}}
    if m["emissiveIntensity"] > 0 and m["emissive"]:
        e = m["emissive"]; g["emissiveFactor"] = [min(1, ((e >> 16) & 255) / 255 * m["emissiveIntensity"]), min(1, ((e >> 8) & 255) / 255 * m["emissiveIntensity"]), min(1, (e & 255) / 255 * m["emissiveIntensity"])]
    if m["transparent"]: g["alphaMode"] = "BLEND"; g["doubleSided"] = True
    mats.append(g); mat_index[key] = len(mats) - 1; return mat_index[key]
def weld(pos, nor):
    """Gleiche Position+Normale zusammenlegen → indizierte Geometrie."""
    key = np.round(np.hstack([pos, nor]), 4)
    _, idx, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return pos[idx], nor[idx], inv.astype(np.uint32).reshape(-1)
def add_mesh(name, mlist, xform):
    prims = []
    for m in mlist:
        pos = np.array(m["pos"], np.float32).reshape(-1, 3); nor = np.array(m["nor"], np.float32).reshape(-1, 3) if m["nor"] else None
        if m["idx"]: ii = np.array(m["idx"], np.uint32); pos = pos[ii]; nor = nor[ii] if nor is not None else None
        pos = pos @ xform.T; nor = (nor * np.sign(np.diag(xform))).astype(np.float32) if nor is not None else None
        if nor is None:
            tri = pos.reshape(-1, 3, 3); n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; nor = np.repeat(n, 3, 0).astype(np.float32)
        # Spiegelung durch ROT (det<0 nach x,z-Negation? nein: det=+1) – Dreiecksreihenfolge bleibt
        pos, nor, ind = weld(pos.astype(np.float32), nor.astype(np.float32))
        prims.append({"attributes": {"POSITION": add_acc(pos, 5126, "VEC3", 34962, True), "NORMAL": add_acc(nor, 5126, "VEC3", 34962)}, "indices": add_acc(ind, 5125, "SCALAR", 34963), "material": material(m["mat"])})
    meshes.append({"name": name, "primitives": prims}); return len(meshes) - 1
def node(name, children=None, mesh=None, t=None):
    n = {"name": name}
    if children: n["children"] = children
    if mesh is not None: n["mesh"] = mesh
    if t is not None: n["translation"] = [float(x) for x in t]
    nodes.append(n); return len(nodes) - 1

WHEEL = {"Front_L": "Wheel_FL", "Front_R": "Wheel_FR", "Rear_L": "Wheel_RL", "Rear_R": "Wheel_RR"}
kids = []
for g in d["groups"]:
    gp = np.array(g["pos"]) @ ROT.T
    if g["name"] in WHEEL:
        mi = add_mesh(WHEEL[g["name"]] + "_mesh", g["meshes"], ROT)          # Radgeometrie relativ zur Achse
        kids.append(node(WHEEL[g["name"]], mesh=mi, t=gp))
    else:
        mi = add_mesh(g["name"] + "_mesh", g["meshes"], ROT)
        kids.append(node(g["name"], mesh=mi, t=gp))
# Sockets (GLB-Raum: Front −Z, Heck +Z) – Positionen aus der Garage-Geometrie (Auspuff bei z=−1.83, Sitz bei z=−0.19) skaliert
s = scale
sock = {"DriverSeat": (0, .93 * s, .19 * s), "ExhaustSocket_L": (.349 * s, .578 * s, 1.83 * s), "ExhaustSocket_R": (-.349 * s, .578 * s, 1.83 * s),
        "AttackSocket_Front": (0, .5 * s, -2.0 * s), "AttackSocket_Rear": (0, .5 * s, 1.95 * s), "AttackSocket_L": (-.9 * s, .66 * s, -.85 * s), "AttackSocket_R": (.9 * s, .66 * s, -.85 * s),
        "ShieldSocket": (0, .75, 0), "UltimateSocket": (0, .9, 0), "CameraTarget": (0, 1.05, .25)}
for n, t in sock.items(): kids.append(node(n, t=t))
root = node("KartRoot", children=kids)
gltf = {"asset": {"version": "2.0", "generator": "spieltisch garage_to_glb"}, "scene": 0, "scenes": [{"nodes": [root]}], "nodes": nodes, "meshes": meshes, "materials": mats,
        "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}
js = json.dumps(gltf, separators=(",", ":")).encode()
while len(js) % 4: js += b" "
while len(buf) % 4: buf.append(0)
out = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(buf)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(buf), 0x004E4942) + bytes(buf)
open(dst, "wb").write(out)
tris = sum(accs[p["indices"]]["count"] // 3 for m in meshes for p in m["primitives"])
print(dst, len(out) // 1024, "KB", tris, "Dreiecke", len(mats), "Materialien", len(nodes), "Knoten")
