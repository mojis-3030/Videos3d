"""Tiempos, tomas, luces y cámara compartidos por el dibujo de la mano y el montaje."""
import json, os, math, colorsys, unicodedata, re, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); FPS = 30
PAL = json.load(open(D + '/words.json'))['lineas'] if os.path.exists(D + '/words.json') else []
nor = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalnum())
def a(p, l, n=0): return [w for w in PAL[l] if nor(w['w']) == nor(p)][n]['t0']
ini = lambda l: PAL[l][0]['t0']; fin = lambda l: PAL[l][-1]['t1']
NCOL = 8
def ss(x0, x1, t): x = min(1, max(0, (t - x0) / (x1 - x0))); return x * x * (3 - 2 * x)
def kcol(i, t):
    h = (0.02 + i / 9.5 - t * 0.16) % 1; r = np.array(colorsys.hsv_to_rgb(h, 0.92, 1.0)); return r ** 1.6
if PAL:
    TF = fin(9) + 0.12; DUR = TF + 3.9
    WH = 0.95    # fin del latigazo inicial
    # toma: t0, vista, (zoom, x, y, giro) al empezar y al acabar; x,y = centro en fracción de la vista
    T = [(0, 'C0', (1.0, .5, .5, 0), (1.0, .5, .5, 0)), (11 / 30, 'W', 0, 0), (WH, 'A', (1.42, .5, .42, 0), (1.0, .5, .5, 0)), (a('El', 0) - .05, 'D', (1.0, .5, .5, 0), (1.06, .47, .52, .5)), (a('Y', 0) - .1, 'C1', (1.0, .56, .47, 0), (1.09, .55, .46, -1)),
         (ini(1) - .1, 'A', (1.0, .5, .5, 0), (1.05, .5, .49, 0)), (a('escribió', 1) - .25, 'B', (1.0, .5, .5, 0), (1.1, .48, .46, 0)), (a('Sin', 1) - .08, 'A', (1.08, .5, .48, 0), (1.02, .5, .5, 0)), (a('sin', 1, 1) - .08, 'A', (1.22, .5, .45, 0), (1.15, .5, .46, 0)), (a('sin', 1, 2) - .08, 'B', (1.12, .48, .46, 0), (1.0, .5, .5, 0)),
         (ini(2) - .12, 'A', (1.0, .5, .5, 0), (1.05, .5, .49, 0)), (a('Primero', 2) - .1, 'B', (1.0, .5, .49, 0), (1.05, .5, .47, 0)), (a('lo', 2) - .15, 'M1', (1.0, .56, .5, 0), (1.12, .57, .47, .6)),
         (ini(3) - .1, 'A', (1.16, .5, .46, 0), (1.04, .5, .49, 0)), (a('teclado', 3) - .1, 'D', (1.0, .5, .5, 0), (1.1, .45, .53, 1)), (a('por', 3) - .1, 'A', (1.0, .5, .5, 0), (1.06, .5, .52, 0)),
         (ini(4) - .12, 'A', (1.25, .5, .45, 0), (1.0, .5, .5, 0)), (a('El', 4) - .08, 'A', (1.0, .5, .52, 0), (1.04, .5, .55, 0)), (a('sale', 4) - .1, 'D', (1.0, .5, .5, 0), (1.04, .5, .52, .5)), (a('igual', 4) - .08, 'B', (1.0, .5, .5, 0), (1.08, .48, .47, 0)),
         (ini(5) - .1, 'A', (1.0, .5, .5, -1.2), (1.08, .5, .48, 1.2)), (a('con', 5) - .1, 'B', (1.1, .48, .46, 0), (1.02, .5, .49, 0)), (a('Por', 5) - .08, 'A', (1.0, .5, .5, 0), (1.1, .5, .47, 0)),
         (ini(6) - .12, 'B', (1.0, .5, .5, 0), (1.08, .48, .47, 0)), (a('Cada', 6) - .08, 'C2', (1.05, .55, .465, 0), (1.12, .55, .45, 1)), (a('golpe', 6) - .25, 'A', (1.2, .5, .455, 0), (1.12, .5, .47, 0)),
         (ini(7) - .12, 'B', (1.0, .5, .5, 0), (1.06, .48, .48, 0)), (a('Sí', 7) - .15, 'A', (1.22, .5, .455, 0), (1.14, .5, .465, 0)), (a('Por', 7) - .1, 'A', (1.0, .5, .5, 0), (1.05, .5, .49, 0)), (a('esto', 7) - .1, 'B', (1.05, .49, .48, 0), (1.12, .47, .45, 0)), (a('hazlo', 7) - .1, 'A', (1.0, .5, .5, 0), (1.07, .5, .48, -.6)),
         (ini(8) - .12, 'B', (1.06, .5, .49, 0), (1.0, .5, .5, 0)), (a('mejor', 8) - .2, 'A', (1.24, .5, .45, 0), (1.18, .5, .46, 0)), (a('Ahora', 8) - .1, 'B', (1.0, .5, .5, 0), (1.1, .48, .46, 0)), (a('lo', 8) - .12, 'A', (1.0, .5, .5, 0), (1.05, .5, .49, 0)),
         (ini(9) - .12, 'A', (1.0, .5, .5, 0), (1.12, .5, .47, 0)), (a('verdad', 9) - .2, 'B', (1.02, .5, .49, 0), (1.08, .48, .47, 0)), (a('Entonces', 9) - .1, 'A', (1.1, .5, .47, 0), (1.3, .5, .44, 0)), (a('cuando', 9) - .12, 'C3', (1.0, .56, .47, 0), (1.12, .55, .45, -.8)), (TF + .42, 'A', (1.12, .5, .52, 0), (1.0, .5, .5, 0))]
    def toma(t):
        i = max(k for k, s in enumerate(T) if t >= s[0] - 1e-6); return i, T[i], (T[i + 1][0] if i + 1 < len(T) else DUR)
    # pulsaciones de la mano (segundos) en las tomas de teclado
    PULSOS = {'W': [0.16], 'C0': [0.16], 'C1': [a('Y', 0) + .28 + k for k in (0, .3, .72, 1.02, 1.5)], 'C2': [a('tecla', 6), a('tecla', 6) + .3], 'C3': [TF], 'M1': [fin(2) - .42]}
def luces(t, pan):
    """colores lineales de cada luz en el segundo t; pan = medias lineales (3x3) de la pantalla"""
    e = 1.0
    if PAL and t >= TF: k = t - TF; e = max(0, 1 - k / 0.32) * (1 if int(k * 22) % 3 else 0.35)
    c = {'panL': pan[0] * 2.1, 'panC': pan[1] * 2.1, 'panR': pan[2] * 2.1, 'pared': np.array([0.0, 0.025, 3.9]) * e, 'tira': np.array([0.22, 0.03, 1.2]) * e, 'relleno': np.array([4.2, 0.55, 1.05]) * e}
    dt = [t - p for q in (PULSOS.values() if PAL else []) for p in q if 0 <= t - p < .5]; fl = 1 + (1.3 * math.exp(-min(dt) * 9) if dt else 0)
    for i in range(NCOL): c[f'k{i}'] = kcol(i, t) * e * (fl if 4 <= i <= 6 else 1) * .85
    return c
