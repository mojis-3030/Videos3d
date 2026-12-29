"""Estilo ANIMACIÓN 3D (tipo película animada) para Blender (bpy): formas redondeadas, materiales limpios, luz de cine y personaje con cara expresiva."""
import bpy, math, random, colorsys
from mathutils import Vector, Matrix
def escena(w=540, h=960, muestras=48):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = muestras; c.use_denoising = True; c.max_bounces = 5; c.diffuse_bounces = 3; c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.sample_clamp_indirect = 4
    s.render.resolution_x, s.render.resolution_y = w, h; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - High Contrast'; s.view_settings.exposure = -.05; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 95; return s
def lin(h): return tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (1, 3, 5))
def mat(col, rug=.5, sss=0., brillo=0., grano=0., esc=60, var=0., tela=0., luz=0.):
    m = bpy.data.materials.new('m'); m.use_nodes = True; t = m.node_tree; N, K = t.nodes.new, t.links.new; b = t.nodes['Principled BSDF']; I = b.inputs; c = lin(col); I['Base Color'].default_value = (*c, 1); I['Roughness'].default_value = rug; I['Coat Weight'].default_value = brillo; I['Coat Roughness'].default_value = .12
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (1, .32, .18); I['Subsurface Scale'].default_value = .07
    if tela: I['Sheen Weight'].default_value = tela; I['Sheen Roughness'].default_value = .4
    if luz: I['Emission Color'].default_value = (*c, 1); I['Emission Strength'].default_value = luz
    if grano or var:
        tc = N('ShaderNodeTexCoord'); n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = esc; n.inputs['Detail'].default_value = 4; K(tc.outputs['Object'], n.inputs['Vector'])
        if grano: u = N('ShaderNodeBump'); u.inputs['Strength'].default_value = grano; u.inputs['Distance'].default_value = .01; K(n.outputs[0], u.inputs['Height']); K(u.outputs[0], I['Normal'])
        if var: n2 = N('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.6; K(tc.outputs['Object'], n2.inputs['Vector']); r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65; r.color_ramp.elements[0].color = (*[x * (1 - var) for x in c], 1); r.color_ramp.elements[1].color = (*[min(1, x * (1 + var)) for x in c], 1); K(n2.outputs[0], r.inputs[0]); K(r.outputs[0], I['Base Color'])
    return m
def ojo_mat(iris='#6b3f1d'):
    m = mat('#fdfcfa', .08, 0, 1.0); t = m.node_tree; N, K = t.nodes.new, t.links.new; tc = N('ShaderNodeTexCoord'); no = N('ShaderNodeVectorMath'); no.operation = 'NORMALIZE'; K(tc.outputs['Object'], no.inputs[0]); s = N('ShaderNodeSeparateXYZ'); K(no.outputs[0], s.inputs[0]); r = N('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'LINEAR'; mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = -1; K(s.outputs['Y'], mu.inputs[0]); E = r.color_ramp.elements; i = lin(iris); E[0].position = 0; E[0].color = (.95, .94, .92, 1); E[1].position = 1; E[1].color = (.004, .003, .003, 1)
    for p, c in ((.775, (.95, .94, .92)), (.79, tuple(x * .15 for x in i)), (.83, i), (.93, tuple(min(1, x * 2.4) for x in i)), (.945, (.004, .003, .003))): e = E.new(p); e.color = (*c, 1)
    K(mu.outputs[0], r.inputs[0]); K(r.outputs[0], t.nodes['Principled BSDF'].inputs['Base Color']); return m
def _pon(o, m, padre, sub):
    if m: o.data.materials.append(m)
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub
    if o.type == 'MESH': o.data.shade_smooth()
    if padre: o.parent = padre
    return o
def bola(p, r, m, padre=None, fn=None, giro=(0, 0, 0), seg=40):
    r = (r,) * 3 if isinstance(r, (int, float)) else r; bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg * 5 // 8, radius=1); o = bpy.context.object
    for v in o.data.vertices: c = v.co.copy(); c = Vector(fn(*c)) if fn else c; v.co = Vector((c.x * r[0], c.y * r[1], c.z * r[2]))
    o.location, o.rotation_euler = p, giro; return _pon(o, m, padre, 1)
def bloque(p, d, m, padre=None, r=.06, giro=(0, 0, 0), punta=1.):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object
    for v in o.data.vertices: k = punta if v.co.z > 0 else 1; v.co = Vector((v.co.x * d[0] * k, v.co.y * d[1] * k, (v.co.z + .5) * d[2]))
    o.location, o.rotation_euler = p, giro; b = o.modifiers.new('b', 'BEVEL'); b.width = min(r, min(d) * .48); b.segments = 5; _pon(o, m, padre, 0); o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
def rollo(P, r, m, padre=None, tapas=True):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(P) - 1); s.use_endpoint_u = True; s.order_u = min(4, len(P)); s.resolution_u = 12; R = (lambda i: r) if isinstance(r, (int, float)) else (lambda i: r[i])
    for i, q in enumerate(P): s.points[i].co = (*q, 1); s.points[i].radius = R(i)
    o = bpy.data.objects.new('rollo', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m)
    if padre: o.parent = padre
    if tapas: [bola(P[k], R(k), m, padre, seg=24) for k in (0, -1) if R(k) > .004]
    return o
def vacio(p=(0, 0, 0), padre=None):
    o = bpy.data.objects.new('v', None); o.location = p; bpy.context.scene.collection.objects.link(o)
    if padre: o.parent = padre
    return o
def malla(v, f, m, padre=None, suave=True):
    me = bpy.data.meshes.new('m'); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); _pon(o, m, padre, 0)
    if not suave: me.shade_flat()
    return o
def luz(p, a, fuerza, col, tam): l = bpy.data.lights.new('l', 'AREA'); l.energy = fuerza; l.color = col; l.size = tam; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def sol(giro, fuerza, col, ang=2.5): l = bpy.data.lights.new('s', 'SUN'); l.energy = fuerza; l.color = col; l.angle = math.radians(ang); o = bpy.data.objects.new('s', l); o.rotation_euler = [math.radians(x) for x in giro]; bpy.context.scene.collection.objects.link(o); return o
def cielo(arriba='#3f8fe0', abajo='#ffe2b8', k=.9):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; b = t.nodes['Background']; c = t.nodes.new('ShaderNodeTexCoord'); s = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB'); t.links.new(c.outputs['Generated'], s.inputs[0]); t.links.new(s.outputs['Z'], r.inputs[0]); E = r.color_ramp.elements; E[0].position = 0; E[0].color = (*lin(abajo), 1); E[1].position = .42; E[1].color = (*lin(arriba), 1); t.links.new(r.outputs[0], b.inputs[0]); b.inputs[1].default_value = k
def camara(p, a, lente=50, foco=None, f=2.8):
    s = bpy.context.scene; o = s.camera
    if not o: c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o
    o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.data.sensor_fit = 'VERTICAL'; o.data.sensor_height = 36; o.data.lens = lente; o.data.dof.use_dof = f > 0; o.data.dof.focus_distance = foco or (Vector(a) - Vector(p)).length; o.data.dof.aperture_fstop = max(.01, f / 12)
def hojas(centros, n, tam, m, semilla=1, padre=None):   # copa de árbol: miles de hojitas sobre bolas
    r = random.Random(semilla); v, f = [], []
    for c, R in centros:
        for _ in range(int(n * R * R)):
            z = r.uniform(-1, 1); a = r.uniform(0, 6.283); q = math.sqrt(1 - z * z); d = Vector((q * math.cos(a), q * math.sin(a), z)); p = Vector(c) + d * R * r.uniform(.86, 1.10); t = d.orthogonal().normalized(); t.rotate(Matrix.Rotation(r.uniform(0, 6.28), 3, d)); b = d.cross(t); t = (t + d * r.uniform(-.2, .8)).normalized(); s = tam * r.uniform(.7, 1.3); k = len(v); v += [p - t * s, p + b * s * .55 + d * s * .15, p + t * s, p - b * s * .55 + d * s * .15]; f.append((k, k + 1, k + 2, k + 3))
    return malla([tuple(x) for x in v], f, m, padre)
def pasto(x0, x1, y0, y1, n, alto, m, semilla=2, z=0):
    r = random.Random(semilla); v, f = [], []
    for _ in range(n):
        x, y, a, h = r.uniform(x0, x1), r.uniform(y0, y1), r.uniform(0, 3.14), alto * r.uniform(.5, 1.25); w = .013; c, s = math.cos(a) * w, math.sin(a) * w; ix, iy = r.uniform(-.5, .5) * h, r.uniform(-.5, .5) * h; k = len(v); v += [(x - c, y - s, z), (x + c, y + s, z), (x + c * .7 + ix * .35, y + s * .7 + iy * .35, z + h * .6), (x - c * .7 + ix * .35, y - s * .7 + iy * .35, z + h * .6), (x + ix, y + iy, z + h)]; f += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]
    return malla(v, f, m)
class Persona:
    """Personaje de película animada. Piezas móviles: raiz, tronco, cabeza, brazo['i'|'d'], codo, mano, ojos (mirada), párpados, boca, cejas."""
    def __init__(s, p=(0, 0, 0), piel='#c98a63', pelo='#241612', ropa='#f5a524', ropa2='#fff3dc', pant='#33508c', zapato='#e8443a', iris='#7a4720', esc=1.):
        P = mat(piel, .42, .35, .12, .05, 260); s.P = P; H = mat(pelo, .62, 0, .05, .5, 22, .25); R = mat(ropa, .85, 0, 0, .25, 240, .06, .4); R2 = mat(ropa2, .8, tela=.3); J = mat(pant, .85, 0, 0, .35, 300, .10, .3); Z = mat(zapato, .4, brillo=.3); B = mat('#f7f4ee', .45); s.raiz = vacio(p); s.raiz.scale = (esc,) * 3
        for x in (-.115, .115):
            rollo([(x, 0, .13), (x * 1.04, -.005, .26), (x, 0, .42), (x * .86, 0, .60)], [.088, .083, .094, .115], J, s.raiz); rollo([(x - .07, 0, .125), (x, -.07, .125), (x + .07, 0, .125), (x, .07, .125), (x - .07, 0, .125)], .022, J, s.raiz, False)
            bola((x * 1.1, -.055, .075), (.098, .175, .078), Z, s.raiz, lambda a, b, c: (a * (1 - .12 * (b > 0) * b), b, max(c, -.6) * (1.25 if b > 0 else 1.0))); bola((x * 1.1, -.055, .030), (.106, .186, .034), B, s.raiz); [rollo([(x * 1.1 - .035, -.10 - j * .035, .137 - j * .014), (x * 1.1, -.105 - j * .035, .150 - j * .015), (x * 1.1 + .035, -.10 - j * .035, .137 - j * .014)], .0075, B, s.raiz) for j in range(3)]
        s.tronco = vacio((0, 0, .58), s.raiz); t = s.tronco; bola((0, 0, .24), (.235, .175, .33), R, t, lambda a, b, c: ((lambda k: (a * k * (1.05 - .22 * max(0, c)), b * k * 1.05, c))(max(1e-3, 1 - c * c) ** -.33 if c < 0 else 1.0))); rollo([(.2 * math.cos(a), .152 * math.sin(a), -.03) for a in [i * math.pi / 6 for i in range(13)]], .034, R2, t, False)
        rollo([(-.15, .03, .50), (-.12, -.12, .47), (0, -.17, .43), (.12, -.12, .47), (.15, .03, .50)], [.05, .052, .045, .052, .05], R, t); bola((0, .13, .46), (.17, .10, .11), R, t); [rollo([(x, -.165, .43), (x * 1.15, -.20, .34), (x * 1.05, -.198, .27)], .0095, R2, t) for x in (-.045, .045)]; rollo([(-.12, -.158, .02), (-.085, -.172, .13), (0, -.182, .14), (.085, -.172, .13), (.12, -.158, .02)], .010, R, t)
        rollo([(0, .01, .46), (0, .0, .62)], .072, P, t, False); s.cabeza = vacio((0, 0, .58), t); c = s.cabeza
        cara = lambda a, b, z: (a * (1 + .05 * math.exp(-((z + .25) / .35) ** 2) - .20 * max(0, -z - .45) * 1.6), b * (1 - .04 * max(0, z)) - .05 * math.exp(-((z + .3) / .4) ** 2) * max(0, -b), z)
        s.cr = bola((0, 0, .30), (.315, .285, .345), P, c, cara, seg=56); [bola((x, .02, .27), (.05, .035, .078), P, c, giro=(0, 0, .35 if x < 0 else -.35)) for x in (-.325, .325)]
        dg = bpy.context.evaluated_depsgraph_get(); ev = s.cr.evaluated_get(dg)
        def sup(x, z, k=0.):      # punto de la cara en (x, z), con salida k
            ok, q, n, _ = ev.ray_cast(Vector((x, -2, z - .30)), Vector((0, 1, 0))); q = q if ok else Vector((x, -.2, z - .3)); n = n if ok else Vector((0, -1, 0)); return Vector((q.x, q.y, q.z + .30)) + n * k
        s.sup = sup; om = ojo_mat(iris); s.ojos, s.parp = [], []
        for x in (-.118, .118):
            e = vacio((x, -.196, .325), c); s.ojos.append(bola((0, 0, 0), .100, om, e)); e.scale = (1.0, .98, 1.18)
            q = bola((0, 0, 0), .108, P, e); bm = q.data; [setattr(v, 'co', v.co if v.co.z > -.004 else Vector((v.co.x, v.co.y, -.004)) * 1) for v in bm.vertices]; s.parp.append(q); rollo([(.108 * math.sin(a) * 1.005, -.108 * math.cos(a) * 1.005, 0) for a in [-1.35 + i * .27 for i in range(11)]], .0075, H, q, False)
            ab = bola((0, 0, 0), .1055, P, e); [setattr(v, 'co', v.co if v.co.z < .0 else Vector((v.co.x, v.co.y, 0))) for v in ab.data.vertices]; ab.rotation_euler = (1.02, 0, 0)
        bola(sup(0, .235, .012), (.043, .044, .036), P, c); s.cejas = []
        for x in (-1, 1): g = vacio((x * .12, 0, .474), c); rollo([sup(x * (.12 + d), .474 + dz, .010) - Vector((x * .12, 0, .474)) for d, dz in ((-.068, -.006), (-.02, .012), (.03, .012), (.078, -.012))], [.017, .021, .018, .007], H, g); s.cejas.append(g)
        # boca: sonrisa abierta pegada a la cara
        s.bocas = []; D_ = mat('#5a1016', .5); W_ = mat('#fffdf8', .25, brillo=.5); L_ = mat('#e0606a', .4, .3, .3); lab = mat(piel, .4, .35); M = lab.node_tree.nodes['Principled BSDF'].inputs['Base Color']; M.default_value = tuple(a * b for a, b in zip(M.default_value, (.72, .45, .42, 1)))
        def forma(an, al, zc, sonr):
            g = vacio((0, 0, 0), c); N_ = 26; up = lambda u: zc + sonr * u * u; dn = lambda u: up(u) - al * (1 - u * u) ** .55
            def parche(f0, f1, k, m, w=1.):
                v, f = [], []
                for i in range(N_ + 1):
                    u = (-1 + 2 * i / N_) * w
                    for j in range(9): z = f0(u) + (f1(u) - f0(u)) * j / 8; v.append(tuple(sup(u * an, z, k)))
                for i in range(N_):
                    for j in range(8): q = i * 9 + j; f.append((q, q + 1, q + 10, q + 9))
                malla(v, f, m, g)
            if al > .012: parche(up, dn, .003, D_); parche(up, lambda u: max(dn(u), up(u) - min(.036, al * .42)), .006, W_, .93); parche(lambda u: min(up(u), max(dn(u), zc - al * .52 + .02 * (1 - (u / .6) ** 2))), dn, .005, L_, .6)
            borde = [sup(u * an, up(u), .002) for u in [-1 + i / 8 for i in range(17)]]; rollo(borde, [.004] + [.0075] * 15 + [.004], lab, g, False)
            if al > .012: rollo([sup(u * an, dn(u), .002) for u in [-1 + i / 8 for i in range(17)]], [.004] + [.0085] * 15 + [.004], lab, g, False)
            s.bocas.append(g)
        forma(.090, .0, .135, .030); forma(.095, .062, .150, .028); forma(.105, .100, .158, .032); forma(.05, .075, .150, .0)
        # pelo: casquete y mechones con volumen
        bola((0, .035, .385), (.325, .285, .285), H, c, lambda a, b, z: (a, b, max(z, (.66 if b < -.1 else .59 - 2.1 * (b + .1) * (b > -.1)) if b < .4 else -.46)))
        rd = random.Random(4)
        for i in range(9): a = -1.05 + i * .26; x0 = .26 * math.sin(a); rollo([(x0 * .95, -.12 * math.cos(a) - .05, .625), (x0 * 1.0 + .03, -.27 * math.cos(a) - .02, .665 + .02 * rd.random()), (x0 * 1.05 + .07, -.30 * math.cos(a), .628), (x0 * 1.05 + .10, -.295 * math.cos(a), .585 + .02 * rd.random())], [.075, .072, .045, .006], H, c)
        for i in range(7): a = -1 + i * .33; rollo([(.18 * math.sin(a), .1, .63), (.2 * math.sin(a) + .04, -.05, .70 + .02 * rd.random()), (.22 * math.sin(a) + .09, -.16, .675)], [.08, .075, .008], H, c)
        [rollo([(x, -.06, .46), (x * 1.03, -.085, .36), (x * .99, -.08, .27)], [.045, .032, .006], H, c) for x in (-.30, .30)]
        # brazos: hombro -> codo -> mano
        s.brazo, s.codo, s.mano = {}, {}, {}
        for n, x in (('d', -1), ('i', 1)):
            h = vacio((x * .205, 0, .43), t); rollo([(0, 0, 0), (x * .045, 0, -.10), (x * .05, 0, -.215)], [.080, .073, .064], R, h); k = vacio((x * .05, 0, -.215), h); rollo([(0, 0, 0), (0, -.005, -.09), (0, -.008, -.165)], [.064, .062, .060], R, k); rollo([(.052 * math.cos(a), .052 * math.sin(a) - .008, -.178) for a in [i * math.pi / 5 for i in range(11)]], .019, R2, k, False)
            w = vacio((0, -.008, -.20), k); bola((0, 0, -.052), (.040, .060, .062), P, w); [rollo([(0, y, -.09), (-x * .006, y * 1.18, -.128), (-x * .016, y * 1.2, -.158 + abs(y) * .25)], [.0205, .0195, .0165], P, w) for y in (-.040, -.013, .014, .040)]; rollo([(0, -.045, -.035), (-x * .012, -.080, -.062), (-x * .014, -.092, -.092)], [.024, .021, .017], P, w); s.brazo[n], s.codo[n], s.mano[n] = h, k, w
        s.brazo['d'].rotation_euler = (0, .16, 0); s.brazo['i'].rotation_euler = (0, -.16, 0); s.boca(1); s.mira(0, 0); s.parpado(.0)
    def boca(s, i):
        for j, g in enumerate(s.bocas): [setattr(o, 'hide_render', i != j) for o in g.children_recursive]
    def mira(s, x, z): [setattr(o, 'rotation_euler', (-z, 0, x)) for o in s.ojos]
    def parpado(s, k): [setattr(o, 'rotation_euler', (-.98 + 1.36 * k, 0, 0)) for o in s.parp]   # 0 abierto, 1 cerrado
    def ceja(s, alto=0., giro=0.): [(setattr(g, 'location', (g.location.x, 0, .474 + alto)), setattr(g, 'rotation_euler', (0, giro * (1 if i else -1), 0))) for i, g in enumerate(s.cejas)]
