"""Saca la geometría real del cuarto a líneas (para enseñarla dentro de la pantalla y en el final) y a un modelo ligero."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cuarto import *; import numpy as np
s = nuevo(); cuarto(); h = Mano(); bpy.context.view_layer.update()
a_punta(h, base_mano(0, 0, 0, 24, -6, 8), dict(thumb=(4, 14, 12), index=(20, 14, 10), middle=(44, 52, 30), ring=(52, 58, 34), pinky=(54, 56, 34)), tecla('ENTER') + [0, 0, 0.002], abre=dict(index=-2, ring=3, pinky=6, thumb=-12))
R = {}
def g(o):
    n = o.name
    return 'mano' if n in ('mano', 'manga') else 'tecla' if n.startswith('c_') else 'pantalla' if n.startswith('pan') else 'teclado' if n in ('kb', 'kreposa') else 'mesa' if n in ('mesa', 'tapete') else 'raton' if n == 'raton' else 'marco' if n in ('marco', 'pie', 'cuello', 'web', 'web2') else 'taza' if n == 'taza' else None
nt = 0
for o in s.objects:
    k = g(o) if o.type == 'MESH' else None
    if not k: continue
    M = np.array(o.matrix_world); v = np.array([x.co for x in o.data.vertices]); v = v @ M[:3, :3].T + M[:3, 3]; r = R.setdefault(k, dict(v=[], e=[], f=[])); b = len(r['v']) ; r['v'] += np.round(v, 4).tolist(); r['e'] += [[a + b for a in e.vertices] for e in o.data.edges]
    for p in o.data.polygons:
        q = list(p.vertices)
        for i in range(1, len(q) - 1): r['f'].append([q[0] + b, q[i] + b, q[i + 1] + b])
json.dump(R, open(D + '/assets/cuarto.json', 'w'), separators=(',', ':'))
print({k: (len(r['v']), len(r['f'])) for k, r in R.items()}, len(TECLAS), 'teclas')
