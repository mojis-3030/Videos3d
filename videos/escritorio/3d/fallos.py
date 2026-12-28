"""Los tres fallos que de verdad salieron al construir este cuarto, repetidos para enseñarlos."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cuarto import *; from vistas import V; import colorsys
s = nuevo(); cuarto(); c = camara(); s.render.resolution_x, s.render.resolution_y = 540, 646; s.cycles.samples = 24; h = Mano()
L = {**{f'k{i}': colorsys.hsv_to_rgb(0.05 + i / 9, 0.9, 1) for i in range(8)}, 'panL': (1, 0.2, 0.02), 'panC': (1, 0.35, 0.03), 'panR': (0.6, 0.05, 0.5), 'pared': (0.05, 0.06, 5), 'tira': (0.5, 0.05, 1), 'relleno': (5, 1.2, 2)}; grupos(L)
s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 93
def foto(n): s.render.filepath = f'{D}/assets/{n}.jpg'; bpy.ops.render.render(write_still=True)
p = tecla('ENTER'); F = dict(thumb=(0, 10, 10), index=(30, 25, 12), middle=(38, 45, 25), ring=(45, 50, 30), pinky=(48, 50, 30))
h.pose(base_mano(p[0], p[1] - 0.07, p[2] + 0.012, 12, -12, 0), F); mira(c, (-0.2, -0.33, 0.2), (0.06, -0.03, 0.02)); c.data.lens = 36; foto('fallo1')    # la mano atraviesa el teclado
h.pose(base_mano(p[0], p[1] - 0.07, p[2] + 0.045, 12, -12, 0), F); mira(c, (0.06, -0.33, 0.30), (0.075, -0.03, 0.02)); c.data.lens = 34; foto('fallo2')      # la manga lo tapa todo
a_punta(h, base_mano(0, 0, 0, 24, -6, 8), dict(thumb=(-60, -40, -30), index=(-35, -40, -30), middle=(20, -50, 30), ring=(-30, 58, -34), pinky=(-54, 56, 34)), p + [0, 0, 0.03], abre=dict(index=-25, ring=20, pinky=35, thumb=-40)); grupos({**L, **{f'k{i}': (9, 9, 9) for i in range(8)}}); mira(c, (0.03, -0.24, 0.42), (0.05, -0.03, 0.02), 3); c.data.lens = 34; foto('fallo3')   # dedos rotos y luz quemada
