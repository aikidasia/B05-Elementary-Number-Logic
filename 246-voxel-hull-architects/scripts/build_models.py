#!/usr/bin/env python3
"""Headless Blender script to build UV-unwrapped textured GLB models for Voxel Hull Architects.

Models exported (all grounded at minZ=0 in Blender -> minY=0 in glTF):
  - assets/models/cargo_ship.glb     (stylized modular cargo ship with recessed central cargo deck)
  - assets/models/gantry_crane.glb   (ship-to-shore A-frame gantry crane with extended boom)
  - assets/models/crane_trolley.glb  (articulated trolley & spreader beam with 4 corner twist-locks)
  - assets/models/dock_pier.glb      (concrete shipyard pier with bollards, fenders, hazard stripe)
"""
import os
import shutil
import math
import bpy
import bmesh

MODELS_DIR = "/workspace/assets/models"
TEX_DIR = "/workspace/assets/textures"
TMP_DIR = "/tmp/vha_tex"
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(TMP_DIR, exist_ok=True)

# Copy textures to /tmp before loading into Blender
for fname in ("hull_steel.jpg", "dock_concrete.jpg", "container_corrugated.jpg"):
    src = os.path.join(TEX_DIR, fname)
    if os.path.exists(src):
        shutil.copy2(src, os.path.join(TMP_DIR, fname))


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_textured_mat(name, img_file, tint=(1, 1, 1, 1), metallic=0.25, roughness=0.55, uv_scale=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tex_path = os.path.join(TMP_DIR, img_file)
    if os.path.exists(tex_path):
        img = bpy.data.images.load(tex_path, check_existing=True)
        img.pack()
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nt.links.new(tc.outputs["UV"], mapping.inputs["Vector"])
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])

        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        mix.inputs["B"].default_value = tint
        nt.links.new(tex.outputs["Color"], mix.inputs["A"])
        nt.links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = tint
    return mat


def make_solid_mat(name, color, metallic=0.3, roughness=0.4, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.03):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * 0.18), segments=1, affect="EDGES")
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    return obj


def add_cyl(name, radius, depth, loc, mat, rot=(0, 0, 0), segs=16):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segs, radius1=radius, radius2=radius, depth=depth)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    return obj


def add_tapered_hull_prism(name, mat):
    """Create a sleek stylized cargo ship hull in Blender (X=length, Y=beam, Z=height, minZ=0)."""
    bm = bmesh.new()
    # Bottom keel (z=0.0), waterline chine (z=0.75), deck gunwale (z=1.85)
    # Length along X: stern at -8.2, cargo bay [-4.8, 4.8], bow tip at +9.2
    # Width along Y: cargo beam [-3.9, 3.9]
    z0, z1, z2 = 0.0, 0.72, 1.80
    # Cross-section stations: (x, half_w_bottom, half_w_mid, half_w_top)
    stations = [
        (-8.2, 2.2, 3.0, 3.6),
        (-6.2, 3.0, 3.7, 4.05),
        (5.2,  3.0, 3.7, 4.05),
        (7.2,  1.6, 2.5, 3.0),
        (9.3,  0.18, 0.32, 0.25),
    ]
    rings = []
    for x, wb, wm, wt in stations:
        # 6 points per station forming symmetric U-shaped hull cross section
        pts = [
            bm.verts.new((x, -wt, z2)),
            bm.verts.new((x, -wm, z1)),
            bm.verts.new((x, -wb, z0)),
            bm.verts.new((x,  wb, z0)),
            bm.verts.new((x,  wm, z1)),
            bm.verts.new((x,  wt, z2)),
        ]
        rings.append(pts)

    # Connect adjacent rings
    for i in range(len(rings) - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        for j in range(5):
            bm.faces.new((r0[j], r0[j + 1], r1[j + 1], r1[j]))
        # Top deck face between rings
        bm.faces.new((r0[5], r0[0], r1[0], r1[5]))

    # Cap stern and bow
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def box_project_uvs(obj, scale=0.25):
    """Assign clean tri-planar box-projected UVs directly via bmesh (no UI context needed)."""
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ax >= ay and ax >= az:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(me)
    bm.free()


def finalize_and_export(filepath):
    bpy.ops.object.select_all(action="SELECT")
    bpy.context.view_layer.objects.active = bpy.context.selected_objects[0]
    for obj in bpy.context.selected_objects:
        if obj.type == "MESH":
            bpy.context.view_layer.objects.active = obj
            bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
            box_project_uvs(obj, scale=0.28)

    # Shift all objects so minZ == 0
    min_z = min(
        (obj.matrix_world @ v.co).z
        for obj in bpy.context.scene.objects
        if obj.type == "MESH"
        for v in obj.data.vertices
    )
    for obj in bpy.context.scene.objects:
        obj.location.z -= min_z

    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        export_lights=False,
        export_image_format="WEBP",
        export_image_quality=85,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
    )
    print("Exported:", filepath)


def build_cargo_ship():
    clear_scene()
    mat_hull = make_textured_mat("HullNavy", "hull_steel.jpg", tint=(0.24, 0.44, 0.68, 1.0), metallic=0.35, roughness=0.45, uv_scale=1.5)
    mat_red = make_solid_mat("BootTopRed", (0.72, 0.20, 0.18, 1.0), metallic=0.2, roughness=0.55)
    mat_deck = make_textured_mat("CargoDeck", "dock_concrete.jpg", tint=(0.14, 0.24, 0.36, 1.0), metallic=0.25, roughness=0.6, uv_scale=1.2)
    mat_white = make_textured_mat("BridgeWhite", "hull_steel.jpg", tint=(0.90, 0.95, 1.0, 1.0), metallic=0.15, roughness=0.35, uv_scale=1.0)
    mat_accent = make_solid_mat("BlueprintCyan", (0.14, 0.78, 0.94, 1.0), metallic=0.2, roughness=0.3, emission=(0.14, 0.85, 1.0, 1.0), emission_strength=0.6)
    mat_glass = make_solid_mat("BridgeGlass", (0.06, 0.22, 0.34, 1.0), metallic=0.7, roughness=0.12, emission=(0.12, 0.65, 0.88, 1.0), emission_strength=0.35)
    mat_dark = make_solid_mat("DarkSteel", (0.16, 0.21, 0.27, 1.0), metallic=0.55, roughness=0.4)
    mat_orange = make_solid_mat("SafetyOrange", (0.94, 0.42, 0.12, 1.0), metallic=0.15, roughness=0.4)

    # Main hull
    add_tapered_hull_prism("HullMain", mat_hull)
    # Red waterline stripe
    add_box("WaterlineBand", (14.4, 7.65, 0.34), (-0.4, 0.0, 0.42), mat_red, bevel=0.05)

    # Flat central cargo bay pad (top sits at Z = 1.88)
    add_box("CargoBayPad", (9.6, 7.2, 0.16), (0.2, 0.0, 1.80), mat_deck, bevel=0.02)
    # Low side coaming rails along port/starboard cargo hold edges
    add_box("CoamingPort", (9.8, 0.36, 0.34), (0.2, 3.82, 1.94), mat_white, bevel=0.04)
    add_box("CoamingStbd", (9.8, 0.36, 0.34), (0.2, -3.82, 1.94), mat_white, bevel=0.04)
    # Glowing cyan blueprint trim strips along coaming
    add_box("TrimPort", (9.4, 0.08, 0.08), (0.2, 3.62, 2.04), mat_accent, bevel=0.01)
    add_box("TrimStbd", (9.4, 0.08, 0.08), (0.2, -3.62, 2.04), mat_accent, bevel=0.01)

    # Raised bow forecastle deck
    add_box("Forecastle", (2.6, 5.2, 0.65), (6.2, 0.0, 2.12), mat_hull, bevel=0.06)
    add_box("BowWaveBreak", (0.35, 4.6, 0.52), (5.2, 0.0, 2.62), mat_white, bevel=0.04)
    add_cyl("BowMast", 0.08, 1.7, (7.4, 0.0, 3.2), mat_white)
    add_cyl("BowBeacon", 0.13, 0.16, (7.4, 0.0, 4.1), mat_accent)

    # Aft Bridge Superstructure (X around -6.4)
    add_box("BridgeBase", (2.6, 6.4, 1.9), (-6.4, 0.0, 2.75), mat_white, bevel=0.06)
    add_box("BridgeMid", (2.1, 5.8, 1.4), (-6.5, 0.0, 4.35), mat_white, bevel=0.05)
    # Bridge wings
    add_box("BridgeWings", (1.2, 7.6, 0.72), (-6.15, 0.0, 5.35), mat_white, bevel=0.05)
    # Wrap-around bridge glass windows
    add_box("BridgeWindowFront", (0.18, 6.6, 0.42), (-5.52, 0.0, 5.42), mat_glass, bevel=0.02)
    add_box("BridgeWindowSideL", (1.0, 0.14, 0.36), (-6.15, 3.80, 5.42), mat_glass, bevel=0.02)
    add_box("BridgeWindowSideR", (1.0, 0.14, 0.36), (-6.15, -3.80, 5.42), mat_glass, bevel=0.02)
    # Roof & Radar Mast
    add_box("BridgeRoof", (1.6, 4.8, 0.24), (-6.3, 0.0, 5.82), mat_dark, bevel=0.03)
    add_cyl("RadarMast", 0.12, 2.2, (-6.2, 0.0, 6.95), mat_white)
    add_box("RadarBar", (0.14, 1.35, 0.12), (-6.2, 0.0, 7.65), mat_accent, bevel=0.02)
    # Smokestack funnel
    add_box("Funnel", (1.05, 1.25, 1.85), (-7.35, 0.0, 5.25), mat_orange, bevel=0.08)
    add_box("FunnelCap", (1.12, 1.32, 0.35), (-7.35, 0.0, 6.28), mat_dark, bevel=0.04)
    # Lifeboats on port/starboard aft
    add_box("LifeboatL", (1.25, 0.48, 0.45), (-6.4, 3.48, 2.95), mat_orange, bevel=0.10)
    add_box("LifeboatR", (1.25, 0.48, 0.45), (-6.4, -3.48, 2.95), mat_orange, bevel=0.10)

    finalize_and_export(os.path.join(MODELS_DIR, "cargo_ship.glb"))


def build_gantry_crane():
    clear_scene()
    mat_crane = make_textured_mat("CraneYellow", "hull_steel.jpg", tint=(0.95, 0.68, 0.14, 1.0), metallic=0.35, roughness=0.42, uv_scale=1.2)
    mat_frame = make_textured_mat("CraneSlate", "hull_steel.jpg", tint=(0.24, 0.34, 0.46, 1.0), metallic=0.45, roughness=0.45, uv_scale=1.2)
    mat_white = make_solid_mat("CabWhite", (0.92, 0.96, 1.0, 1.0), metallic=0.15, roughness=0.35)
    mat_accent = make_solid_mat("CraneGlow", (0.16, 0.85, 0.98, 1.0), metallic=0.2, roughness=0.25, emission=(0.16, 0.85, 0.98, 1.0), emission_strength=0.9)

    # Portal rail bogies at base (Z = 0.25)
    # Crane stands on dock at Y = -6.8 (waterside legs at Y = -5.4, landside legs at Y = -8.6)
    # Let's center the crane local origin at X = 0, Y = 0 (mid-portal), boom extending +Y over the ship!
    for sx in (-2.4, 2.4):
        # Sill beams along Y
        add_box(f"Sill_{sx}", (0.65, 4.4, 0.55), (sx, 0.0, 0.28), mat_frame, bevel=0.04)
        # Waterside & landside legs rising to Z = 8.4
        add_box(f"LegF_{sx}", (0.52, 0.52, 8.2), (sx, 1.65, 4.4), mat_crane, rot=(0.06, 0, 0), bevel=0.04)
        add_box(f"LegB_{sx}", (0.52, 0.52, 8.2), (sx, -1.65, 4.4), mat_crane, rot=(-0.06, 0, 0), bevel=0.04)
        # Diagonal brace
        add_box(f"Brace_{sx}", (0.30, 3.0, 0.30), (sx, 0.0, 5.2), mat_frame, bevel=0.02)

    # Portal cross-beams along X
    add_box("PortalCrossLowF", (5.3, 0.45, 0.45), (0.0, 1.55, 3.2), mat_frame, bevel=0.03)
    add_box("PortalCrossLowB", (5.3, 0.45, 0.45), (0.0, -1.55, 3.2), mat_frame, bevel=0.03)
    add_box("PortalTopF", (5.5, 0.65, 0.65), (0.0, 1.40, 8.5), mat_crane, bevel=0.04)
    add_box("PortalTopB", (5.5, 0.65, 0.65), (0.0, -1.40, 8.5), mat_crane, bevel=0.04)

    # Twin horizontal boom girders extending over the ship (+Y up to +10.2, counter-boom to -4.2)
    add_box("BoomL", (0.48, 14.6, 0.72), (-1.55, 3.0, 8.75), mat_crane, bevel=0.04)
    add_box("BoomR", (0.48, 14.6, 0.72), (1.55, 3.0, 8.75), mat_crane, bevel=0.04)
    # Boom cross ties
    for ty in (-3.8, -1.2, 1.6, 4.6, 7.6, 9.9):
        add_box(f"BoomTie_{ty}", (3.4, 0.28, 0.28), (0.0, ty, 9.15), mat_frame, bevel=0.02)

    # Apex tower & forestay cables
    for sx in (-1.55, 1.55):
        add_box(f"Apex_{sx}", (0.42, 0.42, 4.2), (sx, 1.0, 10.8), mat_crane, bevel=0.03)
        # Forward stay to boom tip
        add_box(f"StayF_{sx}", (0.12, 9.3, 0.12), (sx, 5.4, 10.85), mat_frame, rot=(-0.38, 0, 0), bevel=0.01)
        # Back stay to counter-boom
        add_box(f"StayB_{sx}", (0.12, 5.8, 0.12), (sx, -1.4, 10.85), mat_frame, rot=(0.64, 0, 0), bevel=0.01)
    add_box("ApexTopBar", (3.6, 0.45, 0.45), (0.0, 1.0, 12.85), mat_crane, bevel=0.03)

    # Machinery house & glowing beacon
    add_box("MachineryHouse", (3.6, 2.8, 1.45), (0.0, -0.6, 9.8), mat_white, bevel=0.05)
    add_cyl("TopBeacon", 0.22, 0.26, (0.0, 1.0, 13.22), mat_accent)
    # Boom tip LED accent
    add_box("BoomTipGlow", (3.5, 0.18, 0.18), (0.0, 10.25, 8.75), mat_accent, bevel=0.02)

    finalize_and_export(os.path.join(MODELS_DIR, "gantry_crane.glb"))


def build_crane_trolley():
    clear_scene()
    mat_trolley = make_textured_mat("TrolleySlate", "hull_steel.jpg", tint=(0.22, 0.30, 0.40, 1.0), metallic=0.5, roughness=0.4, uv_scale=1.0)
    mat_spreader = make_solid_mat("SpreaderAmber", (0.96, 0.65, 0.12, 1.0), metallic=0.35, roughness=0.38)
    mat_glow = make_solid_mat("LockCyan", (0.18, 0.90, 1.0, 1.0), metallic=0.2, roughness=0.25, emission=(0.18, 0.90, 1.0, 1.0), emission_strength=0.8)

    # Spreader frame (centered at X=0, Y=0, grounded at Z=0)
    add_box("SpreaderCenter", (2.2, 1.4, 0.32), (0.0, 0.0, 0.42), mat_spreader, bevel=0.04)
    add_box("SpreaderBeamF", (2.6, 0.22, 0.26), (0.0, 0.72, 0.36), mat_trolley, bevel=0.03)
    add_box("SpreaderBeamB", (2.6, 0.22, 0.26), (0.0, -0.72, 0.36), mat_trolley, bevel=0.03)
    # 4 corner twist-lock claws
    for sx in (-1.15, 1.15):
        for sy in (-0.68, 0.68):
            add_box(f"Claw_{sx}_{sy}", (0.24, 0.24, 0.34), (sx, sy, 0.17), mat_glow, bevel=0.02)
    # Top sheave pulleys
    add_cyl("PulleyL", 0.18, 0.24, (-0.85, 0.0, 0.68), mat_trolley, rot=(math.pi / 2, 0, 0))
    add_cyl("PulleyR", 0.18, 0.24, (0.85, 0.0, 0.68), mat_trolley, rot=(math.pi / 2, 0, 0))

    finalize_and_export(os.path.join(MODELS_DIR, "crane_trolley.glb"))


def build_dock_pier():
    clear_scene()
    mat_conc = make_textured_mat("PierConcrete", "dock_concrete.jpg", tint=(0.76, 0.84, 0.92, 1.0), metallic=0.08, roughness=0.78, uv_scale=2.2)
    mat_wall = make_textured_mat("PierWall", "dock_concrete.jpg", tint=(0.42, 0.50, 0.58, 1.0), metallic=0.1, roughness=0.85, uv_scale=1.6)
    mat_hazard = make_solid_mat("HazardYellow", (0.95, 0.74, 0.14, 1.0), metallic=0.1, roughness=0.55)
    mat_dark = make_solid_mat("BollardDark", (0.14, 0.18, 0.24, 1.0), metallic=0.6, roughness=0.45)
    mat_rail = make_solid_mat("CraneRail", (0.48, 0.56, 0.66, 1.0), metallic=0.75, roughness=0.32)
    mat_lamp = make_solid_mat("LampGlow", (0.65, 0.92, 1.0, 1.0), metallic=0.1, roughness=0.2, emission=(0.55, 0.92, 1.0, 1.0), emission_strength=1.4)

    # Main concrete quay slab (26 wide along X, 7.6 deep along Y, 2.4 tall)
    add_box("PierBase", (26.0, 7.6, 2.1), (0.0, 0.0, 1.05), mat_wall, bevel=0.05)
    add_box("PierTopDeck", (26.2, 7.8, 0.36), (0.0, 0.0, 2.24), mat_conc, bevel=0.04)

    # Waterside hazard edge curb (+Y edge is waterside facing the ship)
    add_box("HazardCurb", (26.0, 0.36, 0.14), (0.0, 3.68, 2.44), mat_hazard, bevel=0.02)

    # Twin steel gantry crane rails embedded on dock
    add_box("RailF", (24.0, 0.24, 0.12), (0.0, 2.15, 2.46), mat_rail, bevel=0.02)
    add_box("RailB", (24.0, 0.24, 0.12), (0.0, -1.15, 2.46), mat_rail, bevel=0.02)

    # Rubber marine fenders along waterside wall
    for fx in (-10.0, -6.0, -2.0, 2.0, 6.0, 10.0):
        add_box(f"Fender_{fx}", (0.75, 0.42, 1.15), (fx, 3.92, 1.45), mat_dark, bevel=0.08)

    # Mooring bollards
    for bx in (-9.0, -4.5, 4.5, 9.0):
        add_cyl(f"Bollard_{bx}", 0.20, 0.52, (bx, 3.25, 2.66), mat_dark)
        add_cyl(f"BollardCap_{bx}", 0.26, 0.10, (bx, 3.25, 2.94), mat_hazard)

    # Shipyard floodlight poles along back edge
    for lx in (-10.5, 10.5):
        add_cyl(f"LampPole_{lx}", 0.11, 5.2, (lx, -3.1, 4.95), mat_dark)
        add_box(f"LampHead_{lx}", (0.95, 0.42, 0.26), (lx, -2.85, 7.6), mat_dark, bevel=0.03)
        add_box(f"LampGlow_{lx}", (0.82, 0.32, 0.10), (lx, -2.82, 7.46), mat_lamp, bevel=0.01)

    finalize_and_export(os.path.join(MODELS_DIR, "dock_pier.glb"))


if __name__ == "__main__":
    build_cargo_ship()
    build_gantry_crane()
    build_crane_trolley()
    build_dock_pier()
    print("All GLB models built successfully.")
