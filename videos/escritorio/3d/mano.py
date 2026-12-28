"""Mano animada: python mano.py W|C1|C2|C3|M1 [parte n/m] [%tamaño] [muestras]. Usa las mismas luces que el montaje en cada cuadro."""
import sys, os, json, math, time; A_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [A_, os.path.dirname(A_)]
import numpy as np; from cuarto import *; from comun import *; from vistas import V, W as PW, H as PH; from mathutils import Quaternion
q = sys.argv[1]; k, m = map(int, (sys.argv[2] if len(sys.argv) > 2 else '0/1').split('/')); pct = float(sys.argv[3]) if len(sys.argv) > 3 else 60; ns = int(sys.argv[4]) if len(sys.argv) > 4 else 24; RD = D + '/render'; MED = np.load(RD + '/medias.npy')
s = nuevo(); img = None
if q == 'W': img = bpy.data.images.new('pant', 1280, 536, float_buffer=True)
cuarto(img); c = camara(); s.cycles.samples = ns; h = Mano(); bpy.context.view_layer.update()
if q == 'W': rng = (0, math.ceil(WH * FPS))
else: i = next(i for i, x in enumerate(T) if x[1] == q); rng = (math.ceil(T[i][0] * FPS), math.ceil(T[i + 1][0] * FPS))
F0 = dict(thumb=(4, 14, 12), index=(20, 14, 10), middle=(44, 52, 30), ring=(52, 58, 34), pinky=(54, 56, 34)); AB = dict(index=-2, ring=3, pinky=6, thumb=-12)
DEST = {'W': ['ENTER'], 'C0': ['ENTER'], 'C1': ['ENTER', '´', 'ENTER', '+', 'ENTER'], 'C2': ['ENTER', 'ENTER'], 'C3': ['ENTER']}.get(q); PU = PULSOS[q]
def golpe(t, p): x = t - p; return ss(-.13, -.015, x) * (1 - ss(.05, .2, x))       # 0 arriba, 1 tecla a fondo
def mueve(t):
    n = lambda w, f: math.sin(t * w + f)
    if q == 'M1':
        a = (.306 + .012 * n(2.3, 0) + .02 * ss(rng[0] / FPS, PU[0] - .3, t), .002 + .010 * n(1.9, 1), .0425); g = golpe(t, PU[0]); r = bpy.data.objects['raton']; r.scale = (1.15,) * 3; r.location = (a[0] + .012, a[1] - .031, .004)
        a_punta(h, base_mano(0, 0, 0, 2 + 2 * n(1.7, 2), -5, -6), dict(thumb=(0, 8, 8), index=(8 + 3 * g, 14 + 3 * g, 10), middle=(8, 16, 10), ring=(18, 26, 14), pinky=(20, 28, 16)), (a[0], a[1], a[2] - .002 * g), abre=dict(index=2, middle=-2, ring=-4, pinky=-3, thumb=10)); return
    g = max(golpe(t, p) for p in PU); P_ = [tecla(d) for d in DEST]; j = 0
    pos = P_[0].copy()
    for i in range(1, len(PU)): pos = pos + (P_[i] - pos) * ss(PU[i - 1] + .08, PU[i] - .05, t)
    alto = .016 if q != 'C3' else .016 + .03 * (1 - ss(PU[0] - .75, PU[0] - .28, t)); pos = pos + np.array([.0012 * n(3, 0), .0012 * n(2.3, 2), alto * (1 - g) - .0032 * g])
    if q == 'C3': pos[1] -= .035 * (1 - ss(PU[0] - .8, PU[0] - .3, t)); pos[0] += .03 * (1 - ss(PU[0] - .8, PU[0] - .3, t))
    f = {d: tuple(np.array(v) + (np.array((6, 3, 2)) * g if d == 'index' else 2.0 * n(2.1, len(d)))) for d, v in F0.items()}; a_punta(h, base_mano(0, 0, 0, 24 + 1.5 * n(1.3, 1), -6 - 3 * (1 - g), 8), f, pos, abre=AB)
    for d, o in TECLAS.items(): o.location.z = .0165 - (.0034 * max([golpe(t, p) for p, e in zip(PU, DEST) if e == d] or [0]) if d in DEST else 0)
def camW(t):
    A, C = V['A'], V['C']; e = ss(.36, .82, t); e = 1 - (1 - e) ** 1.35; z = 1.42
    mira(c, C['p'], C['a'], C['g']); q0, l0 = c.matrix_world.to_quaternion(), Vector(C['p']); mira(c, A['p'], A['a'], A['g']); q1, l1 = c.matrix_world.to_quaternion(), Vector(A['p'])
    c.matrix_world = Matrix.Translation(l0.lerp(l1, e)) @ q0.slerp(q1, e).to_matrix().to_4x4(); esc = PH / 1920      # el montaje recorta 1920 de 2204
    c.data.lens = (C['l'] + (A['l'] * z - C['l']) * e) * esc; c.data.shift_y = e * (.5 - .42) * z * esc
    c.data.dof.use_dof = True; c.data.dof.aperture_fstop = 5.6 + 6 * e; c.data.dof.focus_distance = .41 + .6 * e
def pantalla(t):
    import cv2 as _c
if q == 'W': s.render.resolution_x, s.render.resolution_y = 1080, 1920; s.render.use_motion_blur = True; s.render.motion_blur_shutter = .75
else:
    v = V[q[0]]; s.render.resolution_x, s.render.resolution_y = PW, PH; mira(c, v['p'], v['a'], v['g']); c.data.lens = v['l']; c.data.dof.use_dof = True; c.data.dof.aperture_fstop = 5.6; c.data.dof.focus_distance = .41 if q[0] == 'C' else .5
    B = {'C': (300 if q == 'C1' else 440, 1240, 560, 1960), 'M': (560, 1240, 960, 2204)}[q[0]]; json.dump(B, open(f'{RD}/mano/{q}.json', 'w')); s.render.use_border = s.render.use_crop_to_border = True
    s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = B[0] / PW, B[1] / PW, 1 - B[3] / PH, 1 - B[2] / PH
s.render.resolution_percentage = int(pct)
if q == 'W':
    for n in range(rng[0], rng[1] + 1):
        camW(n / FPS); c.rotation_mode = 'QUATERNION'; l, r, _ = c.matrix_world.decompose(); c.location, c.rotation_quaternion = l, r
        for w in ('location', 'rotation_quaternion'): c.keyframe_insert(w, frame=n)
        for w in ('lens', 'shift_y'): c.data.keyframe_insert(w, frame=n)
import cv2
SOLO = [int(x) for x in os.environ["SOLO"].split(",")] if os.environ.get("SOLO") else None
for n in range(*rng):
    f = f'{RD}/mano/{q}_{n:04d}.exr'
    if n % m != k or os.path.exists(f) or (SOLO and n not in SOLO): continue
    t = n / FPS; t0 = time.time(); s.frame_set(n); mueve(t); L = luces(t, MED[min(n, len(MED) - 1)])
    if q == 'W':
        from montaje import textura; x = cv2.resize(textura(t), (1280, 536), interpolation=cv2.INTER_AREA)[::-1] * .74; img.pixels.foreach_set(np.dstack([x, np.ones(x.shape[:2])]).astype(np.float32).ravel()); img.update(); L.update(panL=1., panC=1., panR=1., relleno=L['relleno'] * (1 - .68 * ss(.36, .82, t)))
    grupos({g: (tuple(map(float, v)) if not isinstance(v, float) else v) for g, v in L.items()}); s.render.filepath = f + '.tmp.exr'; bpy.ops.render.render(write_still=True); os.rename(f + '.tmp.exr', f); print(q, n, round(time.time() - t0, 1), flush=True)
