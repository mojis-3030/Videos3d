"""El cuarto entero en Blender (bpy): mesa, pantalla curva, teclado de 104 teclas, ratón, tapete, pared, mano con manga.
Cada luz es un grupo (blanca) para poder colorearla después: paneL/C/R = pantalla, k0..k7 = teclado, pared, tira."""
import bpy, bmesh, math, os, numpy as np
from mathutils import Matrix, Vector
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
PASO, KZ, NCOL = 0.01905, 0.016, 8
MON = dict(y=0.40, z0=0.085, h=0.335, w=0.80, R=1.15)     # pantalla
G = {}                                                    # grupo -> [(nodo Emission, fuerza)]

def nuevo():
    bpy.ops.wm.read_factory_settings(use_empty=True); G.clear()
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 2; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03
    s.view_settings.view_transform = 'Raw' if 'Raw' in [i.identifier for i in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; s.render.fps = 30
    return s

def mat(n, col, rough=0.5, metal=0, spec=0.5, bump=0, esc=400, sss=0, coat=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Specular IOR Level'].default_value = spec
    if coat: I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = 0.15
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (1, 0.35, 0.2); I['Subsurface Scale'].default_value = 0.006
    if bump:
        x = t.nodes.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = esc; x.inputs['Detail'].default_value = 4; g = t.nodes.new('ShaderNodeTexCoord'); t.links.new(g.outputs['Object'], x.inputs['Vector'])
        u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = 0.0006; t.links.new(x.outputs[0], u.inputs['Height']); t.links.new(u.outputs[0], I['Normal'])
    return m

def luz(n, grupo, fuerza):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0], o.inputs[0]); e.inputs[1].default_value = fuerza
    G.setdefault(grupo, []).append((e, fuerza)); return m

def malla(n, v, f, m, suave=True, padre=None):
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    if suave: me.shade_smooth()
    if padre: o.parent = padre
    return o

def caja(n, x, y, z, w, d, h, m, r=0.002, seg=3, tx=1, ty=1, dy=0, padre=None):
    v = [(sx * w / 2 * (tx if k else 1), sy * d / 2 * (ty if k else 1) + (dy if k else 0), k * h) for k in (0, 1) for sy in (-1, 1) for sx in (-1, 1)]
    o = malla(n, v, [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], m, True, padre); o.location = (x, y, z)
    b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = seg; b.limit_method = 'NONE'; o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o

def texto(s, x, y, z, tam, m, padre, al='CENTER'):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = tam; c.align_x = al; c.align_y = 'CENTER'; c.font = bpy.data.fonts.get('Inter-Bold') or bpy.data.fonts.load(FONT, check_existing=True); c.resolution_u = 3
    o = bpy.data.objects.new('t', c); o.location = (x, y, z); o.parent = padre; bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o

TECLAS = {}
def teclado():
    kb = bpy.data.objects.new('teclado', None); bpy.context.scene.collection.objects.link(kb); kb.rotation_euler = (math.radians(4.5), 0, math.radians(0.8)); kb.location = (0, 0, 0.004)
    W = 22.5 * PASO; base = mat('kbase', (0.012, 0.012, 0.014), 0.38, 0.6, bump=0.15, esc=900); caja('kb', 0, -0.002, 0, W + 0.014, 0.142, 0.0125, base, 0.004, 4, padre=kb); caja('kreposa', 0, -0.108, -0.001, W + 0.006, 0.07, 0.009, mat('repo', (0.016, 0.016, 0.018), 0.75, bump=0.5, esc=700), 0.004, 4, 1, 0.9, padre=kb)
    cap = mat('tecla', (0.018, 0.018, 0.02), 0.42, bump=0.35, esc=1500)
    pl = [luz(f'kp{i}', f'k{i}', 0.9) for i in range(NCOL)]; lg = [luz(f'kl{i}', f'k{i}', 3.5) for i in range(NCOL)]
    col = lambda x: min(NCOL - 1, max(0, int((x / W + 0.5) * NCOL)))
    F = [(3.55, [('ESC', 1, 0), *[(f'F{i + 1}', 1, 2 + i + 0.5 * (i // 4)) for i in range(12)], ('PRT', 1, 15.25), ('SCR', 1, 16.25), ('PAU', 1, 17.25)])]
    def fila(y, ks, x=0):
        r = []
        for k in ks:
            k = k if isinstance(k, tuple) else (k, 1); r.append((k[0], k[1], x)); x += k[1]
        F.append((y, r))
    fila(2.3, ['º', *'1234567890', "'", '¡', ('BORRAR', 2)]); fila(1.3, [('TAB', 1.5), *'QWERTYUIOP', '`', '+', ('Ç', 1.5)]); fila(0.3, [('MAYÚS', 1.75), *'ASDFGHJKL', 'Ñ', '´', ('ENTER', 2.25)])
    fila(-0.7, [('SHIFT', 2.25), *'ZXCVBNM', ',', '.', '-', ('SHIFT ', 2.75)]); fila(-1.7, [('CTRL', 1.25), ('◆', 1.25), ('ALT', 1.25), (' ', 6.25), ('ALT ', 1.25), ('FN', 1.25), ('MENÚ', 1.25), ('CTRL ', 1.25)])
    for y, k in ((2.3, ('INS', 'INI', 'RE')), (1.3, ('SUP', 'FIN', 'AV'))): fila(y, k, 15.25)
    fila(-0.7, ['▲'], 16.25); fila(-1.7, '◀▼▶', 15.25); fila(2.3, ['NUM', '/', '*', '−'], 18.5); fila(1.3, ['7 ', '8 ', '9 '], 18.5); fila(0.3, ['4 ', '5 ', '6 '], 18.5); fila(-0.7, ['1 ', '2 ', '3 '], 18.5); fila(-1.7, [('0 ', 2), ('. ', 1)], 18.5)
    F.append((0.8, [('+ ', 1, 21.5, 2)])); F.append((-1.2, [('INTRO', 1, 21.5, 2)]))
    inc = {3.55: -0.02, 2.3: 0.02, 1.3: 0.0, 0.8: 0, 0.3: -0.01, -0.7: 0, -1.2: 0, -1.7: 0.02}
    for y, r in F:
        for k in r:
            n, w, x = k[:3]; hh = k[3] if len(k) > 3 else 1; cx = (x + w / 2 - 11.25) * PASO; cy = (y - 0.75) * PASO; g = bpy.data.objects.new('K_' + n, None); g.parent = kb; g.location = (cx, cy, 0.0165); bpy.context.scene.collection.objects.link(g); TECLAS[n] = g
            o = caja('c_' + n, 0, 0, 0, w * PASO - 0.0012, hh * PASO - 0.0012, 0.0078, cap, 0.0014, 3, (w * PASO - 0.0062) / (w * PASO - 0.0012), (hh * PASO - 0.0068) / (hh * PASO - 0.0012), 0.0008, g)
            i = col(cx); mw, mh = w * PASO / 2 + 0.0002, hh * PASO / 2 + 0.0002; malla('pl', [(-mw, -mh, -0.0026), (mw, -mh, -0.0026), (mw, mh, -0.0026), (-mw, mh, -0.0026)], [(0, 1, 2, 3)], pl[i], padre=g)
            if n != ' ': texto(n.strip(), 0, 0.0022 if len(n.strip()) < 3 else 0.0012, 0.0080, 0.0068 if len(n.strip()) == 1 else 0.0046 if len(n.strip()) < 4 else 0.0036, lg[i], g)
    for i in range(NCOL):   # luz bajo las teclas
        a, b = -W / 2 + W * i / NCOL, -W / 2 + W * (i + 1) / NCOL; 
        malla(f'bl{i}', [(a, -0.0738, 0.002), (b, -0.0738, 0.002), (b, -0.0738, 0.0032), (a, -0.0738, 0.0032)], [(0, 1, 2, 3)], pl[i], padre=kb)
    return kb

def pant(u, v):   # punto de la pantalla curva; u,v en 0..1
    a = (u - 0.5) * MON['w'] / MON['R']; return (MON['R'] * math.sin(a), MON['y'] - MON['R'] * (1 - math.cos(a)), MON['z0'] + v * MON['h'])

def monitor(img=None):
    N = 60; neg = mat('bisel', (0.01, 0.01, 0.012), 0.35, 0.2)
    for j, (n, a, b) in enumerate((('L', 0, 0.34), ('C', 0.34, 0.66), ('R', 0.66, 1))):
        us = np.linspace(a, b, 22); v = [pant(u, w) for w in (0, 1) for u in us]; o = malla('pan' + n, v, [(i, i + 1, i + 23, i + 22) for i in range(21)], luz('pan' + n, 'pan' + n, 1.0))
        uv = o.data.uv_layers.new(name='UV'); [setattr(uv.data[l.index], 'uv', (us[l.vertex_index % 22], l.vertex_index // 22)) for l in o.data.loops]
        if img:
            t = o.data.materials[0].node_tree; x = t.nodes.new('ShaderNodeTexImage'); x.image = img; x.extension = 'EXTEND'; lp = t.nodes.new('ShaderNodeLightPath'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value = 2.84; mr.inputs[4].default_value = 1; t.links.new(lp.outputs['Is Camera Ray'], mr.inputs[0]); vs = t.nodes.new('ShaderNodeVectorMath'); vs.operation = 'SCALE'; t.links.new(x.outputs[0], vs.inputs[0]); t.links.new(mr.outputs[0], vs.inputs['Scale']); t.links.new(vs.outputs[0], t.nodes['Emission'].inputs[0])   # alumbra más de lo que se ve, como en el montaje
    m, P, F = 0.009, [], []          # marco: perfil alrededor de la curva
    us = np.linspace(-0.012, 1.012, N)
    def tira(z0, z1, y0, y1):
        k = len(P)
        for u in us:
            x, y, _ = pant(u, 0); P.extend([(x, y + y0, z0), (x, y + y0, z1), (x, y + y1, z1), (x, y + y1, z0)])
        for i in range(N - 1):
            for q in range(4): F.append((k + i * 4 + q, k + i * 4 + 4 + q, k + i * 4 + 4 + (q + 1) % 4, k + i * 4 + (q + 1) % 4))
        F.append((k, k + 1, k + 2, k + 3)); e = k + (N - 1) * 4; F.append((e, e + 3, e + 2, e + 1))
    z0, z1 = MON['z0'], MON['z0'] + MON['h']; tira(z0 - 0.026, z0 - 0.0005, -0.003, 0.03); tira(z1 + 0.0005, z1 + m, -0.003, 0.03); tira(z0 - 0.02, z1 + m, 0.004, 0.035)
    o = malla('marco', P, F, neg, False)
    texto('NOVA', 0, 0, 0, 0.007, mat('lg', (0.25, 0.25, 0.27), 0.3, 0.8), None).matrix_world = Matrix.Translation((0, MON['y'] - 0.0035, z0 - 0.013)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    caja('pie', 0, MON['y'] + 0.09, 0, 0.26, 0.2, 0.012, neg, 0.005); caja('cuello', 0, MON['y'] + 0.07, 0.01, 0.07, 0.04, 0.3, neg, 0.008)
    cam = mat('webcam', (0.012, 0.012, 0.014), 0.3); caja('web', 0.02, MON['y'] + 0.012, z1 + 0.012, 0.1, 0.03, 0.03, cam, 0.01, 5); caja('web2', 0.02, MON['y'] + 0.015, z1 + 0.0, 0.05, 0.04, 0.014, cam, 0.004)
    c = bpy.ops.mesh.primitive_cylinder_add(radius=0.0095, depth=0.006, location=(0.02, MON['y'] - 0.004, z1 + 0.027), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(mat('lente', (0.01, 0.01, 0.03), 0.05, coat=1))

def raton():
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=1)
    for v in bm.verts:
        x, y, z = v.co; w = 1 - 0.13 * math.exp(-((y + 0.05) / 0.45) ** 2) ; e = lambda q, p: math.copysign(abs(q) ** p, q)
        v.co = (e(x, 0.82) * 0.032 * w, e(y, 0.9) * 0.061, max(0, 0.002 + (max(z, -0.05) ** 1 if z > 0 else z * 0.05) * 0.038 * (1 - 0.22 * (y + 0.25) ** 2) ) )
    me = bpy.data.meshes.new('raton'); bm.to_mesh(me); me.shade_smooth(); r = bpy.data.objects.new('raton', me); bpy.context.scene.collection.objects.link(r); me.materials.append(mat('raton', (0.014, 0.014, 0.016), 0.33, bump=0.2, esc=1200)); r.location = (0.315, -0.055, 0.004); r.rotation_euler = (0, 0, math.radians(-6))
    bpy.ops.mesh.primitive_cylinder_add(radius=0.011, depth=0.007, location=(0, 0.034, 0.028), rotation=(0, math.pi / 2, 0)); w = bpy.context.object; w.parent = r; w.data.materials.append(mat('rueda', (0.02, 0.02, 0.02), 0.6))
    for s in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.0112, minor_radius=0.0007, location=(s * 0.0038, 0.034, 0.028), rotation=(0, math.pi / 2, 0)); q = bpy.context.object; q.parent = r; q.data.materials.append(luz('rr', 'k7', 6))
    return r

def tapete():
    m = mat('tapete', (0.012, 0.012, 0.016), 0.85, spec=0.2, bump=0.5, esc=1500); t = m.node_tree; b = t.nodes['Principled BSDF']
    c = t.nodes.new('ShaderNodeTexCoord'); n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 5.5; n.inputs['Detail'].default_value = 0.3; t.links.new(c.outputs['Object'], n.inputs['Vector'])
    a = t.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = 17; f = t.nodes.new('ShaderNodeMath'); f.operation = 'FRACT'; r = t.nodes.new('ShaderNodeValToRGB'); E = r.color_ramp.elements; E[0].position = 0.0; E[0].color = (0.012, 0.012, 0.016, 1); E[1].position = 0.80; E[1].color = (0.012, 0.012, 0.016, 1)
    for p, q in ((0.83, 0.42), (0.95, 0.42), (0.98, 0.012)): e = E.new(p); e.color = (q, q, q * 1.1, 1)
    t.links.new(n.outputs[0], a.inputs[0]); t.links.new(a.outputs[0], f.inputs[0]); t.links.new(f.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color'])
    caja('tapete', 0.03, -0.09, 0, 0.94, 0.42, 0.004, m, 0.0015)

def cuarto(img=None):
    madera = mat('mesa', (0.02, 0.018, 0.022), 0.32, bump=0.12, esc=60, coat=0.2); caja('mesa', 0, 0.1, -0.03, 2.2, 1.1, 0.03, madera, 0.004)
    malla('pared', [(-3, 1.05, -1), (3, 1.05, -1), (3, 1.05, 2.5), (-3, 1.05, 2.5)], [(0, 1, 2, 3)], mat('pared', (0.55, 0.55, 0.6), 0.9, bump=0.4, esc=140), False)
    malla('lpared', [(-1.0, 0.99, 1.3), (1.0, 0.99, 1.3), (1.0, 0.75, 1.42), (-1.0, 0.75, 1.42)], [(0, 1, 2, 3)], luz('lpared', 'pared', 1.6), False)
    malla('ltira', [(-0.36, 0.47, 0.13), (0.36, 0.47, 0.13), (0.36, 0.47, 0.145), (-0.36, 0.47, 0.145)], [(0, 1, 2, 3)], luz('ltira', 'tira', 9), False)
    malla('lrelleno', [(0.75, -0.5, 0.75), (0.95, -0.2, 0.75), (0.95, -0.2, 1.05), (0.75, -0.5, 1.05)], [(0, 1, 2, 3)], luz('lrelleno', 'relleno', 1.0), False)
    teclado(); monitor(img); raton(); tapete()
    # taza
    cer = mat('taza', (0.03, 0.03, 0.035), 0.25, coat=0.4); pr = [(0.0, 0.004), (0.036, 0.004), (0.039, 0.012), (0.04, 0.09), (0.0385, 0.092), (0.037, 0.09), (0.036, 0.02), (0, 0.016)]; n = 48
    v = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for r, z in pr for i in range(n)]; malla('taza', v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pr) - 1) for i in range(n)], cer).location = (-0.36, 0.13, 0)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.026, minor_radius=0.0055, location=(-0.405, 0.115, 0.047), rotation=(math.pi / 2, 0, 0.35)); bpy.context.object.data.materials.append(cer); bpy.context.object.data.shade_smooth()

def camara(lente=26):
    c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.lens = lente; c.clip_start = 0.01; return o

def mira(o, p, a, giro=0):
    p, a = Vector(p), Vector(a); q = (a - p).to_track_quat('-Z', 'Y'); o.matrix_world = Matrix.Translation(p) @ q.to_matrix().to_4x4() @ Matrix.Rotation(math.radians(giro), 4, 'Z')

def grupos(val):   # val: {grupo: (r,g,b) o fuerza}; los que faltan se apagan
    for g, L in G.items():
        q = val.get(g, 0)
        for e, f in L:
            if isinstance(q, (int, float)): e.inputs[1].default_value = f * q
            else: e.inputs[1].default_value = f; e.inputs[0].default_value = (*q, 1)

class Mano:
    """Mano con esqueleto propio: flex por dedo (nudillo, media, punta) en grados; adelante=-Z, dorso=+X, pulgar=+Y en el modelo."""
    DED = dict(thumb=['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal'], **{d: [f'{d}-finger-phalanx-{k}' for k in ('proximal', 'intermediate', 'distal')] for d in ('index', 'middle', 'ring', 'pinky')})
    def __init__(s, anillo=True):
        antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=D + '/assets/mano.glb'); nu = [o for o in bpy.data.objects if o not in antes]
        a = next(o for o in nu if o.type == 'ARMATURE'); m = next(o for o in nu if o.type == 'MESH' and 'hand' in o.name); s.hb = {b.name: np.array(a.matrix_world @ b.head_local) for b in a.data.bones}; s.pa = {b.name: b.parent and b.parent.name for b in a.data.bones}
        s.v0 = np.array([m.matrix_world @ v.co for v in m.data.vertices]); s.gn = [g.name for g in m.vertex_groups]; s.w = np.zeros((len(s.v0), len(s.gn)))
        for i, v in enumerate(m.data.vertices):
            for g in v.groups: s.w[i, g.group] = g.weight
        s.w /= s.w.sum(1, keepdims=True); fs = [tuple(p.vertices) for p in m.data.polygons]
        for o in nu: bpy.data.objects.remove(o)
        # une vértices repetidos
        k = {}; ix = []; un = []
        for i, v in enumerate(s.v0):
            q = tuple(np.round(v, 5)); 
            if q not in k: k[q] = len(un); un.append(i)
            ix.append(k[q])
        s.v0 = s.v0[un]; s.w = s.w[un]; fs = [tuple(ix[j] for j in f) for f in fs]; fs = [f for f in fs if len(set(f)) == len(f)]
        # hombros de luz: el eje de cada dedo es del modelo; bones del modelo están torcidos, por eso usa solo las articulaciones
        s.o = malla('mano', [tuple(v) for v in s.v0], fs, None); q = s.o.modifiers.new('s', 'SUBSURF'); q.levels = 1; q.render_levels = 2
        s.piel(); s.o.data.materials.append(s.mp); s.manga(); s.anillo = None
        if anillo:
            bpy.ops.mesh.primitive_torus_add(major_radius=0.0103, minor_radius=0.0016, major_segments=48); s.anillo = bpy.context.object; s.anillo.scale = (1, 1, 1.7); s.anillo.data.shade_smooth(); s.anillo.data.materials.append(mat('plata', (0.55, 0.56, 0.6), 0.22, 1))
    def piel(s):
        m = mat('piel', (0.46, 0.27, 0.19), 0.5, spec=0.4, sss=0.35); t = m.node_tree; b = t.nodes['Principled BSDF']; c = t.nodes.new('ShaderNodeTexCoord'); s.mp = m
        at = t.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'base'   # coordenadas en reposo: la textura no se desliza
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 70; n.inputs['Detail'].default_value = 5; t.links.new(at.outputs['Vector'], n.inputs['Vector']); r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (0.36, 0.17, 0.115, 1); r.color_ramp.elements[1].color = (0.55, 0.34, 0.245, 1); r.color_ramp.elements[0].position = 0.3; r.color_ramp.elements[1].position = 0.7; t.links.new(n.outputs[0], r.inputs[0])
        un = t.nodes.new('ShaderNodeAttribute'); un.attribute_name = 'una'; mx = t.nodes.new('ShaderNodeMixRGB'); t.links.new(un.outputs['Fac'], mx.inputs[0]); t.links.new(r.outputs[0], mx.inputs[1]); mx.inputs[2].default_value = (0.72, 0.47, 0.40, 1); t.links.new(mx.outputs[0], b.inputs['Base Color'])
        ro = t.nodes.new('ShaderNodeMath'); ro.operation = 'MULTIPLY_ADD'; ro.inputs[1].default_value = -0.28; ro.inputs[2].default_value = 0.5; t.links.new(un.outputs['Fac'], ro.inputs[0]); t.links.new(ro.outputs[0], b.inputs['Roughness'])
        v = t.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 900; t.links.new(at.outputs['Vector'], v.inputs['Vector']); w = t.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 230; w.inputs['Detail'].default_value = 6; t.links.new(at.outputs['Vector'], w.inputs['Vector'])
        u = t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = 0.35; u.inputs['Distance'].default_value = 0.0004; t.links.new(v.outputs[0], u.inputs['Height']); u2 = t.nodes.new('ShaderNodeBump'); u2.inputs['Strength'].default_value = 0.5; u2.inputs['Distance'].default_value = 0.0009; t.links.new(w.outputs[0], u2.inputs['Height']); t.links.new(u.outputs[0], u2.inputs['Normal']); t.links.new(u2.outputs[0], b.inputs['Normal'])
        A = s.o.data.attributes.new('base', 'FLOAT_VECTOR', 'POINT'); A.data.foreach_set('vector', s.v0.ravel()); U = s.o.data.attributes.new('una', 'FLOAT', 'POINT'); una = np.zeros(len(s.v0))
        nm = np.array([v.normal for v in s.o.data.vertices])
        for d in ('index', 'middle', 'ring', 'pinky'):
            tip = s.hb[d + '-finger-tip']; z = s.v0 - tip; una = np.maximum(una, ((np.linalg.norm(z - np.array([0.003, 0, 0.003]), axis=1) < 0.0085) & (nm[:, 0] > 0.55)).astype(float))
        U.data.foreach_set('value', una)
    def manga(s):
        n, m = 40, 26; s.mg = malla('manga', [(0, 0, 0)] * (n * m), [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)], mat('tela', (0.02, 0.02, 0.026), 0.95, spec=0.15, bump=0.9, esc=1100)); s.mg.modifiers.new('g', 'SOLIDIFY').thickness = 0.003; s.mg.modifiers.new('s', 'SUBSURF').render_levels = 2; s.nm = (n, m)
    def pose(s, M, flex, abre=None, muneca=0):
        """M: matriz mundo (4x4 numpy) de la mano; flex: {dedo:(a,b,c)}"""
        T = {}; Ry = lambda g: np.array(Matrix.Rotation(math.radians(g), 3, 'Y')); Rx = lambda g: np.array(Matrix.Rotation(math.radians(g), 3, 'X')); Rz = lambda g: np.array(Matrix.Rotation(math.radians(g), 3, 'Z')); I = (np.eye(3), np.zeros(3)); abre = abre or {}
        for d, hs in s.DED.items():
            R, p = np.eye(3), np.zeros(3)
            for i, h in enumerate(hs):
                g = flex.get(d, (12, 18, 10))[i]; j = s.hb[h]
                if d == 'thumb': r = Rz(-g * 0.6) @ Rx(-g * 0.55) if i else Rz(-g) @ Rx(abre.get(d, 0))
                else: r = Ry(g) @ (Rx(abre.get(d, 0)) if i == 0 else np.eye(3))
                nR = R @ r; p = R @ j + p - nR @ j; R = nR; T[h] = (R, p)
            T[('thumb-tip' if d == 'thumb' else d + '-finger-tip')] = (R, p)
        out = np.zeros_like(s.v0)
        for k, g in enumerate(s.gn): R, p = T.get(g, I); out += s.w[:, k:k + 1] * (s.v0 @ R.T + p)
        M = np.array(M); W = out @ M[:3, :3].T + M[:3, 3]; s.o.data.vertices.foreach_set('co', W.ravel()); s.o.data.update()
        tip = {d: M[:3, :3] @ (T[d + '-finger-tip'][0] @ s.hb[d + '-finger-tip'] + T[d + '-finger-tip'][1]) + M[:3, 3] for d in ('index', 'middle', 'ring', 'pinky')}
        if s.anillo:
            h = s.hb['index-finger-phalanx-proximal'] * 0.52 + s.hb['index-finger-phalanx-intermediate'] * 0.48; R, p = T['index-finger-phalanx-proximal']; L = np.eye(4); L[:3, :3] = M[:3, :3] @ R; L[:3, 3] = M[:3, :3] @ (R @ h + p) + M[:3, 3]; s.anillo.matrix_world = Matrix(L) @ Matrix.Diagonal((1.0, 0.98, 1.7, 1))
        n, m = s.nm; wr = s.hb['wrist'] + np.array([-0.002, 0, 0]); V = []
        for j in range(m):
            f = j / (m - 1); z = 0.012 + f * 0.27; rx = 0.026 + 0.017 * f + 0.0035 * math.sin(j * 1.7) * (f > 0.03) + (0.002 if j < 3 else 0); ry = rx * 1.22 + 0.004
            for i in range(n):
                a = 2 * math.pi * i / n; k = 1 + 0.05 * math.sin(3 * a + j * 0.9) * (f > 0.05) + 0.03 * math.sin(5 * a - j * 1.4); V.append(M[:3, :3] @ (wr + np.array([rx * k * math.cos(a) - 0.10 * f * f, ry * k * math.sin(a), z])) + M[:3, 3])
        s.mg.data.vertices.foreach_set('co', np.array(V).ravel()); s.mg.data.update(); return tip

def base_mano(x, y, z, yaw=0, pitch=0, roll=0):
    """mano con la palma abajo mirando a +y; (x,y,z) = nudillo del índice"""
    B = np.array([[0, -1, 0], [0, 0, -1], [1, 0, 0]], float)      # modelo -> mundo: +X(dorso)->+z, -Z(adelante)->+y, +Y(pulgar)->-x
    R = np.array(Matrix.Rotation(math.radians(yaw), 3, 'Z') @ Matrix.Rotation(math.radians(pitch), 3, 'X') @ Matrix.Rotation(math.radians(roll), 3, 'Y')) @ B
    j = np.array([0.032, 0.014, -0.033]); M = np.eye(4); M[:3, :3] = R; M[:3, 3] = np.array([x, y, z]) - R @ j; return M
def a_punta(h, M, flex, dest, dedo='index', **k):
    M = M.copy(); t = h.pose(M, flex, **k)[dedo]; M[:3, 3] += np.array(dest) - t; h.pose(M, flex, **k); return M
def tecla(n):
    bpy.context.view_layer.update(); return np.array(TECLAS[n].matrix_world.translation) + np.array([0, 0, 0.008])
