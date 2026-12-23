import bpy
import bmesh
import math
import os
import shutil

os.makedirs('/workspace/assets/models', exist_ok=True)
os.makedirs('/tmp/vault_tex', exist_ok=True)

# Copy textures to /tmp before loading into Blender
brass_src = '/workspace/assets/textures/brass_brushed.jpg'
wood_src = '/workspace/assets/textures/wood_mahogany.jpg'
brass_tmp = '/tmp/vault_tex/brass_brushed.jpg'
wood_tmp = '/tmp/vault_tex/wood_mahogany.jpg'
shutil.copy2(brass_src, brass_tmp)
shutil.copy2(wood_src, wood_tmp)

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def load_packed_image(path, colorspace='sRGB'):
    img = bpy.data.images.load(path, check_existing=True)
    img.colorspace_settings.name = colorspace
    img.pack()
    return img

def make_material(name, base_color, metallic=0.8, roughness=0.35, emissive=None, emissive_strength=0.0, tex_path=None):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = roughness
    if tex_path:
        tex_node = nt.nodes.new('ShaderNodeTexImage')
        tex_node.image = load_packed_image(tex_path)
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 0.45
        mix.inputs[6].default_value = (*base_color, 1.0)
        nt.links.new(tex_node.outputs['Color'], mix.inputs[7])
        nt.links.new(mix.outputs[2], bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = (*base_color, 1.0)
    if emissive is not None and emissive_strength > 0:
        bsdf.inputs['Emission Color'].default_value = (*emissive, 1.0)
        bsdf.inputs['Emission Strength'].default_value = emissive_strength
    return mat

def ensure_uvs(obj):
    if obj.type != 'MESH':
        return
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.02)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)

def apply_transforms(obj):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    obj.select_set(False)

def add_bevel(obj, width=0.015, segments=2):
    mod = obj.modifiers.new(name='Bevel', type='BEVEL')
    mod.width = width
    mod.segments = segments
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.select_set(False)

def make_gear_mesh(name, outer_r=0.5, inner_r=0.38, hole_r=0.14, thickness=0.12, teeth=8):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    segs = teeth * 4
    top_outer = []
    bot_outer = []
    top_inner = []
    bot_inner = []
    hz = thickness * 0.5
    for i in range(segs):
        ang = (2.0 * math.pi * i) / segs
        phase = i % 4
        r = outer_r if phase in (1, 2) else inner_r
        # Slight taper on tooth tip
        if phase == 1:
            ang += 0.03
        elif phase == 2:
            ang -= 0.03
        x, y = r * math.cos(ang), r * math.sin(ang)
        ix, iy = hole_r * math.cos(ang), hole_r * math.sin(ang)
        top_outer.append(bm.verts.new((x, y, hz)))
        bot_outer.append(bm.verts.new((x, y, -hz)))
        top_inner.append(bm.verts.new((ix, iy, hz)))
        bot_inner.append(bm.verts.new((ix, iy, -hz)))
    for i in range(segs):
        ni = (i + 1) % segs
        bm.faces.new((top_inner[i], top_outer[i], top_outer[ni], top_inner[ni]))
        bm.faces.new((bot_outer[i], bot_inner[i], bot_inner[ni], bot_outer[ni]))
        bm.faces.new((bot_outer[i], bot_outer[ni], top_outer[ni], top_outer[i]))
        bm.faces.new((top_inner[i], top_inner[ni], bot_inner[ni], bot_inner[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj

def export_glb(filepath):
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        export_lights=False,
        export_image_format='WEBP',
        export_image_quality=85,
        export_apply=True
    )

# ---------------------------------------------------------
# 1. BRASS COG (brass_cog.glb)
# ---------------------------------------------------------
def build_brass_cog():
    clear_scene()
    brass = make_material('BrassCog', (0.95, 0.75, 0.35), metallic=0.88, roughness=0.28, tex_path=brass_tmp)
    cog = make_gear_mesh('BrassCogMesh', outer_r=0.5, inner_r=0.37, hole_r=0.14, thickness=0.11, teeth=10)
    cog.data.materials.append(brass)
    # Stand cog vertically? Keep flat on XY with min_z=0 so it grounds cleanly
    cog.location = (0, 0, 0.055)
    apply_transforms(cog)
    ensure_uvs(cog)
    export_glb('/workspace/assets/models/brass_cog.glb')

# ---------------------------------------------------------
# 2. BRASS TONGS (brass_tongs.glb)
# ---------------------------------------------------------
def build_brass_tongs():
    clear_scene()
    brass = make_material('BrassTongs', (0.95, 0.74, 0.32), metallic=0.9, roughness=0.25, tex_path=brass_tmp)
    copper = make_material('CopperGrip', (0.72, 0.38, 0.22), metallic=0.85, roughness=0.35, tex_path=brass_tmp)
    turq = make_material('TurqTip', (0.12, 0.92, 0.82), metallic=0.2, roughness=0.2, emissive=(0.08, 0.92, 0.82), emissive_strength=1.4)

    root = bpy.data.objects.new('TongsRoot', None)
    bpy.context.collection.objects.link(root)

    # Top hinge ring
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.09, depth=0.12, location=(0, 0, 0.95))
    hinge = bpy.context.active_object
    hinge.name = 'TongsHinge'
    hinge.rotation_euler = (math.pi / 2, 0, 0)
    hinge.data.materials.append(copper)
    apply_transforms(hinge)
    ensure_uvs(hinge)
    hinge.parent = root

    # Left & right tong arms pivoted near top
    for side, sgn in [('Left', -1), ('Right', 1)]:
        arm_pivot = bpy.data.objects.new(f'Arm{side}Pivot', None)
        arm_pivot.location = (0, 0, 0.95)
        bpy.context.collection.objects.link(arm_pivot)
        arm_pivot.parent = root

        # Upper shaft
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sgn * 0.16, 0, -0.38))
        shaft = bpy.context.active_object
        shaft.name = f'Shaft{side}'
        shaft.scale = (0.06, 0.08, 0.76)
        shaft.rotation_euler = (0, sgn * 0.22, 0)
        shaft.data.materials.append(brass)
        add_bevel(shaft, 0.01, 2)
        apply_transforms(shaft)
        ensure_uvs(shaft)
        shaft.parent = arm_pivot

        # Lower angled jaw
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sgn * 0.22, 0, -0.82))
        jaw = bpy.context.active_object
        jaw.name = f'Jaw{side}'
        jaw.scale = (0.06, 0.12, 0.26)
        jaw.rotation_euler = (0, -sgn * 0.28, 0)
        jaw.data.materials.append(brass)
        add_bevel(jaw, 0.01, 2)
        apply_transforms(jaw)
        ensure_uvs(jaw)
        jaw.parent = arm_pivot

        # Glowing turquoise rubberized pad on inner jaw tip
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sgn * 0.16, 0, -0.92))
        pad = bpy.context.active_object
        pad.name = f'Pad{side}'
        pad.scale = (0.04, 0.11, 0.08)
        pad.data.materials.append(turq)
        apply_transforms(pad)
        ensure_uvs(pad)
        pad.parent = arm_pivot

    export_glb('/workspace/assets/models/brass_tongs.glb')

# ---------------------------------------------------------
# 3. CLOCKWORK VAULT KEEPER (vault_keeper.glb)
# ---------------------------------------------------------
def build_vault_keeper():
    clear_scene()
    brass = make_material('KeeperBrass', (0.92, 0.72, 0.32), metallic=0.88, roughness=0.28, tex_path=brass_tmp)
    dark_bronze = make_material('KeeperBronze', (0.42, 0.28, 0.16), metallic=0.82, roughness=0.42, tex_path=brass_tmp)
    wood_coat = make_material('KeeperVest', (0.38, 0.18, 0.12), metallic=0.1, roughness=0.55, tex_path=wood_tmp)
    turq_glow = make_material('KeeperGlow', (0.1, 0.95, 0.85), metallic=0.15, roughness=0.18, emissive=(0.08, 0.95, 0.85), emissive_strength=1.8)

    root = bpy.data.objects.new('VaultKeeperRoot', None)
    bpy.context.collection.objects.link(root)

    # Pedestal / Base Skirt (grounded at z=0)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.44, depth=0.24, location=(0, 0, 0.12))
    base = bpy.context.active_object
    base.name = 'BasePedestal'
    base.data.materials.append(dark_bronze)
    add_bevel(base, 0.02, 2)
    apply_transforms(base)
    ensure_uvs(base)
    base.parent = root

    # Torso (waisted Victorian coat / brass boiler chest)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.38, depth=0.92, location=(0, 0, 0.70))
    torso = bpy.context.active_object
    torso.name = 'Torso'
    torso.scale = (1.05, 0.82, 1.0)
    torso.data.materials.append(wood_coat)
    add_bevel(torso, 0.03, 2)
    apply_transforms(torso)
    ensure_uvs(torso)
    torso.parent = root

    # Brass shoulder pauldrons & collar
    bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.07, location=(0, 0, 1.15))
    collar = bpy.context.active_object
    collar.name = 'BrassCollar'
    collar.data.materials.append(brass)
    apply_transforms(collar)
    ensure_uvs(collar)
    collar.parent = root

    # Chest clockwork gear medallion
    chest_cog = make_gear_mesh('ChestGear', outer_r=0.18, inner_r=0.14, hole_r=0.05, thickness=0.05, teeth=8)
    chest_cog.rotation_euler = (math.pi / 2, 0, 0)
    chest_cog.location = (0, -0.32, 0.82)
    chest_cog.data.materials.append(brass)
    apply_transforms(chest_cog)
    ensure_uvs(chest_cog)
    chest_cog.parent = root

    # Glowing chest core behind gear
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.08, depth=0.04, location=(0, -0.31, 0.82))
    core = bpy.context.active_object
    core.name = 'ChestCore'
    core.rotation_euler = (math.pi / 2, 0, 0)
    core.data.materials.append(turq_glow)
    apply_transforms(core)
    ensure_uvs(core)
    core.parent = root

    # Head Pivot
    head_pivot = bpy.data.objects.new('HeadPivot', None)
    head_pivot.location = (0, 0, 1.24)
    bpy.context.collection.objects.link(head_pivot)
    head_pivot.parent = root

    # Head sphere/cylinder
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.28, location=(0, 0, 0.24))
    head = bpy.context.active_object
    head.name = 'Head'
    head.scale = (1.0, 0.92, 1.05)
    head.data.materials.append(brass)
    apply_transforms(head)
    ensure_uvs(head)
    head.parent = head_pivot

    # Goggles (two brass rims + glowing turquoise lenses facing -Y)
    for side, xoff in [('L', -0.11), ('R', 0.11)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.095, depth=0.09, location=(xoff, -0.24, 0.27))
        rim = bpy.context.active_object
        rim.name = f'GoggleRim_{side}'
        rim.rotation_euler = (math.pi / 2, 0, 0)
        rim.data.materials.append(dark_bronze)
        apply_transforms(rim)
        ensure_uvs(rim)
        rim.parent = head_pivot

        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.072, depth=0.04, location=(xoff, -0.275, 0.27))
        lens = bpy.context.active_object
        lens.name = f'GoggleLens_{side}'
        lens.rotation_euler = (math.pi / 2, 0, 0)
        lens.data.materials.append(turq_glow)
        apply_transforms(lens)
        ensure_uvs(lens)
        lens.parent = head_pivot

    # Steampunk Bowler / Top Hat
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.36, depth=0.05, location=(0, 0, 0.48))
    brim = bpy.context.active_object
    brim.name = 'HatBrim'
    brim.data.materials.append(dark_bronze)
    apply_transforms(brim)
    ensure_uvs(brim)
    brim.parent = head_pivot

    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.24, depth=0.30, location=(0, 0, 0.64))
    crown = bpy.context.active_object
    crown.name = 'HatCrown'
    crown.data.materials.append(dark_bronze)
    add_bevel(crown, 0.02, 2)
    apply_transforms(crown)
    ensure_uvs(crown)
    crown.parent = head_pivot

    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.25, depth=0.06, location=(0, 0, 0.53))
    band = bpy.context.active_object
    band.name = 'HatBand'
    band.data.materials.append(brass)
    apply_transforms(band)
    ensure_uvs(band)
    band.parent = head_pivot

    # Articulated Arms (Left and Right)
    for side, sgn in [('Left', -1), ('Right', 1)]:
        arm_pivot = bpy.data.objects.new(f'Arm{side}Pivot', None)
        arm_pivot.location = (sgn * 0.46, 0, 1.06)
        bpy.context.collection.objects.link(arm_pivot)
        arm_pivot.parent = root

        # Shoulder ball
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.11, location=(0, 0, 0))
        sh = bpy.context.active_object
        sh.name = f'Shoulder_{side}'
        sh.data.materials.append(brass)
        apply_transforms(sh)
        ensure_uvs(sh)
        sh.parent = arm_pivot

        # Upper arm
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.075, depth=0.38, location=(sgn * 0.04, -0.08, -0.18))
        ua = bpy.context.active_object
        ua.name = f'UpperArm_{side}'
        ua.rotation_euler = (0.45, 0, -sgn * 0.15)
        ua.data.materials.append(dark_bronze)
        apply_transforms(ua)
        ensure_uvs(ua)
        ua.parent = arm_pivot

        # Forearm reaching forward toward table (-Y)
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.065, depth=0.38, location=(sgn * 0.06, -0.32, -0.30))
        fa = bpy.context.active_object
        fa.name = f'Forearm_{side}'
        fa.rotation_euler = (1.35, 0, 0)
        fa.data.materials.append(brass)
        apply_transforms(fa)
        ensure_uvs(fa)
        fa.parent = arm_pivot

        # Brass claw / mini tongs at hand
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sgn * 0.06, -0.54, -0.32))
        hand = bpy.context.active_object
        hand.name = f'Hand_{side}'
        hand.scale = (0.10, 0.14, 0.06)
        hand.data.materials.append(brass)
        add_bevel(hand, 0.01, 2)
        apply_transforms(hand)
        ensure_uvs(hand)
        hand.parent = arm_pivot

    export_glb('/workspace/assets/models/vault_keeper.glb')

# ---------------------------------------------------------
# 4. GRAND MECHANICAL VAULT DOOR (vault_door.glb)
# ---------------------------------------------------------
def build_vault_door():
    clear_scene()
    brass = make_material('VaultBrass', (0.90, 0.70, 0.30), metallic=0.88, roughness=0.28, tex_path=brass_tmp)
    steel = make_material('VaultSteel', (0.36, 0.33, 0.30), metallic=0.85, roughness=0.38, tex_path=brass_tmp)
    dark_iron = make_material('VaultIron', (0.20, 0.18, 0.17), metallic=0.80, roughness=0.48, tex_path=brass_tmp)
    turq = make_material('VaultGlow', (0.10, 0.92, 0.84), metallic=0.2, roughness=0.2, emissive=(0.08, 0.92, 0.84), emissive_strength=1.2)

    root = bpy.data.objects.new('VaultDoorRoot', None)
    bpy.context.collection.objects.link(root)

    # Door center height z = 2.0 (radius 1.85 -> bottom at z = 0.15, plinth grounds at z = 0)
    # Stone/Iron Plinth base grounded at z=0
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.12))
    plinth = bpy.context.active_object
    plinth.name = 'VaultPlinth'
    plinth.scale = (4.2, 0.70, 0.24)
    plinth.data.materials.append(dark_iron)
    add_bevel(plinth, 0.02, 2)
    apply_transforms(plinth)
    ensure_uvs(plinth)
    plinth.parent = root

    # Outer heavy brass ring frame
    bpy.ops.mesh.primitive_torus_add(major_radius=1.82, minor_radius=0.22, major_segments=36, minor_segments=14, location=(0, 0, 2.0))
    frame = bpy.context.active_object
    frame.name = 'VaultFrame'
    frame.rotation_euler = (math.pi / 2, 0, 0)
    frame.data.materials.append(brass)
    apply_transforms(frame)
    ensure_uvs(frame)
    frame.parent = root

    # Rivets around frame
    for i in range(16):
        ang = (2.0 * math.pi * i) / 16
        rx = 1.82 * math.cos(ang)
        rz = 2.0 + 1.82 * math.sin(ang)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.06, location=(rx, -0.20, rz))
        rv = bpy.context.active_object
        rv.name = f'FrameRivet_{i}'
        rv.data.materials.append(dark_iron)
        apply_transforms(rv)
        ensure_uvs(rv)
        rv.parent = root

    # Hinge pivot on the right edge (x = 1.72, y = -0.15, z = 2.0)
    hinge_pivot = bpy.data.objects.new('DoorHinge', None)
    hinge_pivot.location = (1.72, -0.15, 2.0)
    bpy.context.collection.objects.link(hinge_pivot)
    hinge_pivot.parent = root

    # Door slab centered at (-1.72, 0.08, 0) relative to hinge
    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=1.64, depth=0.26, location=(-1.72, 0.08, 0))
    leaf = bpy.context.active_object
    leaf.name = 'DoorLeaf'
    leaf.rotation_euler = (math.pi / 2, 0, 0)
    leaf.data.materials.append(steel)
    add_bevel(leaf, 0.03, 2)
    apply_transforms(leaf)
    ensure_uvs(leaf)
    leaf.parent = hinge_pivot

    # Inner brass trim ring on door leaf
    bpy.ops.mesh.primitive_torus_add(major_radius=1.32, minor_radius=0.07, major_segments=32, minor_segments=10, location=(-1.72, -0.06, 0))
    inner_ring = bpy.context.active_object
    inner_ring.name = 'DoorInnerRing'
    inner_ring.rotation_euler = (math.pi / 2, 0, 0)
    inner_ring.data.materials.append(brass)
    apply_transforms(inner_ring)
    ensure_uvs(inner_ring)
    inner_ring.parent = hinge_pivot

    # Glowing turquoise seal ring on door leaf
    bpy.ops.mesh.primitive_torus_add(major_radius=1.08, minor_radius=0.035, major_segments=32, minor_segments=8, location=(-1.72, -0.07, 0))
    glow_ring = bpy.context.active_object
    glow_ring.name = 'DoorGlowRing'
    glow_ring.rotation_euler = (math.pi / 2, 0, 0)
    glow_ring.data.materials.append(turq)
    apply_transforms(glow_ring)
    ensure_uvs(glow_ring)
    glow_ring.parent = hinge_pivot

    # 4 locking bolts extending radially
    for i in range(4):
        ang = i * (math.pi / 2) + math.pi / 4
        bx = -1.72 + 1.48 * math.cos(ang)
        bz = 1.48 * math.sin(ang)
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.08, depth=0.45, location=(bx, -0.04, bz))
        bolt = bpy.context.active_object
        bolt.name = f'LockBolt_{i}'
        bolt.rotation_euler = (0, ang + math.pi / 2, 0)
        bolt.data.materials.append(brass)
        apply_transforms(bolt)
        ensure_uvs(bolt)
        bolt.parent = hinge_pivot

    # LockWheel pivot at center of door leaf
    wheel_pivot = bpy.data.objects.new('LockWheel', None)
    wheel_pivot.location = (-1.72, -0.26, 0)
    bpy.context.collection.objects.link(wheel_pivot)
    wheel_pivot.parent = hinge_pivot

    # Wheel outer rim
    bpy.ops.mesh.primitive_torus_add(major_radius=0.68, minor_radius=0.065, major_segments=28, minor_segments=10, location=(0, 0, 0))
    w_rim = bpy.context.active_object
    w_rim.name = 'WheelRim'
    w_rim.rotation_euler = (math.pi / 2, 0, 0)
    w_rim.data.materials.append(brass)
    apply_transforms(w_rim)
    ensure_uvs(w_rim)
    w_rim.parent = wheel_pivot

    # Wheel hub
    bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.16, depth=0.22, location=(0, 0.05, 0))
    hub = bpy.context.active_object
    hub.name = 'WheelHub'
    hub.rotation_euler = (math.pi / 2, 0, 0)
    hub.data.materials.append(dark_iron)
    apply_transforms(hub)
    ensure_uvs(hub)
    hub.parent = wheel_pivot

    # 6 Wheel spokes
    for i in range(6):
        ang = (2.0 * math.pi * i) / 6
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.038, depth=1.30, location=(0, 0, 0))
        sp = bpy.context.active_object
        sp.name = f'WheelSpoke_{i}'
        sp.rotation_euler = (0, ang, 0)
        sp.data.materials.append(brass)
        apply_transforms(sp)
        ensure_uvs(sp)
        sp.parent = wheel_pivot

    export_glb('/workspace/assets/models/vault_door.glb')

# ---------------------------------------------------------
# 5. SPRING ASSISTANT (spring_assistant.glb)
# ---------------------------------------------------------
def build_spring_assistant():
    clear_scene()
    brass = make_material('SpringBrass', (0.94, 0.74, 0.34), metallic=0.88, roughness=0.26, tex_path=brass_tmp)
    copper = make_material('SpringCopper', (0.76, 0.42, 0.22), metallic=0.84, roughness=0.32, tex_path=brass_tmp)
    turq = make_material('SpringEye', (0.1, 0.95, 0.85), metallic=0.2, roughness=0.18, emissive=(0.1, 0.95, 0.85), emissive_strength=1.5)

    root = bpy.data.objects.new('SpringAssistantRoot', None)
    bpy.context.collection.objects.link(root)

    # Base jack-in-the-box brass collar grounded at z=0
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.24, depth=0.16, location=(0, 0, 0.08))
    base = bpy.context.active_object
    base.name = 'SpringBase'
    base.data.materials.append(copper)
    apply_transforms(base)
    ensure_uvs(base)
    base.parent = root

    # Stacked spring coils
    for i in range(6):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.14, minor_radius=0.032, major_segments=20, minor_segments=8, location=(0, 0, 0.20 + i * 0.11))
        coil = bpy.context.active_object
        coil.name = f'SpringCoil_{i}'
        coil.rotation_euler = (0.12, 0, 0)
        coil.data.materials.append(brass)
        apply_transforms(coil)
        ensure_uvs(coil)
        coil.parent = root

    # Cute brass head at top of spring
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.19, location=(0, 0, 0.94))
    head = bpy.context.active_object
    head.name = 'SpringHead'
    head.data.materials.append(brass)
    apply_transforms(head)
    ensure_uvs(head)
    head.parent = root

    # Two glowing eyes
    for side, yoff in [('L', -0.07), ('R', 0.07)]:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.045, location=(-0.16, yoff, 0.97))
        eye = bpy.context.active_object
        eye.name = f'SpringEye_{side}'
        eye.data.materials.append(turq)
        apply_transforms(eye)
        ensure_uvs(eye)
        eye.parent = root

    # Sweeper paddle arm extending toward -X (across the table)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.38, 0, 0.78))
    arm = bpy.context.active_object
    arm.name = 'SweeperArm'
    arm.scale = (0.55, 0.07, 0.07)
    arm.data.materials.append(copper)
    apply_transforms(arm)
    ensure_uvs(arm)
    arm.parent = root

    bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.66, 0, 0.72))
    paddle = bpy.context.active_object
    paddle.name = 'SweeperPaddle'
    paddle.scale = (0.10, 0.42, 0.24)
    paddle.data.materials.append(brass)
    add_bevel(paddle, 0.015, 2)
    apply_transforms(paddle)
    ensure_uvs(paddle)
    paddle.parent = root

    export_glb('/workspace/assets/models/spring_assistant.glb')

build_brass_cog()
build_brass_tongs()
build_vault_keeper()
build_vault_door()
build_spring_assistant()
print("ALL GLB MODELS BUILT SUCCESSFULLY")
