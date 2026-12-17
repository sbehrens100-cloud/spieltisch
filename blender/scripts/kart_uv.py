"""Phase 2 (Schritt 1): Garage-Karts bekommen UV-Koordinaten (Würfelprojektion in Weltmaßstab, einheitliche Texeldichte)
und gehärtete Normalen/Bevel an harten Kanten. Materialien bleiben nach Namen erhalten – die PBR-Texturen (RenderStudio)
weist das Spiel zur Laufzeit nach Namenspräfix zu (tyre→Gummi, lacquer→Lack, metal/frame→gebürstetes Metall, Sitz→Leder).
Aufruf: python3 blender/scripts/kart_uv.py <in.glb> <out.glb> [cube_size=0.35] [preview.png]"""
import sys, os, bpy, math
sys.path.insert(0, os.path.dirname(__file__))
import common
args = common.argv_after_dashes()
src, dst = args[0], args[1]
cube = float(args[2]) if len(args) > 2 else 0.35
common.reset(); meshes = common.import_glb(src)
for o in meshes:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cube_project(cube_size=cube, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    # Weiche Schattierung mit Kantenwinkel: runde Flächen glatt, harte Kanten bleiben hart
    for p in o.data.polygons: p.use_smooth = True
    try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    except Exception: pass
# Winzige weiße Textur an alle Materialien hängen, damit gltfpack die (sonst „unbenutzten“) UVs nicht entfernt;
# das Spiel ersetzt die Materialien per Namenspräfix durch RenderStudio-PBR.
img = bpy.data.images.new('uvkeep', 4, 4); img.generated_color = (1, 1, 1, 1); img.pixels[:] = [1.0] * (4 * 4 * 4); img.pack()
for mat in bpy.data.materials:
    if not mat.use_nodes: continue
    nt = mat.node_tree; bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not bsdf or bsdf.inputs['Base Color'].is_linked: continue
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1.0
    mix.inputs[6].default_value = bsdf.inputs['Base Color'].default_value[:]
    nt.links.new(tex.outputs['Color'], mix.inputs[7]); nt.links.new(mix.outputs[2], bsdf.inputs['Base Color'])
print('UV ok:', [(o.name, len(o.data.uv_layers)) for o in meshes])
size = common.export_glb(dst, pack=True)
print('export', dst, size, 'bytes')
if len(args) > 3: common.render(args[3], samples=16, size=(640, 360))
