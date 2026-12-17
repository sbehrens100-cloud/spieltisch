"""Dreiecke reduzieren (Decimate/Collapse, UVs bleiben), Normalen neu berechnen, als GLB exportieren.
Aufruf: python3 blender/scripts/decimate_glb.py <in.glb> <out.glb> <ziel_dreiecke> [min_ratio=0.08]"""
import sys, os, bpy, math
sys.path.insert(0, os.path.dirname(__file__))
import common
a = common.argv_after_dashes(); src, dst, target = a[0], a[1], int(a[2]); min_ratio = float(a[3]) if len(a) > 3 else .08
import re; only = re.compile(a[4], re.I) if len(a) > 4 else None  # nur Objekte/Materialien, die passen, dezimieren
common.reset(); meshes = common.import_glb(src)
sel = [o for o in meshes if not only or only.search(o.name) or any(only.search(m.name) for m in o.data.materials if m)]
tris = {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in sel}; total = sum(tris.values())
ratio = max(min_ratio, min(1.0, target / max(1, total)))
for o in sel:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if ratio < .999:
        m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = ratio; m.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier='dec')
    # Null-Normalen/Spitzen beseitigen: Normalen aus der Geometrie neu, weich mit Kantenwinkel
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.mesh.remove_doubles(threshold=0.0005); bpy.ops.object.mode_set(mode='OBJECT')
    for p in o.data.polygons: p.use_smooth = True
    try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50))
    except Exception: pass
after = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes)
size = common.export_glb(dst, pack=True)
print(f'DECIMATE {os.path.basename(src)}: {total} -> {after} Dreiecke (ratio {ratio:.2f}), {size} Bytes')
