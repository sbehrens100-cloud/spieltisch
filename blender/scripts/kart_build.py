"""Phase 2: Referenz-Kart in Blender ausmodellieren (auf Basis des Garage-Karts).
- Karosserie: Bevel + weiche Kantenwinkel (rundere, organischere Formen)
- Räder komplett neu: Reifenprofil (Umfangsrillen + Profilblöcke + Seitenwandwulst), Felge mit Speichen, Nabe, Radmuttern, Bremsscheibe + Sattel
- Sichtbare Federung (Schraubenfeder + Dämpfer je Rad), Auspuffanlage mit Chrom-Endrohren (am ExhaustSocket), Motorblock mit Ansaugung, Heckspoiler (Carbon) mit Endplatten
- Materialien nach Namenspräfix (tyre_/lacquer_/metal_/carbon_/leather_/lamp_), das Spiel weist RenderStudio-PBR zu
Aufruf: python3 blender/scripts/kart_build.py <in.glb> <out.glb> [out.blend] [preview.png]"""
import sys, os, math, bpy, bmesh
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(__file__))
import common
args = common.argv_after_dashes(); src, dst = args[0], args[1]
common.reset(); common.import_glb(src)
sc = bpy.context.scene
root = bpy.data.objects['KartRoot']

def mat(name, rgb, metal=0, rough=.5, emissive=None):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    if emissive: b.inputs['Emission Color'].default_value = (*emissive, 1); b.inputs['Emission Strength'].default_value = 2
    return m
M_TYRE = mat('tyre_1a1b1e', (.08, .085, .1), 0, .8)
M_RIM = mat('metal_d4e1f4', (.83, .88, .96), .9, .25)
M_DARK = mat('metal_293045', (.16, .19, .27), .8, .35)
M_ACC = mat('lacquer_ff7214', (1, .45, .08), .28, .22)
M_CARBON = mat('carbon_202326', (.12, .13, .15), .3, .4)
M_CHROME = mat('metal_f0f0f0', (.95, .95, .95), 1, .12)
M_SEAT = mat('leather_282239', (.16, .13, .22), 0, .7)
M_DISC = mat('metal_55585c', (.33, .35, .36), .85, .45)
M_SPRING = mat('metal_ffcf3a', (1, .8, .22), .75, .35)

def link(o, parent=root):
    sc.collection.objects.link(o); o.parent = parent; return o
def new_mesh(name, bm, material, parent=root):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(material)
    for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new(name, me), parent)
def select(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def apply_mods(o):
    select(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def smooth_angle(o, deg=35):
    select(o)
    for p in o.data.polygons: p.use_smooth = True
    try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(deg))
    except Exception: pass

# ---------- 1. Karosserie: Kanten runden ----------
for name in ['Chassis', 'Cockpit']:
    o = bpy.data.objects[name]
    if name == 'Cockpit':
        for i, m in enumerate(o.data.materials):
            if m and m.name.startswith('tyre_'): o.data.materials[i] = M_SEAT  # Sitzflächen → Leder
    select(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=0.0008); bpy.ops.object.mode_set(mode='OBJECT')
    b = o.modifiers.new('bevel', 'BEVEL'); b.width = .012; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(42); b.use_clamp_overlap = True
    apply_mods(o); smooth_angle(o, 38)

# ---------- 2. Räder ----------
def tyre(radius, width, name, parent):
    # Querschnittsprofil (r, z-Breite) mit Rillen, um die Y-Achse (Radachse = X) gedreht: wir bauen um Z und drehen danach
    r_in = radius * .66; w = width / 2
    prof = []
    # Seitenwand innen → Lauffläche → Seitenwand außen (Punkte im (r, x) Profil)
    side = [(r_in, -w * .9), (radius * .82, -w), (radius * .95, -w * .96), (radius * .985, -w * .80)]
    tread = []
    n_g = 4
    for i in range(n_g * 2 + 1):
        t = i / (n_g * 2); x = -w * .78 + t * (w * .78 * 2)
        tread.append((radius if i % 2 == 0 else radius * .965, x))
    prof = side + tread + [(radius * .985, w * .80), (radius * .95, w * .96), (radius * .82, w), (r_in, w * .9)]
    bm = bmesh.new(); steps = 56
    rings = []
    for i in range(steps):
        a = i / steps * 2 * math.pi; ca, sa = math.cos(a), math.sin(a)
        ring = [bm.verts.new((x, r * ca, r * sa)) for (r, x) in prof]; rings.append(ring)
    for i in range(steps):
        r0, r1 = rings[i], rings[(i + 1) % steps]
        for j in range(len(prof) - 1):
            bm.faces.new((r0[j], r1[j], r1[j + 1], r0[j + 1]))
    bm.normal_update()
    o = new_mesh(name + '_tyre', bm, M_TYRE, parent)
    # Profilblöcke quer (angeordnet um die Achse)
    bb = bmesh.new(); blocks = 28
    for i in range(blocks):
        a = i / blocks * 2 * math.pi
        for k in (-1, 1):
            x0 = k * w * .12; x1 = k * w * .62
            bmesh.ops.create_cube(bb, size=1.0)
    # (Blöcke per Matrix setzen)
    bb.free()
    bb = bmesh.new()
    for i in range(blocks):
        a = i / blocks * 2 * math.pi
        for k in (-1, 1):
            geom = bmesh.ops.create_cube(bb, size=1.0)['verts']
            mtx = Matrix.Rotation(a, 4, 'X') @ Matrix.Translation((k * w * .38, radius * .985, 0)) @ Matrix.Diagonal((w * .44, radius * .035, radius * .11, 1)) @ Matrix.Rotation(k * .35, 4, 'Y')
            bmesh.ops.transform(bb, matrix=mtx, verts=geom)
    new_mesh(name + '_tread', bb, M_TYRE, parent)
    return o

def rim(radius, width, name, parent, inner=False):
    r = radius * .64; d = width * .72
    # Felgenhorn: offener Ring (außen) + Felgenbett als tiefer liegende Scheibe – Speichen bleiben sichtbar
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=40, radius1=r, radius2=r, depth=d)
    lip = bmesh.ops.create_cone(bm, cap_ends=False, segments=40, radius1=r * .9, radius2=r * .9, depth=d)['verts']
    bmesh.ops.transform(bm, matrix=Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=bm.verts[:])  # Zylinderachse → X
    outer_sign = -1 if inner else 1
    bm2 = bmesh.new(); bmesh.ops.create_cone(bm2, cap_ends=True, segments=40, radius1=r * .9, radius2=r * .9, depth=d * .12)
    bmesh.ops.transform(bm2, matrix=Matrix.Translation((-outer_sign * d * .2, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=bm2.verts[:])
    o = new_mesh(name + '_rim', bm, M_RIM, parent); o2 = new_mesh(name + '_rimbed', bm2, M_DARK, parent)
    # 6 Speichen + Nabe + 5 Radmuttern (außen)
    sb = bmesh.new(); outer = 1 if not inner else -1
    for i in range(5):
        a = i / 5 * 2 * math.pi
        for k in (-1, 1):
            geom = bmesh.ops.create_cube(sb, size=1.0)['verts']
            mtx = Matrix.Translation((outer * d * .08, 0, 0)) @ Matrix.Rotation(a + k * .16, 4, 'X') @ Matrix.Translation((0, r * .52, 0)) @ Matrix.Diagonal((width * .08, r * .88, r * .09, 1))
            bmesh.ops.transform(sb, matrix=mtx, verts=geom)
    hub = bmesh.ops.create_cone(sb, cap_ends=True, segments=24, radius1=r * .30, radius2=r * .26, depth=width * .12)['verts']
    bmesh.ops.transform(sb, matrix=Matrix.Translation((outer * d * .16, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=hub)
    new_mesh(name + '_spokes', sb, M_RIM, parent)
    nb = bmesh.new()
    for i in range(5):
        a = i / 5 * 2 * math.pi
        geom = bmesh.ops.create_cone(nb, cap_ends=True, segments=6, radius1=r * .06, radius2=r * .06, depth=width * .06)['verts']
        bmesh.ops.transform(nb, matrix=Matrix.Translation((outer * d * .22, math.cos(a) * r * .18, math.sin(a) * r * .18)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=geom)
    new_mesh(name + '_nuts', nb, M_DARK, parent)
    # Bremsscheibe + Sattel (innen)
    db = bmesh.new(); g = bmesh.ops.create_cone(db, cap_ends=True, segments=40, radius1=r * .78, radius2=r * .78, depth=width * .04)['verts']
    bmesh.ops.transform(db, matrix=Matrix.Translation((-outer * width * .12, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=g)
    new_mesh(name + '_disc', db, M_DISC, parent)
    cb = bmesh.new(); g = bmesh.ops.create_cube(cb, size=1.0)['verts']
    bmesh.ops.transform(cb, matrix=Matrix.Translation((-outer * width * .12, -r * .55, r * .35)) @ Matrix.Diagonal((width * .12, r * .3, r * .42, 1)), verts=g)
    new_mesh(name + '_caliper', cb, M_ACC, parent)

wheel_specs = {'Wheel_FL': (-0.83, 0.82, 0.395, 0.49, True), 'Wheel_FR': (0.83, 0.82, 0.395, 0.49, False),
               'Wheel_RL': (-0.83, -0.82, 0.43, 0.57, True), 'Wheel_RR': (0.83, -0.82, 0.43, 0.57, False)}
for name, (x, y, rad, wid, inner) in wheel_specs.items():
    old = bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old, do_unlink=True)
    w = link(bpy.data.objects.new(name, None)); w.location = (x, y, rad)
    tyre(rad, wid, name, w); rim(rad, wid, name, w, inner)
    # Federbein: Schraubenfeder (Helix) + Dämpferrohr von der Radnabe schräg zum Chassis
    top = Vector((x * .55, y * .92, rad + .42)); bot = Vector((x * .2 * (1 if x > 0 else -1) * 0 + (x - (x * .25)), y, rad + .05))
    axis = top - bot; L = axis.length; mid = (top + bot) / 2
    # Dämpfer
    dmp = bmesh.new(); g = bmesh.ops.create_cone(dmp, cap_ends=True, segments=16, radius1=.028, radius2=.028, depth=L * .55)['verts']
    rot = Vector((0, 0, 1)).rotation_difference(axis.normalized()).to_matrix().to_4x4()
    bmesh.ops.transform(dmp, matrix=Matrix.Translation(mid - axis * .2) @ rot, verts=g)
    g = bmesh.ops.create_cone(dmp, cap_ends=True, segments=16, radius1=.016, radius2=.016, depth=L * .5)['verts']
    bmesh.ops.transform(dmp, matrix=Matrix.Translation(mid + axis * .22) @ rot, verts=g)
    new_mesh(name + '_damper', dmp, M_DARK, root)
    # Feder: Helix als Rohr
    hb = bmesh.new(); turns = 6; segs = 12; R = .062; prev = None; ringsv = []
    for i in range(turns * segs + 1):
        t = i / (turns * segs); a = t * turns * 2 * math.pi
        c = Vector((math.cos(a) * R, math.sin(a) * R, (t - .5) * L * .72))
        tangent = Vector((-math.sin(a) * R, math.cos(a) * R, L * .72 / (turns * 2 * math.pi))).normalized()
        n1 = tangent.cross(Vector((0, 0, 1))).normalized(); n2 = tangent.cross(n1).normalized()
        ring = [hb.verts.new(c + (n1 * math.cos(b) + n2 * math.sin(b)) * .011) for b in [k / 6 * 2 * math.pi for k in range(6)]]
        ringsv.append(ring)
    for i in range(len(ringsv) - 1):
        for j in range(6): hb.faces.new((ringsv[i][j], ringsv[i + 1][j], ringsv[i + 1][(j + 1) % 6], ringsv[i][(j + 1) % 6]))
    bmesh.ops.transform(hb, matrix=Matrix.Translation(mid) @ rot, verts=hb.verts[:])
    new_mesh(name + '_spring', hb, M_SPRING, root)

# ---------- 3. Auspuff: zwei Rohre vom Motor zu den Exhaust-Sockets, Chrom-Endrohr ----------
for sock in ['ExhaustSocket_L', 'ExhaustSocket_R']:
    e = bpy.data.objects[sock]; p = e.matrix_world.translation.copy()
    ex = p.x * 1.7; ez = p.z - .14; start = Vector((p.x * .5, -.55, .55))
    pts = [start, Vector((ex * .9, -.95, .45)), Vector((ex, p.y + .02, ez)), Vector((ex, p.y - .14, ez))]
    cu = bpy.data.curves.new(sock + '_pipecurve', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .022; cu.bevel_resolution = 4; cu.resolution_u = 8
    spl = cu.splines.new('BEZIER'); spl.bezier_points.add(len(pts) - 1)
    for i, pt in enumerate(pts): bp = spl.bezier_points[i]; bp.co = pt; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    co = link(bpy.data.objects.new(sock + '_pipe', cu)); co.data.materials.append(M_DARK)
    select(co); bpy.ops.object.convert(target='MESH'); smooth_angle(co, 60)
    tb = bmesh.new(); g = bmesh.ops.create_cone(tb, cap_ends=False, segments=20, radius1=.03, radius2=.036, depth=.12)['verts']
    bmesh.ops.transform(tb, matrix=Matrix.Translation((ex, p.y - .12, ez)) @ Matrix.Rotation(math.pi / 2, 4, 'X'), verts=g)
    new_mesh(sock + '_tip', tb, M_CHROME, root)

# ---------- 4. Motorblock hinter dem Sitz: Zylinderkopf, Luftfilter, Ansaugrohre ----------
eb = bmesh.new(); g = bmesh.ops.create_cube(eb, size=1.0)['verts']
bmesh.ops.transform(eb, matrix=Matrix.Translation((0, -.92, .66)) @ Matrix.Diagonal((.46, .34, .26, 1)), verts=g)
for i in range(4):
    g = bmesh.ops.create_cone(eb, cap_ends=True, segments=16, radius1=.05, radius2=.05, depth=.12)['verts']
    bmesh.ops.transform(eb, matrix=Matrix.Translation((-.15 + i * .1, -.92, .85)), verts=g)
eng = new_mesh('Engine', eb, M_DARK, root)
bv = eng.modifiers.new('bevel', 'BEVEL'); bv.width = .01; bv.segments = 2; apply_mods(eng); smooth_angle(eng, 40)
fb = bmesh.new(); g = bmesh.ops.create_cone(fb, cap_ends=True, segments=24, radius1=.11, radius2=.11, depth=.1)['verts']
bmesh.ops.transform(fb, matrix=Matrix.Translation((.3, -.85, .92)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'), verts=g)
new_mesh('AirFilter', fb, M_ACC, root)

# ---------- 5. Heckspoiler (Carbon) mit Endplatten und Streben ----------
sb = bmesh.new()
g = bmesh.ops.create_cube(sb, size=1.0)['verts']; bmesh.ops.transform(sb, matrix=Matrix.Translation((0, -1.22, 1.02)) @ Matrix.Diagonal((1.3, .3, .035, 1)) @ Matrix.Rotation(math.radians(-8), 4, 'X'), verts=g)
for sx in (-1, 1):
    g = bmesh.ops.create_cube(sb, size=1.0)['verts']; bmesh.ops.transform(sb, matrix=Matrix.Translation((sx * .66, -1.22, 1.0)) @ Matrix.Diagonal((.03, .36, .22, 1)), verts=g)
    g = bmesh.ops.create_cube(sb, size=1.0)['verts']; bmesh.ops.transform(sb, matrix=Matrix.Translation((sx * .38, -1.18, .82)) @ Matrix.Diagonal((.04, .06, .36, 1)) @ Matrix.Rotation(math.radians(12), 4, 'X'), verts=g)
spo = new_mesh('Spoiler', sb, M_CARBON, root)
bv = spo.modifiers.new('bevel', 'BEVEL'); bv.width = .008; bv.segments = 2; apply_mods(spo); smooth_angle(spo, 40)

# ---------- 6. UVs (Würfelprojektion, Weltmaßstab) + Mini-Textur, damit gltfpack die UVs behält ----------
for o in [o for o in bpy.data.objects if o.type == 'MESH']:
    select(o)
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.cube_project(cube_size=.35, correct_aspect=True, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
img = bpy.data.images.new('uvkeep', 4, 4); img.pixels[:] = [1.0] * 64; img.pack()
for m in bpy.data.materials:
    if not m.use_nodes: continue
    nt = m.node_tree; b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not b or b.inputs['Base Color'].is_linked: continue
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img; mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = 1
    mix.inputs[6].default_value = b.inputs['Base Color'].default_value[:]; nt.links.new(tex.outputs['Color'], mix.inputs[7]); nt.links.new(mix.outputs[2], b.inputs['Base Color'])

tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == 'MESH')
if len(args) > 2 and args[2].endswith('.blend'): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args[2]))
size = common.export_glb(dst, pack=True)
print('KART', os.path.basename(dst), 'Dreiecke', tris, 'Bytes', size, 'Objekte', len([o for o in bpy.data.objects if o.type == 'MESH']))
if len(args) > 3:
    common.render(args[3], samples=48, size=(960, 540), cam_pos=(3.2, 3.4, 1.6), look_at=(0, 0, .55))
    common.render(args[3].replace('.png', '_rear.png'), samples=48, size=(960, 540), cam_pos=(2.8, -3.4, 1.3), look_at=(0, -.3, .5))
