"""Build the editable Blender scenes and render their transparent map artwork."""

import argparse
import math
from pathlib import Path
import subprocess
import sys
import tempfile

import bpy
from mathutils import Vector


def material(name, color, metallic=0):
    mat = bpy.data.materials.new(name)
    rgb = tuple(
        v / 12.92 if v < 0.04045 else ((v + 0.055) / 1.055) ** 2.4
        for v in (int(color[i:i + 2], 16) / 255 for i in (0, 2, 4))
    )
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    shader = next(node for node in mat.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = 0.65
    return mat


def prism(collection, name, points, bottom, top, mat, bevel=0.06):
    size = len(points)
    vertices = [(x, y, z) for z in (bottom, top) for x, y in points]
    faces = [tuple(reversed(range(size))), tuple(range(size, size * 2))]
    faces += [(i, (i + 1) % size, (i + 1) % size + size, i + size) for i in range(size)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    obj.data.materials.append(mat)
    if bevel:
        modifier = obj.modifiers.new("Soft edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 2
        obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return obj


def box(collection, name, center, dimensions, mat, bevel=0.06):
    x, y, z = center
    a, b, c = (value / 2 for value in dimensions)
    return prism(
        collection, name, [(x-a, y-b), (x+a, y-b), (x+a, y+b), (x-a, y+b)],
        z-c, z+c, mat, bevel,
    )


def light(scene, name, position, energy, size, color, target):
    lamp = bpy.data.lights.new(name, "AREA")
    lamp.energy, lamp.shape, lamp.size, lamp.color = energy, "DISK", size, color
    obj = bpy.data.objects.new(name, lamp)
    scene.collection.objects.link(obj)
    obj.location = position
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def render_scene(name, width, height, pixels):
    scene = bpy.data.scenes.new(name)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 20
    scene.cycles.use_denoising = True
    scene.render.resolution_x = pixels
    scene.render.resolution_y = round(pixels * height / width)
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Standard"
    scene.world = bpy.data.worlds.new(f"{name} ambient")
    scene.world.use_nodes = True
    background = next(node for node in scene.world.node_tree.nodes if node.type == "BACKGROUND")
    background.inputs["Color"].default_value = (0.43, 0.57, 0.73, 1)
    background.inputs["Strength"].default_value = 0.42

    camera = bpy.data.cameras.new(f"{name} overhead camera")
    camera.type = "ORTHO"
    camera.ortho_scale = width
    camera.clip_end = width * 8
    camera_object = bpy.data.objects.new(camera.name, camera)
    scene.collection.objects.link(camera_object)
    scene.camera = camera_object
    # With square map units, the sprite corrects for the camera's vertical ground foreshortening.
    elevation = math.radians(60)
    scene.render.pixel_aspect_x = 1 / math.sin(elevation)
    camera_object.location = (0, -math.cos(elevation) * width * 2, math.sin(elevation) * width * 2)
    camera_object.rotation_euler = (-camera_object.location).to_track_quat("-Z", "Y").to_euler()

    light(scene, "Light from the northwest", (-width * 0.6, width * 0.3, width), width**2 * 30, width * 0.85, (0.84, 0.92, 1), (0, 0, 0))
    light(scene, "Warm city bounce", (width * 0.2, -width * 0.65, width * 0.4), width**2 * 8, width * 0.75, (1, 0.84, 0.69), (0, 0, 0))
    return scene


def shipping_container(collection):
    steel = material("Painted blue steel", "3b7181", 0.2)
    frame = material("Container frame", "6396a0", 0.25)
    hardware = material("Door hardware", "92a9a7", 0.35)
    box(collection, "Container body", (0, 0, 2.15), (23.5, 6.7, 4.3), steel, 0.12)
    for side in (-1, 1):
        for z in (0.25, 4.12):
            box(collection, "Long frame rail", (0, side * 3.46, z), (24, 0.54, 0.5), frame)
        for x in (-11.8, 11.8):
            box(collection, "Corner post", (x, side * 3.46, 2.17), (0.49, 0.58, 4.35), frame)
        for i in range(-7, 8):
            box(collection, "Corrugated side rib", (1.45 * i, side * 3.41, 2.17), (0.43, 0.28, 3.5), frame)
        for y in (-1.7, 1.7):
            box(collection, "Door locking bar", (side * 11.86, y, 2.05), (0.18, 0.22, 3.5), hardware)
        box(collection, "Top end rail", (side * 11.8, 0, 4.2), (0.5, 7.35, 0.35), frame)
    for i in range(-7, 8):
        box(collection, "Corrugated roof rib", (1.45 * i, 0, 4.3), (0.36, 6.35, 0.15), frame)


def diagonal_brace(collection, x, y, z, direction, concrete):
    brace = box(collection, "Diagonal concrete brace", (0, 0, 0), (math.hypot(3.0, 4.8), 0.5, 0.48), concrete)
    brace.rotation_euler.y = direction * math.atan2(4.8, 3)
    brace.location = (x, y, z)


def campus_noorderplaats(collection):
    concrete = material("Warm concrete", "b6ad9e")
    parapet = material("Roof coping", "a59e91")
    roof = material("Slate roof", "676d6d")
    glass = material("Blue-grey glazing", "3b555c", 0.18)
    pavement = material("Stone forecourt", "575b58")
    planting = material("Courtyard planting", "4b5e50")
    box(collection, "Campus base", (0, 0, 0.3), (30, 20, 0.6), pavement)
    box(collection, "Sheltered entrance glazing", (-4.4, -1.8, 2.5), (16.4, 12, 4.4), glass)
    for i in range(7):
        box(collection, "Entrance stair", (-4.6, -9 + i * 0.43, 0.4 + i * 0.12), (10.7, 0.78, 0.24 + i * 0.24), concrete)
    box(collection, "East wing", (10.2, 0.2, 3.3), (8, 17.4, 6), concrete)
    box(collection, "East wing roof", (10.2, 0.2, 6.35), (7.4, 16.9, 0.6), roof)
    box(collection, "Courtyard wing", (-0.5, 6.9, 3.25), (19.6, 4.85, 5.9), concrete)
    box(collection, "Green patio", (4.3, -0.15, 0.65), (4.0, 8.7, 0.15), planting)

    upper = [(-15.4, -9.3), (4.3, -9.3), (5.5, 4.5), (-12.7, 5.7)]
    prism(collection, "Cantilever slab", upper, 4.8, 5.55, concrete)
    prism(collection, "Upper glazing", upper, 5.53, 14.65, glass)
    prism(collection, "Cantilever roof", upper, 14.25, 15, parapet)
    prism(collection, "Inset roof", [(-14.5, -8.6), (3.6, -8.6), (4.7, 3.9), (-12.0, 4.95)], 15, 15.12, roof)
    box(collection, "Recessed rooftop plant", (-5.3, 0.6, 15.5), (7.0, 4.25, 0.95), parapet, 0.13)

    for floor in (5.65, 10.15, 14.5):
        box(collection, "Facade band", (-5.55, -9.43, floor), (19.7, 0.41, 0.44), concrete)
    for row, z in enumerate((7.95, 12.3)):
        for bay in range(6):
            direction = -1 if (row + bay) % 2 == 0 else 1
            diagonal_brace(collection, -13.15 + bay * 3, -9.48, z, direction, concrete)
    for y in range(-6, 8, 2):
        box(collection, "East wing window", (14.24, y, 3.7), (0.14, 1.15, 2.55), glass)
    for x in (-10, -5, 0):
        box(collection, "Entrance column", (x, -7.7, 2.65), (0.40, 0.40, 4.2), concrete)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=Path.cwd())
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    root = args.root.resolve()
    output = root / "public" / "map"
    source = root / "assets" / "blender"
    source.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    initial = bpy.context.scene
    straight = render_scene("Container · straight quay", 34, 34, 192)
    model = bpy.data.collections.new("Shipping container")
    straight.collection.children.link(model)
    shipping_container(model)

    angled = render_scene("Container · east quay", 34, 34, 192)
    instance = bpy.data.objects.new("Shipping container at the east quay", None)
    instance.instance_type = "COLLECTION"
    instance.instance_collection = model
    instance.rotation_euler.z = math.radians(-62)
    angled.collection.objects.link(instance)

    campus = render_scene("AP Hogeschool · Noorderplaats", 38, 32, 420)
    campus_noorderplaats(campus.collection)
    bpy.context.window.scene = campus
    bpy.data.scenes.remove(initial)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                area.spaces.active.region_3d.view_perspective = "CAMERA"
                area.spaces.active.region_3d.view_camera_zoom = 6
                area.spaces.active.shading.color_type = "MATERIAL"
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(source / "antwerp-landmarks.blend"), compress=True)

    with tempfile.TemporaryDirectory() as temp:
        for scene, filename in (
            (straight, "harbor-container"),
            (angled, "harbor-container-east"),
            (campus, "ap-noorderplaats"),
        ):
            png = Path(temp) / f"{filename}.png"
            scene.render.filepath = str(png)
            bpy.ops.render.render(scene=scene.name, write_still=True)
            subprocess.run(
                ["cwebp", "-quiet", "-q", "88", str(png), "-o", str(output / f"{filename}.webp")],
                check=True,
            )


if __name__ == "__main__":
    main()
