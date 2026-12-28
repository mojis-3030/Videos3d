"""Vistas fijas: cada una en 5 dibujos; cada canal R/G/B guarda una luz distinta (materiales neutros)."""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cuarto import *
V = dict(A=dict(p=(0, -0.64, 0.47), a=(0.0, 0.32, 0.245), l=29, g=0.6), B=dict(p=(0.17, -0.42, 0.33), a=(0.015, 0.36, 0.232), l=31, g=-1.2),
         C=dict(p=(0.03, -0.20, 0.40), a=(0.05, -0.045, 0.0), l=38, g=3), D=dict(p=(-0.27, -0.36, 0.17), a=(0.07, 0.12, 0.085), l=25, g=-2), M=dict(p=(0.16, -0.46, 0.33), a=(0.25, 0.04, 0.045), l=30, g=2))
JUEGOS = [('panL', 'panC', 'panR'), ('pared', 'tira', 'relleno'), ('k0', 'k1', 'k2'), ('k3', 'k4', 'k5'), ('k6', 'k7')]
W, H = 1240, 2204
if __name__ == '__main__':
    s = nuevo(); cuarto(); c = camara(); s.render.resolution_x, s.render.resolution_y = W, H; s.cycles.samples = int(sys.argv[2]) if len(sys.argv) > 2 else 64
    if len(sys.argv) > 3: s.render.resolution_percentage = int(sys.argv[3])
    for n in sys.argv[1].split(','):
        v = V[n]; mira(c, v['p'], v['a'], v['g']); c.data.lens = v['l']
        if n in 'CDM': c.data.dof.use_dof = True; c.data.dof.aperture_fstop = 5.6 if n != 'D' else 9; c.data.dof.focus_distance = {'C': 0.41, 'D': 0.5, 'M': 0.5}[n]
        else: c.data.dof.use_dof = False
        for i, J in enumerate(JUEGOS):
            f = f'{D}/render/v{n}{i}.exr'
            if os.path.exists(f): continue
            grupos({g: tuple(1.0 if k == j else 0 for k in range(3)) for j, g in enumerate(J)}); s.render.filepath = f; t = time.time(); bpy.ops.render.render(write_still=True); print(n, i, round(time.time() - t), flush=True)
