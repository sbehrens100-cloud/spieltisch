"""Gemeinsame Helfer für die Spieltisch-Blender-Pipeline (läuft in `bpy` als Modul und in `blender -b -P`)."""
import bpy, os, subprocess, shutil, sys

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def import_glb(path):
    bpy.ops.import_scene.gltf(filepath=path)
    return [o for o in bpy.context.scene.objects if o.type == 'MESH']

def stats():
    objs = [o for o in bpy.data.objects if o.type == 'MESH']
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs)
    return {'meshes': len(objs), 'tris': tris, 'materials': [m.name for m in bpy.data.materials], 'images': [(i.name, tuple(i.size)) for i in bpy.data.images]}

def export_glb(path, pack=True, extra_pack_args=()):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True,
                              export_image_format='WEBP', export_jpeg_quality=85, export_animations=True, export_skins=True)
    if pack and shutil.which('gltfpack'):
        tmp = path + '.pack.glb'
        subprocess.run(['gltfpack', '-i', path, '-o', tmp, *extra_pack_args, '-kn', '-km', '-noq'], check=True)
        os.replace(tmp, path)
    return os.path.getsize(path)

def render(path, engine='CYCLES', samples=32, size=(960, 540), cam_pos=(3, -3, 2), cam_rot=(1.1, 0, 0.8), sun=(0.8, 0.3, 0.5), look_at=None, lens=40):
    sc = bpy.context.scene
    cam = bpy.data.objects.new('PipelineCam', bpy.data.cameras.new('pc')); sc.collection.objects.link(cam)
    cam.location = cam_pos; cam.rotation_euler = cam_rot; sc.camera = cam; cam.data.lens = lens
    if look_at is not None:
        from mathutils import Vector
        d = Vector(look_at) - Vector(cam_pos); cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    light = bpy.data.objects.new('PipelineSun', bpy.data.lights.new('ps', 'SUN')); light.data.energy = 3
    sc.collection.objects.link(light); light.rotation_euler = sun
    if not sc.world:
        sc.world = bpy.data.worlds.new('W')
    sc.render.engine = engine
    if engine == 'CYCLES':
        sc.cycles.samples = samples; sc.cycles.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam); bpy.data.objects.remove(light)
    return path

def argv_after_dashes():
    return sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
