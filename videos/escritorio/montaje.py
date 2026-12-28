"""Montaje final: vistas del cuarto x luces del segundo t + pantalla + mano + acabado de teléfono.  python3 montaje.py foto salida.png t1,t2 | video"""
import os; os.environ['OPENCV_IO_ENABLE_OPENEXR'] = '1'
import sys, json, math, subprocess, numpy as np, cv2, glob; from comun import *
cv2.setNumThreads(1); W, H = 1080, 1920; PW, PH = 1240, 2204; R_ = D + '/render'
sys.path.insert(0, D + '/3d')
VIS = dict(A=dict(p=(0, -0.64, 0.47), a=(0.0, 0.32, 0.245), l=29, g=0.6), B=dict(p=(0.17, -0.42, 0.33), a=(0.015, 0.36, 0.232), l=31, g=-1.2), C=dict(p=(0.03, -0.20, 0.40), a=(0.05, -0.045, 0.0), l=38, g=3), D=dict(p=(-0.27, -0.36, 0.17), a=(0.07, 0.12, 0.085), l=25, g=-2), M=dict(p=(0.16, -0.46, 0.33), a=(0.25, 0.04, 0.045), l=30, g=2))
MON = dict(y=0.40, z0=0.085, h=0.335, w=0.80, R=1.15); JUE = [('panL', 'panC', 'panR'), ('pared', 'tira', 'relleno'), ('k0', 'k1', 'k2'), ('k3', 'k4', 'k5'), ('k6', 'k7')]
def ejes(v):
    p, q = np.array(v['p'], float), np.array(v['a'], float); d = q - p; d /= np.linalg.norm(d); r = np.cross(d, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, d); g = math.radians(v['g']); return p, d, r * math.cos(g) + u * math.sin(g), u * math.cos(g) - r * math.sin(g), v['l'] / 36 * PH
_V = {}
def exr(f):
    import OpenEXR; c = OpenEXR.File(f).channels(); x = next((c[k].pixels for k in ('RGBA', 'RGB') if k in c), None)
    return (x[..., :3] if x is not None else np.dstack([c[k].pixels for k in 'RGB'])).astype(np.float32)
def vista(n):
    if n in _V: return _V[n]
    p, d, r, u, f = ejes(VIS[n]); P = np.concatenate([exr(f'{R_}/v{n}{i}.exr') for i in range(5)], -1)[..., :14]
    y, x = np.mgrid[0:PH, 0:PW].astype(np.float32); X, Y = (x + .5 - PW / 2) / f, -(y + .5 - PH / 2) / f; dr = d + X[..., None] * r + Y[..., None] * u
    cx, cy = 0, MON['y'] - MON['R']; ox, oy = p[0] - cx, p[1] - cy; A = dr[..., 0] ** 2 + dr[..., 1] ** 2; B = 2 * (ox * dr[..., 0] + oy * dr[..., 1]); C = ox * ox + oy * oy - MON['R'] ** 2; q = np.sqrt(np.maximum(B * B - 4 * A * C, 0)); s = (-B + q) / (2 * A)
    hx, hy, hz = ox + s * dr[..., 0], oy + s * dr[..., 1], p[2] + s * dr[..., 2]; U = np.arctan2(hx, hy) * MON['R'] / MON['w'] + .5; V_ = 1 - (hz - MON['z0']) / MON['h']
    bad = s < 0; U[bad] = -9; V_[bad] = -9
    _V[n] = dict(P=P.reshape(-1, 14), U=U.astype(np.float32), V=V_.astype(np.float32)); return _V[n]
FONDO = None; TX, TY = 2560, 1072; CX, CW, CH = 393, 1774, 998     # la pantalla: papel de pared + ventana de video + barra
def s2l(x): return np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)
LUT = s2l(np.arange(256) / 255.).astype(np.float32); LUT1 = LUT
def textura(t):
    global FONDO
    if FONDO is None: FONDO = cv2.imread(D + '/assets/fondo.png')[..., ::-1].copy()
    n = min(max(0, round(t * FPS)), NF - 1); c = cv2.imread(f'{R_}/pan/{n:05d}.jpg')[..., ::-1]; x = FONDO.copy(); x[14:14 + CH, CX:CX + CW] = cv2.resize(c, (CW, CH), interpolation=cv2.INTER_AREA); L = LUT[x]
    if PAL and t >= TF:
        k = t - TF; L[:14] *= 0; q = max(0, 1 - k / .3); L[:, :CX] *= q; L[:, CX + CW:] *= q; L[14 + CH:] *= q
    return L
MED = None
def medias(t):
    global MED
    if MED is None: MED = np.load(R_ + '/medias.npy')
    return MED[min(max(0, round(t * FPS)), NF - 1)]
def pulso(t, k=1.0):   # temblor natural de la mano que sostiene el teléfono
    f = lambda q, w: math.sin(t * w + q) + .55 * math.sin(t * w * 2.3 + q * 2.1) + .22 * math.sin(t * w * 5.1 + q * 3.7)
    return 5.5 * f(1, 1.25) * k, 6.5 * f(4, 1.05) * k, .28 * f(2.2, .9) * k, .006 * f(5, .8) * k
def lineas():
    g = json.load(open(D + '/assets/cuarto.json')); return g
_L = None
COLG = dict(mesa=(122, 76, 255), teclado=(255, 110, 40), tecla=(255, 90, 28), pantalla=(56, 200, 255), marco=(60, 130, 255), raton=(255, 79, 208), taza=(255, 200, 58), mano=(150, 235, 255))
def camfin(k):   # final: quieto, órbita alrededor del cuarto y caída hasta el teclado (enlaza con el primer cuadro)
    A, C = VIS['A'], VIS['C']; O = dict(p=(0.80, -0.62, 0.80), a=(0.03, 0.12, 0.10), l=27, g=-5); e, f = ss(.75, 2.75, k), ss(2.72, 3.46, k) ** 1.6
    m = lambda p, q, x: tuple(np.array(p) + (np.array(q) - np.array(p)) * x); v = {n: m(np.atleast_1d(A[n]), np.atleast_1d(O[n]), e) for n in 'palg'}; v['p'] = tuple(np.array(v['p']) + np.array([0, -.16, .08]) * math.sin(math.pi * e)); v = {n: m(v[n], np.atleast_1d(C[n]), f) for n in 'palg'}; v['l'], v['g'] = v['l'][0], v['g'][0]; return v
def alambre(v, k, L3, t):   # el cuarto en líneas visto por una cámara cualquiera, con la pantalla encendida
    global _L
    if _L is None:
        _L = []
        for n, g in lineas().items(): P = np.array(g['v']); e = np.array(g['e']); w = P[e].mean(1); _L.append((n, P, e, np.hypot(w[:, 0] - .05, w[:, 1] + .01) + .4 * w[:, 2]))
    dx, dy, dg, _ = pulso(t); v = dict(v, g=v['g'] + dg); p, d, r, u, f = ejes(v); im = np.zeros((H, W, 3), np.uint8)
    for n, P, e, dist in _L:
        q = P - p; z = q @ d; zz = np.maximum(z, 1e-3); s = np.stack([f * (q @ r) / zz + W / 2 + dx, -f * (q @ u) / zz + H / 2 + dy], 1); ok = (z[e] > .04).all(1) & (dist < k * 1.25); s = np.clip(s[e[ok]], -9000, 9000)
        if not len(s): continue
        g = {'mano': .62, 'tecla': .75, 'raton': .4, 'marco': .5}.get(n, .95); lay = np.zeros_like(im); cv2.polylines(lay, list((s * 8).astype(np.int32)), False, tuple(int(c * g) for c in COLG[n]), 2 if n in ('mesa', 'teclado') else 1, cv2.LINE_AA, 3); im = cv2.add(im, lay)
    y, x = np.mgrid[0:H:3, 0:W:3].astype(np.float32); X, Y = (x - W / 2 - dx) / f, -(y - H / 2 - dy) / f; dr = d + X[..., None] * r + Y[..., None] * u; ox, oy = p[0], p[1] - MON['y'] + MON['R']; A = dr[..., 0] ** 2 + dr[..., 1] ** 2; B = 2 * (ox * dr[..., 0] + oy * dr[..., 1]); D_ = B * B - 4 * A * (ox * ox + oy * oy - MON['R'] ** 2); s = (-B + np.sqrt(np.maximum(D_, 0))) / (2 * A)
    U = np.arctan2(ox + s * dr[..., 0], oy + s * dr[..., 1]) * MON['R'] / MON['w'] + .5; V = 1 - (p[2] + s * dr[..., 2] - MON['z0']) / MON['h']; m = ((U > 0) & (U < 1) & (V > 0) & (V < 1) & (s > 0) & (D_ > 0)).astype(np.float32); U, V, m = (cv2.resize(np.asarray(q, np.float32), (W, H), interpolation=cv2.INTER_LINEAR) for q in (U, V, m))
    return LUT[im] * 1.9 + cv2.remap(cv2.GaussianBlur(L3, (0, 0), .9), U * TX, V * TY, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT) * m[..., None] * 1.3
OV = None; NF = 0
def rotulo():
    global OV
    if OV is None: x = cv2.imread(D + '/assets/rotulo.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; OV = (x[..., 2::-1], x[..., 3:])
    return OV
def cuadro(t):
    i, (t0, v, k0, k1), t1 = toma(t); u = min(1, (t - t0) / (t1 - t0)); n = round(t * FPS); L3 = textura(t); lz = luces(t, medias(t)); apag = t >= TF
    if v == 'W':
        x = exr(f'{R_}/mano/W_{n:04d}.exr'); y = cv2.resize(x, (W, H), interpolation=cv2.INTER_CUBIC); y = np.maximum(y, 0)
    else:
        n0 = v[0]; P = vista(n0); lz['relleno'] = lz['relleno'] * (.32 if n0 in 'ABD' else 1); C = np.stack([lz[g] for J in JUE for g in J]).astype(np.float32); base = (P['P'] @ C).reshape(PH, PW, 3)
        if len(v) > 1:
            f = f'{R_}/mano/{v}_{n:04d}.exr'; b = json.load(open(f'{R_}/mano/{v}.json')); h_ = np.maximum(exr(f), 0); x0, x1, y0, y1 = b; h_ = cv2.resize(h_, (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC); m = np.zeros((y1 - y0, x1 - x0), np.float32); q = 26; m[(0 if y0 == 0 else q):(None if y1 == PH else -q), (0 if x0 == 0 else q):(None if x1 == PW else -q)] = 1; m = cv2.blur(cv2.copyMakeBorder(m, 40, 40, 40, 40, cv2.BORDER_REPLICATE), (q * 2 - 1,) * 2)[40:-40, 40:-40, None]; base[y0:y1, x0:x1] = base[y0:y1, x0:x1] * (1 - m) + h_ * m
        e = 1 - (1 - u) ** 2.2 if t0 == WH else u * u * (3 - 2 * u) * .5 + u * .5; z, cx, cy, g = (p + (q - p) * e for p, q in zip(k0, k1)); dx, dy, dg, dz = pulso(t, .8 * (1 - ss(.05, .3, t)) if v == 'C0' else .8 if n0 in 'CM' else ss(WH, WH + .5, t))
        if t - t0 < .22 and i > 2: z *= 1 + .035 * (1 - (t - t0) / .22) ** 2
        if PAL and 0 <= t - TF < .3: dx += 9 * math.sin(t * 90) * (1 - (t - TF) / .3)
        z = max(z * (1 + dz) * (.905 if n0 == 'B' else 1), .895); s = z * 1.0; M = cv2.getRotationMatrix2D((cx * PW, cy * PH), g + dg, s); M[0, 2] += W / 2 - cx * PW + dx; M[1, 2] += H / 2 - cy * PH + dy
        cc = M @ np.array([PW / 2, PH / 2, 1]); mx, my = s * PW / 2 - W / 2 - 14, s * PH / 2 - H / 2 - 10; M[0, 2] += min(max(cc[0] - W / 2, -mx), mx) - (cc[0] - W / 2); M[1, 2] += min(max(cc[1] - H / 2, -my), my) - (cc[1] - H / 2)   # no salirse de la vista
        y = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); y = np.maximum(y, 0)
        if n0 != 'C':
            U = cv2.warpAffine(P['U'], M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); V = cv2.warpAffine(P['V'], M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); gu = abs(cv2.Sobel(U, cv2.CV_32F, 1, 0, ksize=1)) / 2 + 1e-6; gv = abs(cv2.Sobel(V, cv2.CV_32F, 0, 1, ksize=1)) / 2 + 1e-6
            m = np.clip(np.minimum(U, 1 - U) / gu + .5, 0, 1) * np.clip(np.minimum(V, 1 - V) / gv + .5, 0, 1); paso = np.median(gu[m > .9]) * TX if (m > .9).any() else 1; X = cv2.GaussianBlur(L3, (0, 0), max(.4, .42 * paso)) if paso > 1 else L3
            pan = cv2.remap(X, U * TX - .5, V * TY - .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); pan = pan * .74 + np.array([.0035, .0032, .006], np.float32) * (0 if apag else 1)
            if n0 in 'DM': pan = cv2.GaussianBlur(pan, (0, 0), 1.3 if n0 == 'D' else 4.5); m = cv2.GaussianBlur(m, (0, 0), 1.0 if n0 == 'D' else 4)
            if len(v) > 1:   # la mano tapa la pantalla
                pass
            y = y * (1 - m[..., None]) + pan * m[..., None]
        if apag and n0 == 'A': y = y * max(.0, 1 - (t - t0) * 6) + alambre(camfin(t - t0), ss(0, 1, (t - t0) / .8) * 1.2, L3, t)
        # latigazo entre tomas del final
        if apag and n0 == 'A' and t - t0 < .16: b = int(260 * (1 - (t - t0) / .16)) | 1; y = cv2.blur(y, (1, b))
    y = y * (1.5 if v[0] in 'CM' else 1.5 - .5 * ss(.36, .82, t) if v == 'W' else 1)
    # acabado de teléfono: resplandor, exposición, viñeta, grano
    pe = cv2.resize(y, (W // 4, H // 4), interpolation=cv2.INTER_AREA); br = np.minimum(np.maximum(pe - .55, 0), 3); gl = cv2.GaussianBlur(br, (0, 0), 7) * .20 + cv2.GaussianBlur(br, (0, 0), 30) * .16 + cv2.GaussianBlur(pe, (0, 0), 55) * .035; y = y + cv2.resize(gl, (W, H), interpolation=cv2.INTER_LINEAR)
    y = y * EXPO; lu = (y @ np.array([.25, .62, .13], np.float32))[..., None]; y = np.maximum(lu + (y - lu) * 1.16, 0); x = y / (1 + np.maximum(y - .75, 0) * .55); x = np.clip(x, 0, None); lum = x.max(-1, keepdims=True); x = np.where(lum > 1, x / np.maximum(lum, 1e-6) + (1 - x / np.maximum(lum, 1e-6)) * np.clip((lum - 1) * .22, 0, .6), x)
    x = np.clip(x, 0, 1) ** (1 / 2.2); x = x - .045 * np.sin(2 * np.pi * x); x = x * VIN; g = np.random.default_rng(n % 97).normal(0, 1, (H // 2, W // 2, 3)).astype(np.float32); g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR); x = x + g * (.008 + .010 * (1 - x)); bl = cv2.GaussianBlur(x, (0, 0), 1.2); x = x + (x - bl) * .45
    c, al = rotulo(); f = min(1, 1.0); x = x * (1 - al * f) + c * al * f; return (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)
EXPO = 1.55; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); VIN = (1 - .30 * np.clip(np.hypot((xx / W - .5) * 1.0, (yy / H - .5) * 1.15) * 1.35, 0, 1) ** 2.4)[..., None]
def carga_medias():
    fs = sorted(glob.glob(R_ + '/pan/*.jpg')); out = np.zeros((len(fs), 3, 3), np.float32); global FONDO; F = cv2.imread(D + '/assets/fondo.png')[..., ::-1]; fL = LUT[cv2.resize(F, (320, 134), interpolation=cv2.INTER_AREA)]
    for i, f in enumerate(fs):
        c = LUT[cv2.imread(f, cv2.IMREAD_REDUCED_COLOR_8)[..., ::-1]]; c = cv2.resize(c, (222, 125), interpolation=cv2.INTER_AREA); x = fL.copy(); 
        if PAL and i / FPS >= TF: x *= max(0, 1 - (i / FPS - TF) / .3)
        x[2:127, 49:271] = c; out[i] = [x[:, :109].mean((0, 1)), x[:, 109:211].mean((0, 1)), x[:, 211:].mean((0, 1))]
    np.save(R_ + '/medias.npy', out)
NF = len(glob.glob(R_ + '/pan/*.jpg'))
if __name__ == '__main__':
    m = sys.argv[1]
    if m == 'medias': carga_medias()
    if m == 'foto':
        I = [cuadro(float(x)) for x in sys.argv[3].split(',')]; k = int(sys.argv[4]) if len(sys.argv) > 4 else 5; e = 380 if len(I) > 2 else 1080 // len(I); I = [cv2.resize(x, (e, e * 16 // 9), interpolation=cv2.INTER_AREA) for x in I]
        while len(I) % k and len(I) > k: I.append(I[0] * 0)
        cv2.imwrite(sys.argv[2], np.vstack([np.hstack(I[j:j + k]) for j in range(0, len(I), k)])[..., ::-1])
    if m == 'parte':
        p0, p1, f = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', f + '.tmp.mp4'], stdin=subprocess.PIPE)
        for n in range(p0, p1): ff.stdin.write(cuadro(n / FPS).tobytes())
        ff.stdin.close(); ff.wait(); os.rename(f + '.tmp.mp4', f); print(f, flush=True)
