"""Sonidos y música (hecha por síntesis, propia) de «¿Qué pasa si te tragas un chicle?». Tiempos finales."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.; FIN = 52.2; RIT = json.load(open(D + '/ritmo.json')); DUR = RIT[-1][1]; aF = lambda s: float(np.interp(s, [k[0] for k in RIT], [k[1] for k in RIT])); SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
def pon(buf, t, x, v=1., p=0.):
    i = int(aF(max(0, t)) * SR);
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n <= 0: return
    if x.ndim == 1: x = np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1) * 1.2
    buf[i:i + n] += x[:n] * v
def filt(x, f, tipo='low', q=2):
    F = np.fft.rfft(x, axis=0); w = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / np.sqrt(1 + (w / f) ** (2 * q)); g = g if tipo == 'low' else 1 - g if tipo == 'high' else g; F = F * (g if x.ndim == 1 else g[:, None]); return np.fft.irfft(F, len(x), axis=0)
def crudo(n):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/sfx/raw/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float); return x / (np.abs(x).max() + 1e-9)
C_ = {os.path.basename(f)[:-4]: crudo(os.path.basename(f)[:-4]) for f in glob.glob(D + '/sfx/raw/*.mp3')}
def en(n, t, v=.6, p=0., r=1., d=None, i0=0.):
    """pone el sonido n con su golpe (pico) justo en el segundo t; r = velocidad"""
    x = C_[n][int(i0 * SR):]; x = x[:int(d * SR * r)] if d else x
    if r != 1: x = np.interp(np.arange(0, len(x), r), np.arange(len(x)), x)
    x = x / (np.abs(x).max() + 1e-9); f = min(len(x) // 4, int(.02 * SR)); x = x.copy(); x[-f:] *= np.linspace(1, 0, f); pon(X, t - np.argmax(np.abs(x)) / SR, x, v, p)
def tramo(n, t0, t1, v, p=0., i0=0., fun=None):   # sonido continuo mientras algo se mueve
    k = int((t1 - t0) * SR); x = np.resize(C_[n][int(i0 * SR):], k).copy(); u = np.linspace(0, 1, k); x *= np.minimum(1, u * 12) * np.minimum(1, (1 - u) * 10) * (fun(u) if fun else 1); pon(X, t0, x, v, p)
def aire(d, f0, f1, v, t, p0=0., p1=0., q=1.4):    # aire que acompaña un movimiento de principio a fin y cruza de un lado a otro
    k = int(d * SR); x = rng.normal(0, 1, k); u = np.arange(k) / k; o = np.zeros(k); lo = bp = 0.; w = 2 * np.sin(np.pi * np.minimum(.2, (f0 + (f1 - f0) * np.sin(np.pi * u) ** 2) / SR))
    for i in range(k): lo += w[i] * bp; bp += w[i] * (x[i] - lo - bp / q); o[i] = bp
    o *= np.sin(np.pi * u) ** 1.6 * .5; pp = p0 + (p1 - p0) * u; pon(X, t, np.stack([o * np.cos((pp + 1) * np.pi / 4), o * np.sin((pp + 1) * np.pi / 4)], 1) * 1.2, v)
def tono(t, d, f0, f1, v, p=0., trem=0):           # tono digital que sube o baja con lo que se dibuja
    u = tt(d) / d; f = f0 * (f1 / f0) ** u; y = np.sin(TAU * np.cumsum(f) / SR) + .3 * np.sin(TAU * 2.005 * np.cumsum(f) / SR); y *= np.minimum(1, u * 15) * (1 - u) ** .8 * (1 - .5 * trem * (np.sin(TAU * 22 * u * d) > 0)); pon(X, t, y, v, p)
def grave(t, v=.5, f=48): u = tt(.7); pon(X, t, np.sin(TAU * (f * u + 1.6 * (1 - np.exp(-u * 18)))) * np.exp(-u * 6), v)
def blip(t, f=900, v=.1, d=.12, p=0.): u = tt(d); pon(X, t, np.sin(TAU * f * u) * np.exp(-u * 34) + .4 * np.sin(TAU * f * 2.01 * u) * np.exp(-u * 50), v, p)
def sube(t0, t1, v=.2): d = t1 - t0; x = rng.normal(0, 1, int(d * SR)); u = np.arange(len(x)) / len(x); y = filt(x, 2500) - filt(x, 500); pon(X, t0, y * u ** 2.2, v); pon(X, t0, np.sin(TAU * np.cumsum(220 * 2 ** (u * 2)) / SR) * u ** 2, v * .22)

SH = [(i * 1.0, i + 1.0) for i in range(52)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {2.9, 26.0, 35.6, 74.6}   # pocos golpes de cámara
def cam(a, b, v=.9, p0=-.5, p1=.5, g=300, h=2200):
    if a in CAM: aire((b - a) / VEL, g, h, v * .75, a, p0, p1)
def golpe(t, v=.8, p=0.): en('golpeg', t, .7 * v, p, .85); grave(t, .8 * v); en('cae', t, .35 * v, p, 1.1, .8)
def patitas(t0, t1, v=.3, p=0., paso=.075): [en('piedra', t, v * (.7 + .3 * rng.random()), p + .2 * (k % 2), 1.6 + .5 * rng.random(), .1) for k, t in enumerate(np.arange(t0, t1, paso))]
def gotas(t, v=.5, r=1.): en('burb', t, v, 0, 1.5 * r, .3, 1.2); blip(t, 1500 * r, .12, .14)
def servo(t0, t1, f0, f1, v=.1, p=0.): tono(t0, (t1 - t0) / VEL, f0, f1, v, p, .35); tramo('motorc', t0, t1, v * 2.2, p, .4)


# sonidos del reel de referencia (29-12-2026), hechos por síntesis: se AÑADEN a los de siempre
def campanita(t, v=.16, p=0.): u = tt(.5); pon(X, t, np.minimum(1, u * 2000) * (np.sin(TAU * 2420 * u) * np.exp(-9 * u) + .32 * np.sin(TAU * 2420 * 2.76 * u) * np.exp(-16 * u) + .12 * np.sin(TAU * 2420 * 5.4 * u) * np.exp(-30 * u)), v, p)   # algo brilla o palabra clave
def soplido(t, v=.35, p=0.): u = tt(.28); x = rng.normal(0, 1, len(u)); x = filt(filt(x, 2200, 'high'), 16000); x /= np.abs(x).max(); pon(X, t, x * np.minimum(1, u / .012) * np.where(u < .1, 1, np.exp(-26 * (u - .1))), v, p)   # llega o aterriza el protagonista

def pop(t, f=520, v=.42, p=0.): u = tt(.09); pon(X, t, np.sin(TAU * np.cumsum(f * (1 + 1.4 * np.exp(-u * 60))) / SR) * np.minimum(1, u * 1500) * np.exp(-u * 48), v, p)
def tic(t, v=.16, p=0., f=3100): u = tt(.03); pon(X, t, (np.sin(TAU * f * u) + .5 * np.sin(TAU * f * 1.7 * u)) * np.exp(-u * 260), v, p)
def tics(a, b, n, v=.15, p=0.): [tic(a + (b - a) * (k / n), v, p, 2800 + 500 * k / n) for k in range(n)]

def retumbo(t0, t1, v=.4, a=0., b=1.):   # grave continuo que crece con el agujero
    k = int((t1 - t0) / VEL * SR); u = np.linspace(0, 1, k); s = np.arange(k) / SR; y = np.sin(TAU * 41 * s) + .6 * np.sin(TAU * 55.3 * s + 2 * np.sin(TAU * .7 * s)) + .35 * np.sin(TAU * 83 * s); pon(X, t0, y * (a + (b - a) * u) * np.minimum(1, u * 14) * np.minimum(1, (1 - u) * 14), v)
def brisa(t0, t1, v=.5): aire((t1 - t0) / VEL, 700, 2300, v, t0, -.5, .5, 1.)
def zumbido(t0, t1, v=.12):   # zumbido suave del espacio
    k = int((t1 - t0) / VEL * SR); s = np.arange(k) / SR; u = np.linspace(0, 1, k); pon(X, t0, (np.sin(TAU * 55 * s) + .7 * np.sin(TAU * 82.5 * s + 1) + .5 * np.sin(TAU * 110 * s + 2)) * (1 + .4 * np.sin(TAU * .23 * s)) * np.minimum(1, u * 20) * np.minimum(1, (1 - u) * 20), v)
def tictac(a, b, paso=.5, v=.2, p=0.): [tic(t, v, p, 1800 if k % 2 else 1400) for k, t in enumerate(np.arange(a, b, paso))]
def chapuzon(t, v=.8, p=0.): aire(.9, 300, 4200, v, t - .05, p, -p, .8); en('plaf', t, v * .8, p) if 'plaf' in C_ else None; en('gota', t + .03, v * .5, p); en('burb', t + .1, v * .5, p, .7, .8, 1.2)
def ballena(t, v=.22): u = tt(1.5); f = 190 + 90 * np.sin(np.pi * u / 1.5) ** 2 - 60 * u / 1.5; pon(X, t, np.sin(TAU * np.cumsum(f) / SR) * np.sin(np.pi * u / 1.5) ** 2, v)
def hondo(t0, t1, v=.2): k = int((t1 - t0) / VEL * SR); s = np.arange(k) / SR; u = np.linspace(0, 1, k); pon(X, t0, (np.sin(TAU * 46 * s) + .5 * np.sin(TAU * 69 * s)) * np.minimum(1, u * 10) * np.minimum(1, (1 - u) * 10), v)
def marcha(a, b, g0=.3, g1=.3, met=1, p=0.):   # muchos pies: cada paso suena cuando el pie toca el suelo
    k = int(np.ceil(a * 7.4 / np.pi + .5))
    while (k - .5) * np.pi / 7.4 < b:
        tk = (k - .5) * np.pi / 7.4; g = g0 + (g1 - g0) * (tk - a) / max(.01, b - a); y = np.zeros(int(.22 * SR))
        for m in range(7): n = int(.15 * SR); o = int(rng.uniform(0, .035) * SR); x = rng.normal(0, 1, n); y[o:o + n] += (filt(x, 700) - filt(x, 80)) * np.exp(-np.arange(n) / SR * 38)
        n = int(.1 * SR); x = rng.normal(0, 1, n); y[:n] += (filt(x, 8000) - filt(x, 2500)) * np.exp(-np.arange(n) / SR * 50) * .35; pon(X, tk, y / (np.abs(y).max() + 1e-9), g * .8, p)
        if met: [pon(X, tk + rng.uniform(.03, .1), np.sin(TAU * f * rng.uniform(.94, 1.06) * tt(.09)) * np.exp(-tt(.09) * 60), g * .10, rng.uniform(-.4, .4)) for f in (3100, 4300)]
        k += 1
def grano(a, b, v=.3): aire((b - a) / VEL, 2600, 5200, v, a, -.2, .2, .7)   # trigo que cae
def bip(t, v=.16, p=0.): tono(t, .09, 1900, 1900, v, p)
def hala(a, b, g0=.3, g1=.3, W=5.4):   # trineo que arrastra + pies en la arena, al compás
    n = int((b - a) / VEL * SR); u = np.arange(n) / SR * VEL + a; x = rng.normal(0, 1, n); y = filt(x, 1500) - filt(x, 120); y /= np.abs(y).max(); e = np.linspace(g0, g1, n) * np.minimum(1, np.linspace(0, 1, n) * 12) * np.minimum(1, np.linspace(1, 0, n) * 12); pon(X, a, y * (.55 + .45 * np.abs(np.sin(W * u))) * e, .9)
    k = int(np.ceil(a * W / np.pi + .5))
    while (k - .5) * np.pi / W < b:
        tk = (k - .5) * np.pi / W; g = g0 + (g1 - g0) * (tk - a) / (b - a)
        for m in range(4): q = int(.15 * SR); r_ = rng.normal(0, 1, q); pon(X, tk + rng.uniform(0, .04), (filt(r_, 1300) - filt(r_, 110)) * np.exp(-np.arange(q) / SR * 34), g * .9, rng.uniform(-.4, .4))
        q = int(.06 * SR); r_ = rng.normal(0, 1, q); pon(X, k * np.pi / W, (filt(r_, 4200) - filt(r_, 900)) * np.exp(-np.arange(q) / SR * 90), g * .8, -.2)   # palmada del capataz
        k += 1
def cincel(a, b, n, v=.18): [en('piedra', a + (b - a) * (k + rng.random() * .6) / n, v, rng.uniform(-.6, .6), 1.8 + .5 * rng.random(), .1) for k in range(n)]
def bip(t, v=.16, p=0.): tono(t, .09, 1900, 1900, v, p)

M = np.zeros((N, 2))   # la música va aparte, para bajarla en la explicación
def nota(t, f, d, v, tipo='pizz', p=0.):
    u = tt(d)
    if tipo == 'pizz': y = (np.sin(TAU * f * u) + .5 * np.sin(TAU * 2 * f * u) * np.exp(-u * 9) + .25 * np.sin(TAU * 3.01 * f * u) * np.exp(-u * 16)) * np.exp(-u * 9) * np.minimum(1, u * 700)
    elif tipo == 'bajo': y = np.tanh(1.8 * (np.sin(TAU * f * u) + .35 * np.sin(TAU * 2 * f * u))) * np.exp(-u * 4.5) * np.minimum(1, u * 300)
    elif tipo == 'metal': y = filt(sum(np.sign(np.sin(TAU * f * q * u)) for q in (1, 1.005, .5)), 1900) * np.minimum(1, u * 90) * np.exp(-u * 4)
    else: y = sum(np.sin(TAU * f * q * u + k) for k, q in enumerate((1, 1.004, .997))) * np.sin(np.pi * u / d) ** .6
    pon(M, t, y, v, p)
def bombo(t, v=.5): u = tt(.28); pon(M, t, np.sin(TAU * (46 * u + 3.2 * (1 - np.exp(-u * 34)))) * np.exp(-u * 13), v)
def caja_(t, v=.2): u = tt(.16); x = rng.normal(0, 1, len(u)); pon(M, t, filt(x, 6000) * np.exp(-u * 28) + .5 * np.sin(TAU * 190 * u) * np.exp(-u * 30), v)
def shaker(t, v=.05, p=.3): u = tt(.05); x = rng.normal(0, 1, len(u)); pon(M, t, filt(x, 6000, 'high') * np.exp(-u * 70), v, p)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
ACO = [(45, (57, 60, 64)), (41, (57, 60, 65)), (38, (57, 62, 65)), (40, (56, 59, 64))]   # la menor, misteriosa y juguetona
def base(a, b, v=1., tenso=0, b0=0):
    T = .25; k = 0; t = a
    while t < b - .02:
        bar = int((k + b0) // 8) % 4; lo, tri = ACO[bar]; q = k % 8
        if q in (0, 3, 6): nota(t, hz(lo - 12 if tenso else lo), .5, .26 * v, 'bajo')
        if q in (2, 5, 7) or tenso: nota(t, hz(tri[(q + bar) % 3] + 12), .4, .13 * v, 'pizz', .5 * (-1) ** k)
        if q == 4 and not tenso: nota(t, hz(tri[2] + 24), .3, .06 * v, 'pizz', -.4)
        if q % 4 == 0: bombo(t, .5 * v)
        if q % 4 == 2: caja_(t, .13 * v)
        shaker(t + .125, .05 * v); shaker(t, .035 * v, -.3); t += T; k += 1
def sub(a, b, f0, f1, v): u = tt(b - a) / (b - a); pon(M, a, sum(np.sin(TAU * np.cumsum(f0 * q * (f1 / f0) ** u) / SR) for q in (1, 1.5, 2.01)) * u ** 1.6 * (.6 + .4 * np.sin(TAU * 11 * u * u * (b - a))), v)
# música: arriba en el gancho, baja en la explicación, silencio, y revienta en el dato
base(0, 3.9, 1.25, 1); [nota(t, hz(n), .8, .10, 'metal') for t, n in ((0, 45), (2.04, 44), (2.86, 41))]; base(3.92, 11.6, .85, 0); sub(10.9, 11.66, 200, 500, .06); base(11.68, 14.7, .6, 0, 8); base(14.72, 30.7, .52, 0); base(30.8, 33.6, .7, 1); sub(33.7, 34.68, 110, 880, .10)
base(34.74, 36.5, 1.7, 1); [nota(34.74 + i * .5, hz(n), .5, .16, 'metal', p) for i in range(4) for n, p in ((57, -.4), (64, .4), (69, 0))]; base(36.57, 42.7, .52, 0); base(42.73, 45.4, .7, 1); base(45.45, 47.4, 1.15, 1); base(47.5, 49.88, .6, 0); sub(51.0, 52.15, 90, 700, .13)
def zas(t, v=.45, d=.34, p=-.6): aire(d, 420, 4200, v, t - d * .45, p, -p, .9)   # soplido en cada cambio
def subida(a, b, v=.16): sube(a, b, v)
def quac(t, v=.3, r=1.):
    for k, dt in enumerate((0, .13)): u = tt(.12); f = r * (620 - 900 * u); y = np.sign(np.sin(TAU * np.cumsum(f) / SR)) * .5 + np.sin(TAU * np.cumsum(f * 2.4) / SR); pon(X, t + dt, filt(y, 2600) * np.sin(np.pi * u / .12) ** .7, v * (1 - .3 * k))
def moja(t, v=.4, r=1., p=0.): en('plaf', t, v, p, 1.5 * r); en('burb', t + .02, v * .5, p, 1.7 * r, .3, 1.2)
def latex(t, v=.4, r=1., p=0.): en('gomab', t, v, p, r)
# un pop por cada letrero que entra (los tiempos salen de visuals.ts)
_s = open(D + '/visuals.ts').read(); _s = _s[_s.index('const LET = ['):_s.index('const letrero = ')]
for k, q in enumerate(x for x in re.findall(r"'(?:[^']+)', (?:\w+|'#\w+'), \d+, (-?[\d.]+)\]", _s)):
    if .05 < float(q) < 51.5: pop(float(q) + .02, (420, 520, 640)[k % 3], .32)
# PEDIDO (31-12-2026): sin música y la fórmula de antes: suena lo que se mueve en la escena; la cámara, no (solo en el gancho).
_nada = lambda *a, **k: None
HK = 11.66; _aire, _golpe, _zas = aire, golpe, zas
aire = lambda d, f0, f1, v, t, *a, **k: _aire(d, f0, f1, v * (.8 if t < HK else .32), t, *a, **k)
golpe = lambda t, v=.8, p=0.: _golpe(t, v * (1 if t < HK else .5), p)
zas = lambda t, *a, **k: _zas(t, .3) if t < HK else None
sube = subida = retumbo = latido = _nada
M[:] = 0
# gancho
en('golpeg', .03, .5, 0, .9); grave(.02, .8); zas(.12, .5); [latex(a, .28, 1.2) for a in (.14, .42)]; golpe(.17, .6); zas(.62, .55); en('trago', 1.05, .8, 0, 1.1, .7); aire(.95, 300, 2600, .8, 1.14, -.3, .3); [en('burb', a, .4, p, 1.2, .3, 1.2) for a, p in ((1.35, -.4), (1.72, .4))]
zas(2.06, .5); moja(2.12, .7); golpe(2.1, .7); tramo('cruje', 2.2, 3.8, .10, .3, .5); golpe(2.88, 1.1); en('campana', 2.9, .3, 0, .62)
zas(3.94, .5); tramo('mosca', 3.95, 6.4, .16, .2, 3.); en('golpeg', 5.02, .4, 0, 1.4); zas(5.02, .4); moja(5.3, .55, .8); latex(5.5, .4, .7); golpe(5.56, .8)
zas(6.46, .45); quac(6.85, .30); tono(6.8, .8, 300, 900, .08); golpe(8.12, .4); aire(.55, 300, 3200, .8, 7.72); en('trago', 8.16, .7, 0, 1.2, .6); zas(8.26, .4); tono(8.35, 1., 900, 260, .08); en('burb', 8.9, .3, 0, 1.3, .3, 1.2)
zas(9.62, .45); tictac(9.7, 11.5, .25, .2); en('campana', 10.02, .22, 0, 1.4); [aire(.6, 500, 1700, .28, a, p, -p) for a, p in ((10.3, -.5), (11.0, .5))]; subida(10.95, 11.66, .22)
# el giro
golpe(11.7, 1.0); campanita(11.74, .2); en('goma', 12.3, .4, 0, 1., .9, 2.); [moja(a, .34, 1.3, p) for a, p in ((12.5, -.3), (12.57, .3), (12.64, -.3), (12.71, .3))]; zas(12.86, .4); aire(1.7, 260, 1500, .6, 12.9, -.5, .5); tono(12.9, 1.6, 900, 240, .08); [en('burb', a, .22, p, 1.6, .25, 1.2) for a, p in ((13.2, -.4), (13.7, .2), (14.1, .4))]; chapuzon(14.5, .5, .4)
zas(14.74, .4); zumbido(14.8, 18.8, .05); [bip(a, .06) for a in (15.2, 15.9, 16.6, 17.0)]; zas(16.47, .4, .34, .6); golpe(17.12, .7); aire(.4, 400, 2200, .4, 17.0); campanita(17.72, .3); campanita(17.84, .2)
# pasos
zas(18.94, .45); chapuzon(19.3, .9); tramo('burbujas', 19.5, 22.0, .30, 0, .5); [en('burb', a, .2, p, 1.7, .25, 1.2) for a, p in ((20.0, -.4), (20.4, .3), (20.9, -.2), (21.3, .4), (21.7, 0))]; [tic(a, .10, 0, 2200) for a in np.arange(33.7, 34.68, .07)]; [campanita(a, .06) for a in (20.1, 20.42, 20.74, 21.05, 21.37)]; tono(20.4, 1.4, 760, 300, .06)
zas(22.04, .5, .3, .6); [(en('boing', a, .30 * k, 0, 1.3), grave(a, .5 * k)) for a, k in ((22.38, 1.), (22.82, .7))]; tramo('burbujas', 22.95, 24.2, .16, 0, 2.); [en('gota', a, .25, p, 1.5) for a, p in ((23.15, -.3), (23.95, .3))]; golpe(23.48, .5)
zas(24.24, .5); [(moja(a, .5, .8), latex(a + .05, .4, .75), grave(a, .6)) for a in (24.4, 25.09, 25.79)]; aire(1.6, 200, 900, .5, 24.3, -.3, .3)
zas(26.14, .5, .3, .6); [(en('papers', a, .4, 0, 1.5, .3), tic(a + .18, .3)) for a in (27.06, 27.28)]; golpe(27.38, .8); subida(27.75, 28.6, .11); aire(.85, 300, 2200, .30, 27.84); campanita(28.6, .22)
en('creak', 28.85, .25, 0, .7); golpe(28.7, .6); tramo('cruje', 28.75, 29.9, .16, 0, 1.); aire(.5, 300, 1500, .35, 29.55); en('gota', 30.0, .9, 0, .6); chapuzon(30.02, .8); aire(.75, 1800, 350, .8, 30.12, -.2, .2, .7); tramo('burbujas', 30.1, 30.78, .4, 0, 1.)
# la fábrica, el silencio y el dato
zas(30.82, .55); tramo('motorc', 30.8, 32.3, .30, 0, .4); [en('stamp', a, .2, p, 1.3) for a, p in ((31.0, -.5), (31.35, .5), (31.7, -.5), (32.05, .5))]; [pop(a, 380 + 30 * (k % 7), .13, .5 * (-1) ** k) for k, a in enumerate(np.arange(30.9, 32.3, .09))]; zas(32.32, .5, .34, .6); aire(1.3, 300, 1300, .5, 32.35, -.5, .5); aire(.4, 400, 3600, .8, 33.3)
subida(33.75, 34.70, .34); [tic(a, .26) for a in (33.76, 34.01, 34.26, 34.42, 34.54, 34.62)]
golpe(34.76, 1.3); en('explo', 34.8, .5) if 'explo' in C_ else None; aire(.9, 500, 5200, .8, 34.72); golpe(35.12, 1.7); campanita(35.14, .32); [pop(a, 340 + 50 * (k % 9), .14, .7 * np.sin(k)) for k, a in enumerate(np.arange(35.0, 36.5, .055))]
# el niño, el tapón y el doctor
zas(36.59, .45, .34, .6); golpe(36.64, .6); [latex(a, .18, 1.3) for a in (36.8, 37.2, 37.9, 38.3)]; [pop(a, 460, .14, p) for a, p in ((37.1, -.5), (37.5, .5), (38.4, -.4))]; aire(.35, 400, 2200, .35, 37.62)
zas(38.77, .45); [moja(38.98 + i * .13, .26, 1.2 + .03 * i, -.3 + .05 * i) for i in range(13)]; en('goma', 40.2, .3, 0, .7, .8, 5.); tono(40.0, .5, 220, 150, .14); golpe(40.64, 1.0); en('campana', 40.66, .2, 0, .6)
zas(41.42, .4, .34, .6); campanita(41.76, .2); campanita(41.9, .13); en('clicr', 42.05, .25)
# la pregunta
zas(42.75, .5); golpe(43.32, .5); zas(43.95, .45); golpe(43.97, .8, -.4); en('trago', 44.2, .4, -.4, 1.2, .5); zas(44.69, .45, .34, .6); golpe(44.7, .8, .4); en('gomab', 45.05, .3, .4, 1.); golpe(45.47, .8); tictac(45.5, 47.45, .25, .34); [aire(.45, 400, 1700, .3, a, p, -p) for a, p in ((45.75, -.6), (46.25, .6), (46.75, -.6), (47.2, .6))]
# la mesa y él
zas(47.52, .45); moja(48.05, .9); latex(48.08, .5, .8); en('goma', 48.4, .35, 0, 1.1, .6, 2.); zas(48.72, .45); tramo('mosca', 48.72, 49.85, .22, 0, 12.); moja(49.32, .35)
zas(49.92, .4, .34, .6); [latex(a, .22, 1.3) for a in (50.05, 50.22, 50.36)]; en('golpeg', 50.5, .5, 0, .8); tono(50.5, .45, 500, 180, .10); en('trago', 51.12, .8, 0, 1.05, .8); aire(.6, 300, 3200, .8, 50.98); golpe(51.46, .5); aire(.7, 300, 3600, .6, 51.5); subida(51.3, 52.18, .20)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
MU = np.tanh(M * .8) * float(os.environ.get('MU', .82)); MU = MU * (1 - .42 * ev); FX = np.tanh(X * .85) * float(os.environ.get('FX', 0.95)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX + MU; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'música', r(MU), 'dB; sin usar:', [n for n in C_ if n not in usados])
