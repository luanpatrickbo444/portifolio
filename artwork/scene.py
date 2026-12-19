import bpy, math, sys, os, random
from mathutils import Vector, Matrix
from math import pi, cos, sin, sqrt, radians

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.samples = int(os.environ.get("N", 6))
sc.cycles.max_bounces = 3
sc.cycles.diffuse_bounces = 2
sc.cycles.glossy_bounces = 1
sc.cycles.use_denoising = False
sc.cycles.use_adaptive_sampling = True
sc.render.film_transparent = True
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.view_settings.exposure = 0.02
sc.world = bpy.data.worlds.new("Day")
sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs[0].default_value = (0.79, 0.875, 1.0, 1)
sc.world.node_tree.nodes["Background"].inputs[1].default_value = 0.94
bpy.ops.object.light_add(type="SUN")
sun = bpy.context.object
sun.data.energy = 3.6
sun.data.angle = 0.18
sun.data.color = (1, 0.909, 0.76)
sun.rotation_euler = Vector((0.4, 0.62, -1.1)).to_track_quat("-Z", "Y").to_euler()
bpy.ops.object.camera_add()
cam = bpy.context.object
sc.camera = cam
cam.data.type = "ORTHO"
cam.data.clip_end = 3000
Z = 0.57
K = sqrt(1 - Z * Z)
ray = Vector((0.60 * K, -0.8 * K, Z))
right = Vector((0.8, 0.6, 0))
down = Vector((0.6 * Z, -0.8 * Z, -K))
cam.rotation_euler = Matrix([right, -down, ray]).transposed().to_euler()


def photo(name, u, v, width, height, scale=1):
    commit()
    cam.location = ray * 1250 + u * right + v * down
    cam.data.ortho_scale = max(width, height)
    sc.render.resolution_x = int(scale * width)
    sc.render.resolution_y = int(scale * height)
    sc.render.resolution_percentage = 100
    bpy.context.view_layer.update()
    sc.render.filepath = "/tmp/" + name + ".png"
    bpy.ops.render.render(write_still=True)


def reset():
    for ob in list(sc.objects):
        if ob.type in ("MESH", "FONT"):
            bpy.data.objects.remove(ob, do_unlink=True)


mats = {}


def material(code):
    if code in mats:
        return mats[code]
    m = bpy.data.materials.new(code)
    mats[code] = m
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    c = tuple((i / 255) ** 2.2 for i in bytes.fromhex(code[:6])) + (1,)
    b.inputs["Base Color"].default_value = c
    b.inputs["Roughness"].default_value = 0.55
    if code.endswith("g"):
        b.inputs["Roughness"].default_value = 0.21
        b.inputs["Metallic"].default_value = 0.46
    if code.endswith("l"):
        b.inputs["Emission Color"].default_value = c
        b.inputs["Emission Strength"].default_value = 1.6
    return m


white = "f7fafc"
gray = "c0c9d1"
roof = "e0e5e7"
rail = "616a73"
rubber = "283038"
black = "19232e"
red = "e10622"
scarlet = "ff142c"
darkred = "ad001c"
glass = "263645g"
light = "ffc779l"
yellow = "ffb943"
lawn = "9fdcb9"
pale = "c1e5ce"
mint = "4ab59c"
jade = "208e83"
asphalt = "a2acb5"
boxes = {}
R = random.uniform
pick = random.choice


def mesh(vertices, faces, color):
    v, f = boxes.setdefault(color, ([], []))
    i = len(v)
    v.extend(vertices)
    f.extend([tuple(q + i for q in face) for face in faces])


def commit():
    for c, (v, f) in boxes.items():
        if not v:
            continue
        m = bpy.data.meshes.new(c)
        m.from_pydata(v, [], f)
        m.update()
        o = bpy.data.objects.new(c, m)
        sc.collection.objects.link(o)
        m.materials.append(material(c))
    boxes.clear()


bf = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (3, 7, 6, 2), (1, 2, 6, 5), (0, 4, 7, 3)]
bv = [
    (-1, -1, -1),
    (1, -1, -1),
    (1, 1, -1),
    (-1, 1, -1),
    (-1, -1, 1),
    (1, -1, 1),
    (1, 1, 1),
    (-1, 1, 1),
]


def box(x, y, z, a, b, h, c):
    mesh([(x + i * a / 2, y + j * b / 2, z + k * h / 2) for i, j, k in bv], bf, c)


def beam(a, b, w, c, d=0):
    A = Vector(a)
    B = Vector(b)
    L = B - A
    U = L.cross(Vector((0, 0, 1)))
    if U.length < 0.001:
        U = Vector((1, 0, 0))
    U.normalize()
    V = L.normalized().cross(U)
    mesh([(A + B + U * i * w + V * j * (d or w) + L * k) / 2 for i, j, k in bv], bf, c)


def cyl(x, y, z, r, h, c, n=12, r2=None, ax=2):
    v = []
    for k in [-1, 1]:
        for i in range(n):
            u = r if k < 0 or r2 == None else r2
            pt = [u * cos(2 * pi * i / n), u * sin(2 * pi * i / n), h * k / 2]
            if ax == 1:
                pt = [pt[0], pt[2], -pt[1]]
            v.append((x + pt[0], y + pt[1], z + pt[2]))
    mesh(
        v,
        [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
        + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)],
        c,
    )


import bmesh

bm = bmesh.new()
bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
bm.verts.index_update()
iv = [tuple(v.co) for v in bm.verts]
ifs = [tuple(v.index for v in f.verts) for f in bm.faces]


def ball(x, y, z, r, c):
    mesh([(x + r[0] * i, y + r[1] * j, z + r[2] * k) for i, j, k in iv], ifs, c)


font = bpy.data.fonts.load(
    "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"
    if os.path.exists("/usr/share/fonts/truetype/liberation2")
    else "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
)


def logo(x, y, z, s, c=white, side=0, text="LBX"):
    f = bpy.data.curves.new("LBX", "FONT")
    f.body = text
    f.font = font
    f.align_x = "CENTER"
    f.align_y = "CENTER"
    f.size = s
    f.shear = 0.19
    f.extrude = 0.012
    f.materials.append(material(c))
    o = bpy.data.objects.new("LBX", f)
    sc.collection.objects.link(o)
    o.location = (x, y, z)
    o.rotation_euler = (pi / 2, 0, pi / 2 * side)


def tree(x, y, h=6, z=3):
    cyl(x, y, z + h * 0.24, 0.145, h * 0.48, "85786f", 7)
    ball(
        x,
        y,
        z + h * 0.67,
        (h * 0.25, h * 0.24, h * 0.435),
        pick([mint, lawn, "7dceb4", jade, "66c3aa"]),
    )


def grove(x, y, w, h, num, minh=3, maxh=8):
    for i in range(num):
        tree(x + R(-w, w) * 0.5, y + R(-h, h) * 0.5, R(minh, maxh))


def container(x, y, z, c, detail=True, brand=False):
    box(x, y, z + 1.325, 12.16, 2.44, 2.65, c)
    if detail:
        for i in range(30):
            xx = x - 5.8 + i * 0.4
            box(xx, y - 1.225, z + 1.34, 0.159, 0.069, 2.5, c)
            box(xx, y, z + 2.657, 0.159, 2.38, 0.056, c)
        for a in [-0.84, -0.2, 0.2, 0.84]:
            box(x + 6.09, y + a, z + 1.33, 0.065, 0.083, 2.54, gray)
        for k in [0.083, 2.59]:
            box(x, y - 1.23, z + k, 12.14, 0.1, 0.11, c)
    if brand:
        logo(x, y - 1.292, z + 1.34, 2.22, white, 0, "/// LBX")


def road(x, y, length, w=11, axis=False):
    def bar(a, b, l, d, z, c):
        box(
            x + b if axis else x + a,
            y + a if axis else y + b,
            z,
            d if axis else l,
            l if axis else d,
            0.06,
            c,
        )

    bar(0, 0, length, w, 3.047, asphalt)
    for i in [-1, 1]:
        bar(0, i * (w / 2 - 0.53), length, 0.185, 3.104, white)
    for j in range(int(length // 5)):
        bar(-length / 2 + 2 + j * 5, 0, 2.6, 0.17, 3.12, white)


def railtrack(x, y, l):
    box(x, y, 3.04, l, 4.2, 0.1, "b8bec0")
    for i in range(int(l / 0.98)):
        box(x - l / 2 + 0.98 * i, y, 3.12, 0.3, 2.61, 0.14, "747a81")
    for k in [-0.86, 0.86]:
        box(x, y + k, 3.24, l, 0.14, 0.22, rail)


def lamp(x, y):
    cyl(x, y, 6.55, 0.107, 7.1, rail)
    box(x, y - 0.69, 10, 0.16, 1.49, 0.17, rail)
    box(x, y - 1.52, 9.95, 0.44, 1, 0.21, white)


def office(x, y, n, w=17, d=13):
    box(x, y, 3.1, w + 5, d + 5, 0.34, roof)
    box(x, y, 3 + n * 1.63, w, d, n * 3.26, glass)
    for j in range(n):
        h = 3 + 3.26 * j
        box(x, y, h + 0.66, w + 0.5, d + 0.5, 1.34, black if j % 4 else "46535a")
    for s in range(6):
        box(x - w / 2 + s * w / 5, y - d / 2, 3 + n * 1.63, 0.57, 0.4, n * 3.26, white)
    for s in range(5):
        box(x + w / 2, y - d / 2 + s * d / 4, 3 + n * 1.63, 0.48, 0.56, n * 3.26, white)
    box(x, y, 3.21 + n * 3.26, w + 1, d + 1, 0.59, white)
    box(x + 3, y, 4 + n * 3.26, 6, 5, 1.7, gray)
    box(x - w / 2, y - d / 2, 3 + n * 1.63, 1, 1, n * 3.26, red)


def depot(x, y, w, d, h):
    box(x, y, 3 + h / 2, w, d, h, white)
    box(x, y, h + 2.46, w + 0.4, d + 0.4, 1.1, red)
    box(x, y, h + 3.23, w + 0.65, d + 0.7, 0.74, roof)
    for i in range(int(w / 7)):
        box(x - w / 2 + 4 + i * 7, y, h + 3.96, 2, d * 0.72, 0.74, white)
    for i in range(int(w / 5.55)):
        a = x - w / 2 + 3.7 + i * 5.55
        b = y - d / 2
        box(a, b, 5.5, 4.1, 0.69, 5.05, black)
        box(a, b - 0.39, 5.95, 3.55, 0.24, 4.24, gray)
        box(a, b - 0.44, 7.95, 4.24, 1.62, 0.44, white)
        for j in range(3):
            box(a, b - 0.56, 5.1 + j * 0.9, 3.55, 0.08, 0.1, white)
        if i in [4, 7]:
            box(a, b - 3.68, 4.55, 2.55, 6.61, 2.75, red)
    box(x, y - d / 2 - 0.2, 11.78, 14, 0.61, 5.22, red)
    logo(x, y - d / 2 - 0.58, 11.8, 5.8)
    box(x + w / 2 + 0.1, y, 10, 0.29, 13, 6, red)
    logo(x + w / 2 + 0.3, y, 10, 5.84, white, 1)


def farm():
    box(-272, 38, 1.46, 329, 690, 3.04, pale)
    for x, y in [
        (-170, -56),
        (-246, 48),
        (-227, -57),
        (-173, 54),
        (-296, -57),
        (-118, 58),
        (-158, -146),
        (-250, -148),
        (-309, 54),
        (-351, -48),
        (-364, 53),
    ]:
        box(x, y, 3.08, 49, 79, 0.17, pick(["c6e4b4", "c5e9c6", "a1d5b3"]))
        for i in range(24):
            box(x - 23 + i * 2, y, 3.42, 1.38, 76, 0.68, pick(["86c894", "a1d998", "97d6a3"]))
    for i in range(4):
        x = -238 + 7.8 * i
        cyl(x, 22, 10, 3.63, 14, gray, 24)
        for k in range(10):
            cyl(x, 22, 3.4 + k * 1.36, 3.69, 0.14, white, 24)
        cyl(x, 22, 18.45, 3.8, 3.12, white, 24, 0.1)
        cyl(x + 1.92, 18.9, 10.12, 0.118, 14.21, rail)
    for y in [16, 47]:
        x = -203 if y == 16 else -209
        box(x, y, 6.71, 18, 11, 7.36, red)
        for s in [-1, 1]:
            beam((x, y, 13.56), (x, y + 6 * s, 10.28), 19.61, white, 0.52)
            mesh(
                [(x + 9 * s, y - 5.5, 10.35), (x + 9 * s, y + 5.5, 10.35), (x + 9 * s, y, 13.6)],
                [(0, 1, 2)],
                red,
            )
            for i in range(7):
                box(x - 8.9 + i * 2.97, y + s * 5.55, 6.68, 0.24, 0.23, 7.4, white)
        box(x + 9.06, y, 6.01, 0.23, 6, 6.2, darkred)
        for s in [-1, 1]:
            beam((x + 9.28, y + 2.95 * s, 3.2), (x + 9.28, y - 2.95 * s, 8.87), 0.2, white)
        box(x + 9.08, y, 10.3, 0.21, 2, 1.65, white)
    for x in [-280, -146, -113, -198]:
        grove(x, -52, 5, 82, 26)
    for x in range(-366, -109, 3):
        for y in [-7, 10]:
            box(x, y, 3.89, 0.19, 0.19, 1.8, white)
            for h in [3.7, 4.47]:
                box(x, y, h, 3, 0.21, 0.14, white)
    for y in [-11, 14]:
        for x in range(-366, -115, 9):
            if not (-245 < x < -190):
                tree(x, y, R(4, 9))
    for x in [-217, -204, -194, -180, -167]:
        tree(x, -16, R(5, 8))
    for i in range(66):
        x = R(-290, -131)
        y = R(69, 128)
        r = R(15, 37)
        ball(x, y, 1, (r, r, R(9, 26)), pick([pale, lawn, "c7eadc", "a4d9bb"]))
    for j in range(46):
        ball(-109, R(-188, -12), 1.97, (R(2, 5), R(2, 6), R(1, 3)), pick([gray, roof, white]))


def site(dest):
    random.seed(172 if dest else 96)
    if not dest:
        farm()
    left, right = (-153, 440) if dest else (-110, 146)
    mid = (left + right) / 2
    box(mid, 183, 1.35, right - left, 385, 3.24, "e5e8e9")
    box(mid, 183, 2.968, right - left, 384, 0.064, "f0f2f2")
    box(mid, -9.73, 1.49, right - left, 0.86, 3.04, "aab4bf")
    for x in range(left, right, 3):
        box(x + 1.4, -9.91, 3.08, 2.95, 0.49, 0.31, rail if x % 2 else yellow)
        if x % 2:
            box(x, -10.25, 1.56, 1.4, 0.62, 2.42, rubber)
            cyl(x, -8.84, 3.48, 0.43, 0.99, black)
            cyl(x, -8.84, 3.96, 0.64, 0.21, yellow)
    road(-140 if not dest else 144, 2, 564 if not dest else 575, 10.4)
    for x in range(-93, 143, 6):
        box(x, -5.03, 3.046, 5.98, 0.22, 0.087, rail)
        box(x, 10.91, 3.046, 5.98, 0.22, 0.087, rail)
        box(x, 8.58, 3.047, 3.68, 0.15, 0.1, yellow)
    for x in range(-98, 143, 27):
        lamp(x, 8)
    for x in [-77, -42, 7, 53, 88, 123]:
        box(x, 22, 3.049, 31, 15.3, 0.1, "ced6da")
        for i in [-6.3, 6.3]:
            for j in range(5):
                for k in range(pick([0, 1, 1, 2, 2, 3])):
                    c = pick([gray, gray, white, white, red, red, rail, "647684", "bfc7cd"])
                    container(x + i, -j * 2.74 + 27, 3.14 + 2.69 * k, c, k > 0, c == red and j >= 3)
    for x in [-104, -64, -27, 6, 43, 86, 115]:
        for y in [31, 36]:
            for k in range(2):
                container(x + k * 12.36, y, 3.1, pick([gray, white, red]), False)
    for y in [43, 49]:
        railtrack(mid, y, right - left - 4)
    for i in range(-7, 10):
        x = 15 * i
        box(x, 49, 4.16, 14.72, 2.8, 0.53, rail)
        for k in [-5, 5]:
            box(x + k, 49, 3.54, 2.4, 2.67, 0.67, black)
        container(x, 49, 4.5, pick([red, white, white, rail, gray]), False)
    road(mid, 60, right - left - 1, 11)
    for i in range(-110, 135, 18):
        lamp(i, 67)
    for i in range(3):
        x = pick([-75, -70]) + 86 * i
        for k in range(3):
            box(x + k * 4.4, 73, 3.08, 4.14, 9, 0.076, gray)
            box(x + k * 4.4, 73, 3.82, 2.5, 5.8, 1.55, pick([gray, white, red]))
            box(x + k * 4.4, 73.5, 4.83, 2.49, 3.11, 0.82, glass)
            box(x + k * 4.4, 73.5, 5.33, 2.53, 3.15, 0.25, white)
    if not dest:
        depot(-56, 95, 71, 30, 13)
        depot(19, 95, 60, 32, 13)
        office(79, 87, 9, 20, 16)
        office(106, 84, 6)
        office(93, 116, 13, 23, 18)
        road(60, 145, 149, 10, True)
        grove(116, 65, 42, 5, 22)
        grove(-29, 122, 140, 12, 76, 4, 11)
        for i in range(60):
            x = R(-226, 149)
            y = R(151, 236)
            r = R(19, 52)
            ball(x, y, -1, (r, r, R(14, 57)), pick([pale, lawn, "c7eadc", "c9d6d4", "d4e1dc"]))
    else:
        for i in range(-4, 7):
            for j in range(2):
                office(
                    i * 27,
                    85 + j * 29,
                    random.randint(5, 14) + j * 6,
                    random.randint(13, 21),
                    random.randint(12, 18),
                )
        depot(-118, 92, 47, 35, 12)
        for k in range(5):
            grove(-122 + k * 54, 133, 31, 8, 28)
        grove(142, 65, 18, 81, 62)
        for i in range(38):
            y = R(147, 294)
            h = R(28, 95)
            box(R(-147, 147), y, h / 2, 17, 18, h, pick([gray, roof, white]))
    for x, y in [(-100, 76), (-8, 75), (55, 76), (126, 62), (-81, 111), (-123, 102)]:
        if x > left:
            grove(x, y, 17, 4, 11)
    for i in range(35):
        y = R(-5, 137)
        x = left if dest else right
        ball(x, y, 0.6, (R(2, 4), R(3, 6), R(1, 3)), pick([gray, white, roof]))
    for y in [71, 130]:
        for x in range(-86, 130, 9):
            if abs(x - 60) > 9:
                tree(x, y, R(4, 7))
    for i in range(6):
        container(-79 + i * 12.7, 116, 3.24, red, False, True)
    for x in [-93, 24, 92]:
        for k in [-19.75, 19.75]:
            for y in [-4.35, 11]:
                box(x + k, y, 3.15, 6, 2.55, 0.25, "a3afb5")


if sys.argv[-1] == "world":
    site(False)
    photo("br", -46, -40, 752, 472, 7)
    reset()
    site(True)
    photo("nl", 52, -30, 504, 420, 7)


# Os três planos mantêm exatamente a mesma câmera. O vão central dá
# passagem ao conjunto da carreta sem encobrir sua cabine na parada.
def crane(layer):
    for s in [-1, 1]:
        foot = s * 19.75
        shoulder = s * 7.2
        if layer in ("rear", "front"):
            y = 11 if layer == "rear" else -4.35
            for k in range(5):
                cyl(foot - 1.92 + k * 0.96, y, 3.76, 0.586, 1.81, black, 16, ax=1)
                cyl(foot - 1.92 + k * 0.96, y - 0.91, 3.76, 0.245, 0.078, rail, 12, ax=1)
            box(foot, y, 4.795, 5.78, 2.18, 1.38, red)
            box(foot, y, 5.58, 5.34, 2.01, 0.21, white)
            beam((foot, y, 5), (shoulder, y, 33), 1.74, red, 1.78)
            if layer == "rear":
                box(s * 15.7, 3.325, 14.1, 1.34, 16.2, 1.67, red)
                beam((foot, 11, 5), (s * 12.13, -4.35, 22), 0.65, white)
                beam((foot, -4.35, 5), (s * 12.13, 11, 22), 0.65, white)
            continue
        for y in [-4.35, 11]:
            beam((shoulder, y, 32), (s * 4.38, -3, 51), 1.39, white, 1.48)
        box(s * 4.8, -14, 33, 1.18, 73, 1.79, red)
        box(s * 4.8, -14, 34, 1.39, 73, 0.32, white)
        for y in [-49, -34, -18, 20]:
            beam((4.4 * s, -3, 51), (4.8 * s, y, 33.89), 0.19, rail)
        for i in range(23):
            box(4.8 * s, -49 + i * 3.18, 34.81, 0.09, 0.09, 1.42, white)
        box(4.8 * s, -14, 35.44, 0.104, 73, 0.11, white)
    if layer != "beam":
        return
    for y in [-4.35, 11]:
        box(0, y, 32.6, 16.18, 1.76, 1.98, red)
    box(0, -3, 51, 10.04, 1.75, 1.86, red)
    box(0, 15.05, 36.4, 11, 11, 5.11, white)
    box(0, 15.05, 37.4, 11.2, 11.2, 1.12, glass)
    for y in range(-50, 23, 7):
        box(0, y, 33.26, 9.6, 0.66, 0.7, red)
    box(4.8, -36, 33, 1.22, 12.11, 3.85, red)
    logo(5.44, -36, 33, 4.14, white, 1)


def ship():
    random.seed(13)
    pts = [
        (-64, 6.5),
        (-61, 10),
        (-52, 11.65),
        (37, 11.65),
        (44, 11.4),
        (52, 9.95),
        (58, 8.01),
        (63, 5.67),
        (67, 2.94),
        (69, 0.23),
    ]
    for (x, r), (u, w) in zip(pts, pts[1:]):
        h = 6 + max(0, x - 45) * 0.103
        k = 6 + max(0, u - 45) * 0.103
        mesh([(x, -r, h), (u, -w, k), (u, w, k), (x, r, h)], [(0, 1, 2, 3)], "6e8185")
        for s in [-1, 1]:
            for z1, z2, c in [(0, 0.57, black), (0.57, 5.69, red), (5.69, 6, white)]:
                vs = [
                    (x, r * s, h * z1 / 6),
                    (u, w * s, k * z1 / 6),
                    (u, w * s, k * z2 / 6),
                    (x, r * s, h * z2 / 6),
                ]
                mesh(vs if s < 0 else vs[::-1], [(0, 1, 2, 3)], c)
            beam((x, r * s, h + 0.88), (u, w * s, k + 0.88), 0.106, white)
            for i in range(0, u - x, 2):
                t = i / (u - x)
                box(x + i, s * (r + (w - r) * t), h + (k - h) * t + 0.38, 0.084, 0.084, 0.94, white)
    box(-64, 0, 2.94, 0.2, 13, 5.86, red)
    logo(6, -11.69, 3.03, 5.8, white)
    for i in range(-2, 4):
        x = i * 12.5
        for j in range(-4, 5):
            y = j * 2.5
            count = pick([2, 3, 3, 4]) if i < 3 else 2
            if i == 1 and j <= -2:
                count = {-2: 3, -3: 2, -4: 1}[j]
            for k in range(count):
                container(
                    x,
                    y,
                    6.09 + k * 2.66,
                    pick([white, gray, "adb7bd", "637887", red, "df1f32", white]),
                    k == count - 1 or j == -4,
                    False,
                )
    for j in range(-2, 3):
        container(50, j * 2.5, 7.23, gray, True)
    for y in (-5, 0, 5):
        container(-56.6, y, 6.12, rail, True)
    box(-42, 0, 13, 13, 17.4, 14, white)
    for i in range(5):
        box(-42, 0, 8.62 + i * 2.42, 13.44, 17.85, 0.3, gray)
        for k in range(5):
            box(-47 + k * 2.48, -8.74, 7.7 + i * 2.42, 1.04, 0.12, 0.96, glass)
        for j in range(9):
            box(-35.46, -7.21 + 1.8 * j, 7.7 + i * 2.42, 0.19, 0.94, 1, glass)
    box(-42, 0, 20, 13.8, 24, 0.54, white)
    box(-42, 0, 21.51, 11, 22, 2.54, white)
    box(-42, 0, 21.82, 11.3, 22.3, 1.36, glass)
    for i in range(18):
        box(-36.29, -10.61 + 1.25 * i, 21.69, 0.19, 0.104, 1.67, white)
    box(-42, 0, 22.91, 12.43, 23.3, 0.52, white)
    for i in [-1, 0, 1]:
        cyl(-42, 6 * i, 24.68, 0.57, 3, white)
        ball(-42, 6 * i, 26, (1.12, 1.12, 1.12), white)
        box(-42, 6 * i, 27.6, 0.17, 0.19, 7, white)
    for h in [25, 27.7, 29.9]:
        box(-42, 0, h, 0.19, 7, 0.22, white)
    box(-52, 0, 14.2, 6.21, 9, 16, red)
    logo(-52, -4.53, 18.9, 3.18)
    box(-52, 0, 22, 6.29, 9.19, 1.93, black)
    for y in [-2, 2]:
        cyl(-52, y, 23.46, 1.29, 2.34, black)
    for s in [-1, 1]:
        box(-49, 9.35 * s, 10, 7, 2.1, 2.08, "ff6831")
        box(-49, 9.35 * s, 11.3, 3.3, 1.8, 0.81, white)
    cyl(62, 0, 11.65, 0.22, 8, white)
    box(62, 0, 14.2, 0.23, 6, 0.16, white)
    for s in [-1, 1]:
        for k in range(3):
            cyl(57 + 2.1 * k, s * 3.8, 8.18, 0.73, 1.49, rail, 10)


def truck(x=0, y=0, z=0):
    # Longarinas, engate, vigas laterais e travessas de um semirreboque de 40 pés.
    def part(a, b, c, w, d, h, col):
        box(x + a, y + b, z + c, w, d, h, col)

    part(-0.01, 0, 0.79, 12.22, 2.30, 0.58, black)
    part(6.05, 0, 0.78, 6.60, 2.38, 0.56, rubber)
    part(0, 0, 1.115, 12.38, 2.51, 0.21, red)
    part(-6.15, 0, 0.68, 0.17, 2.51, 0.94, darkred)
    part(5.0, 0, 1.03, 2.9, 1.86, 0.20, rail)
    for side in [-1, 1]:
        part(0, 1.22 * side, 1.015, 12.33, 0.105, 0.265, red)
        for n in range(12):
            part(-5.7 + n * 1.04, side * 1.283, 1.047, 0.52, 0.035, 0.085, white)
        part(0.16, side * 1.13, 0.675, 4.85, 0.22, 0.55, rail)
        part(0.16, side * 1.245, 0.72, 4.98, 0.075, 0.43, rubber)
        part(0.16, side * 1.255, 0.44, 5.23, 0.09, 0.11, red)
        for xx in [-2.3, -0.66, 0.99, 2.62]:
            part(xx, side * 1.25, 0.68, 0.078, 0.104, 0.57, gray)
        for xx in [-5.9, -2.6, 2.84, 5.8]:
            part(xx, side * 1.30, 1.025, 0.125, 0.06, 0.088, yellow)
        part(6.465, side * 1.08, 0.73, 1.12, 0.55, 0.77, gray)
        for xx in [6.12, 6.84]:
            part(xx, side * 1.375, 0.74, 0.08, 0.06, 0.70, rail)
        for xx in [-5.98, 3.02, 5.69]:
            part(xx, side * 1.18, 0.515, 0.085, 0.42, 0.68, rubber)

    # Rodas inteiras, com pneus externos, cubos e porcas em ambos os lados.
    for a in [-5.37, -4.13, -2.89, 3.77, 5.07, 8.09]:
        cyl(x + a, y, z + 0.571, 0.18, 2.2, black, 20, ax=1)
        for side in [-1, 1]:

            def wheel(at, r, d, col):
                cyl(x + a, y + side * at, z + 0.571, r, d, col, 32, ax=1)

            wheel(1.04, 0.57, 0.62, black)
            wheel(1.35, 0.466, 0.025, rubber)
            wheel(1.368, 0.355, 0.038, gray)
            wheel(1.39, 0.251, 0.022, rail)
            wheel(1.406, 0.13, 0.048, white)
            for n in range(6):
                angle = n * pi / 3
                cyl(
                    x + a + 0.20 * cos(angle),
                    y + side * 1.413,
                    z + 0.571 + 0.20 * sin(angle),
                    0.028,
                    0.03,
                    gray,
                    8,
                    ax=1,
                )

    # Cabine alta com para-brisa, saias, espelhos e para-choque integrado.
    part(8.13, 0, 2.30, 3.03, 2.62, 2.67, red)
    part(8.18, 0, 3.78, 2.95, 2.58, 0.40, red)
    part(7.98, 0, 4.035, 2.48, 2.50, 0.19, scarlet)
    part(9.49, 0, 3.88, 0.31, 2.5, 0.16, darkred)
    part(9.672, 0, 2.91, 0.085, 2.40, 1.12, glass)
    part(9.69, 0, 3.546, 0.22, 2.64, 0.105, black)
    part(9.71, 0, 2.34, 0.14, 2.55, 0.10, rubber)
    part(9.68, 0, 1.55, 0.17, 2.34, 1.16, rubber)
    part(9.48, 0, 0.771, 0.70, 2.64, 0.89, red)
    part(9.88, 0, 0.53, 0.14, 2.67, 0.20, rubber)
    part(9.838, 0, 0.871, 0.065, 1.57, 0.47, black)
    part(9.88, 0, 0.704, 0.039, 0.62, 0.14, white)
    for k in range(4):
        part(9.785, 0, 1.172 + k * 0.25, 0.066, 2.16 - 0.10 * k, 0.069, rail)
    logo(x + 9.83, y, z + 1.875, 0.42, white, 1)
    for side in [-1, 1]:
        part(8.625, side * 1.321, 2.92, 1.81, 0.06, 1.09, rubber)
        part(8.65, side * 1.355, 2.942, 1.58, 0.037, 0.94, glass)
        part(7.42, side * 1.33, 2.2, 0.05, 0.03, 2.09, darkred)
        part(7.99, side * 1.35, 2.157, 0.28, 0.08, 0.083, black)
        part(8.98, side * 1.453, 3.39, 0.155, 0.48, 0.091, black)
        part(9.02, side * 1.64, 2.947, 0.22, 0.15, 0.85, rubber)
        part(8.99, side * 1.714, 2.947, 0.135, 0.044, 0.60, rail)
        part(9.86, side * 1.038, 0.91, 0.075, 0.43, 0.34, light)
        part(9.875, side * 1.222, 1.131, 0.082, 0.14, 0.114, yellow)
        part(9.22, side * 1.25, 0.808, 0.74, 0.26, 0.75, red)
        for zz in [0.48, 0.74, 1]:
            part(9.105, side * 1.4, zz, 0.53, 0.09, 0.067, rail)
        for yy in [0.48, 0.92]:
            part(9.625, yy * side, 3.82, 0.115, 0.155, 0.11, light)
        part(8.11, side * 1.34, 1.17, 1.50, 0.095, 0.125, darkred)
    logo(x + 8.56, y - 1.353, z + 1.70, 0.79)


def tug():
    box(0, 0, 0.73, 10, 5, 1.24, red)
    box(0, 0, 1.42, 10.1, 5.1, 0.46, black)
    box(0, 0, 2.74, 5.33, 4.3, 2.23, white)
    box(0, 0, 3.42, 5.45, 4.42, 0.98, glass)
    box(0, 0, 4.13, 6, 4.68, 0.53, red)
    cyl(0, 0, 5, 0.1, 2, rail)
    cyl(0, 0, 6.23, 0.26, 0.41, light)
    for i in [-4, -2, 0, 2, 4]:
        cyl(i, -2.58, 0.9, 0.48, 0.32, black, ax=1)


def island():
    random.seed(7)
    cyl(0, 0, 0.85, 19, 2.36, pale, 16, 16)
    for k in range(40):
        a = k * 0.16
        ball(17 * cos(a), 17 * sin(a), 0.74, (3.5, 3.5, R(1, 3)), pick([white, gray, roof]))
    for k in range(12):
        tree(R(-12, 4), R(4, 10), R(4, 10), 2)
    for i in range(4):
        cyl(2, -3, 4.7 + i * 5, 4 - 0.4 * i, 5, white if i % 2 else red, 20, 3.6 - 0.4 * i)
    cyl(2, -3, 22.3, 3.8, 0.87, black)
    cyl(2, -3, 24, 2.48, 3.2, light)
    cyl(2, -3, 26.5, 3.21, 2.49, red, 16, 0.3)


def wagon(head):
    box(0, 0, 0.79, 15, 2.84, 0.51, rail)
    for x in [-5.6, -4.2, 4.2, 5.6]:
        cyl(x, 0, 0.45, 0.45, 2.5, black, ax=1)
    if head:
        box(0, 0, 2.4, 13.9, 2.83, 2.76, red)
        box(5.35, 0, 3.39, 3.4, 2.91, 1.2, glass)
        box(5.35, 0, 4.14, 3.44, 2.98, 0.43, white)
        logo(-1, -1.44, 2.46, 2.18)
    else:
        container(0, 0, 1.07, red, False, True)


def lift():
    box(0, 0, 3, 10.45, 2.21, 0.61, rail)
    for s in [1, -1]:
        box(5.3 * s, 0, 3.09, 1.3, 2.44, 0.75, yellow)


def cabin():
    box(0, 0, 31, 8, 3, 2, black)
    box(3, 0, 29.5, 2.5, 3, 2.3, glass)
    box(3, 0, 28.47, 2.6, 3, 0.41, yellow)


if sys.argv[-1] in ("parts", "transport"):
    for name, x, y, w, h, fn in [
        ("navio", 0, -10, 124, 76, ship),
        ("ilha", 0, -10, 60, 52, island),
        ("portico", -5, -17, 72, 62, lambda: crane("rear")),
        ("apoios", -5, -17, 72, 62, lambda: crane("front")),
        ("lanca", -5, -17, 72, 62, lambda: crane("beam")),
        ("guincho", 0, -2, 16, 12, lift),
        ("cabine", 0, -25, 14, 12, cabin),
        ("reboque", 0, -2, 18, 16, tug),
        ("trem", 0, -2, 18, 14, lambda: wagon(True)),
        ("vagao", 0, -2, 18, 14, lambda: wagon(False)),
        ("carga", 0, -1, 14, 10, lambda: container(0, 0, 0, red, True, True)),
        ("carreta", 1, -1, 22, 16, truck),
        ("carregada", 1, -1, 22, 16, lambda: (truck(), container(0, 0, 1.22, red, True, True))),
    ]:
        if sys.argv[-1] == "transport" and name not in [
            "portico",
            "apoios",
            "lanca",
            "carreta",
            "carregada",
            "carga",
        ]:
            continue
        reset()
        fn()
        pixels = (
            35
            if name in ["carreta", "carregada", "carga"]
            else (18 if name in ["portico", "apoios", "lanca"] else (12 if w >= 30 else 24))
        )
        photo(name, x, y, w, h, pixels)
    reset()
    site(False)
    truck(-172, 0, 3.13)
    container(-172, 0, 4.35, red, True, True)
    photo("terra", -136.4, -63, 32, 22, 40)
if sys.argv[-1] == "parts":
    reset()
    ship()
    box(0, 0, -0.35, 410, 400, 0.68, "73bfdf")
    for i in range(1700):
        x = R(-135, 99)
        y = R(-84, 82)
        box(
            x,
            y,
            R(-0.04, 0.015),
            R(0.28, 2.7),
            R(0.24, 0.63),
            0.072,
            pick(["79c5e4", "7cc8e7", "77c4ea", "67b8d6", "8dd5ec"]),
        )
    for s in [-1, 1]:
        for i in range(420):
            x = R(-98, 68)
            y = (
                11.3
                - 0.0036 * max(x - 11, 0) ** 2
                + max(0, -x - 32) * 0.14
                + R(-1, 3) * max(0.3, (75 - x) / 96)
            ) * s
            box(
                x,
                y,
                0.06,
                R(0.35, 2),
                R(0.3, 1.26),
                R(0.08, 0.26),
                pick(["94daf3", "b1e1ed", "d7f6ff", "6fbfe6"]),
            )
    photo("mar", 0, -7, 144, 99, 9)
