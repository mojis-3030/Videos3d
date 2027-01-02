"""Sonidos y música (hecha por síntesis, propia) de «La ciudad escondida bajo el hielo». Tiempos finales."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.; FIN = 88.9; RIT = json.load(open(D + '/ritmo.json')); DUR = RIT[-1][1]; aF = lambda s: float(np.interp(s, [k[0] for k in RIT], [k[1] for k in RIT])); SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(63)]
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
def zas(t, v=.45, d=.34, p=-.6): aire(d, 420, 4200, v, t - d * .45, p, -p, .9)   # soplido en cada cambio
def subida(a, b, v=.16): sube(a, b, v)
def quac(t, v=.3, r=1.):
    for k, dt in enumerate((0, .13)): u = tt(.12); f = r * (620 - 900 * u); y = np.sign(np.sin(TAU * np.cumsum(f) / SR)) * .5 + np.sin(TAU * np.cumsum(f * 2.4) / SR); pon(X, t + dt, filt(y, 2600) * np.sin(np.pi * u / .12) ** .7, v * (1 - .3 * k))
def moja(t, v=.4, r=1., p=0.): en('plaf', t, v, p, 1.5 * r); en('burb', t + .02, v * .5, p, 1.7 * r, .3, 1.2)
def latex(t, v=.4, r=1., p=0.): en('gomab', t, v, p, r)
def pasitos(a, b, v=.16, p0=-.4, p1=.4, paso=.062): [en('piedra', t, v * (.7 + .3 * rng.random()), p0 + (p1 - p0) * (t - a) / (b - a), 2.2 + .6 * rng.random(), .1) for t in np.arange(a, b, paso)]
# PEDIDO (31-12-2026): sin música y la fórmula de antes: suena lo que se mueve en la escena; la cámara, no (solo en el gancho).
_nada = lambda *a, **k: None
HK = 5.; _aire, _golpe, _zas = aire, golpe, zas
aire = lambda d, f0, f1, v, t, *a, **k: _aire(d, f0, f1, v * (.8 if t < HK else .32), t, *a, **k)
golpe = lambda t, v=.8, p=0.: _golpe(t, v * (1 if t < HK else .5), p)
zas = lambda t, *a, **k: _zas(t, .3) if t < HK else None
sube = subida = retumbo = latido = _nada
M[:] = 0

def chorrito(a, b, v=.35): tramo('ducha', a, b, v); tramo('burbujas', a, b, v * .7, 0, 1.)
def moneda_(t, v=.2, p=0.): campanita(t, v, p); campanita(t + .05, v * .5, p)
def clics(a, b, paso=.11, v=.2): [tic(t, v * (.7 + .3 * rng.random()), 0, 1500 + 300 * rng.random()) for t in np.arange(a, b, paso)]   # chasquidos del cachalote
def splash(t, v=.7, p=0.): chapuzon(t, v, p); golpe(t, v * .8, p)
def cola(t, v=.8, p=.2): aire(.35, 300, 2600, 1.2 * v, t - .3, -.3, .5); splash(t, v, p); en('golpeg', t, .7 * v, p, .9)
def olas(a, b, v=.12): tramo('ducha', a, b, v * .5, 0, 1.); aire(b - a, 260, 700, v * 5, a, -.4, .4, .7)
def lluvia_(a, b, v=.3): tramo('rain', a, b, v, 0, 1.)
def trueno_(t, v=.6, p=0.): en('trueno', t, v, p)
def motor_(a, b, v=.3, p=0.): tramo('motorc', a, b, v, p, .4)
def aleteo(a, b, v=.3, p=0.): [en('cloth', t, v, p, 1.9, .12) for t in np.arange(a, b, .17)]
def viento_(a, b, v=.3): tramo('viento', a, b, v, 0, 1.5)
def nieve_(t, v=.9): aire(.7, 300, 3600, 1.5 * v, t - .25, -.4, .4, .8); golpe(t, 1.3 * v); en('cae', t, .35 * v, 0, .8)
def luz_(t, v=.35, p=0.): en('bigswitch', t, v, p) if 'bigswitch' in C_ else tic(t, v, p)
def puerta_(t, p=0.): en('creak', t, .22, p, 1.3); pop(t + .12, 480, .3, p)
def traca(a, b, v=.2, paso=.16): [(tic(t, v, 0, 1100), en('piedra', t, v * .6, 0, 1.3, .1)) for t in np.arange(a, b, paso)]
# la llanura y la caída
viento_(0, 3.2, .3); [(golpe(a, 1.5), en('hielo', a + .02, .5, .1, .9), en('cruje', a + .03, .3, .1, 1.1)) for a in (.02, .5, 1.)]; aire(.7, 300, 1700, 1., .55); aire(.5, 400, 2600, 1.2, 2.5); nieve_(3.0, 1.); tramo('murmur', 3.6, 4.8, .2, 0, 1.); campanita(3.85, .25); nieve_(4.85, .8)
# Groenlandia
viento_(4.9, 11.2, .34); pop(5.4, 440, .35); pop(9.5, 520, .35); aire(.5, 500, 2200, 1., 10.0); pop(10.47, 600, .35); aire(.5, 500, 2200, 1., 10.9); en('puerta_abre', 10.95, .4) if 'puerta_abre' in C_ else en('creak', 10.9, .4)
# la calle se enciende
[luz_(12.2 + .2 * i, .4, .3 * (-1) ** i) for i in range(9)]; tramo('murmur', 12.8, 18.9, .15, 0, 2.); [puerta_(t, p) for t, p in ((14.18, -.3), (15.28, .3), (16.03, -.3), (17.13, .3), (18.08, -.3))]; campanita(15.45, .16, .3); en('papers', 16.2, .14, -.3); aire(.5, 300, 2600, 1.2, 18.8); nieve_(19.15, .8)
# zanjas
tramo('motorc', 19.2, 23.6, .3, 0, .4); tramo('ducha', 19.4, 23.5, .10) if 'ducha' in C_ else aire(4., 900, 1500, .8, 19.4); viento_(19.3, 26, .14); pop(22., 460, .35); [(en('stamp', 23.9 + .085 * i, .22, rng.uniform(-.6, .6), 1.3), golpe(23.9 + .085 * i, .5)) for i in range(13)]; pop(23.85, 400, .3); aire(1.1, 2600, 700, 1.4, 24.95); en('cloth', 25.3, .3, 0, .7); pop(25.1, 520, .3); nieve_(26.15, .8)
# doscientos
[pop(26.3 + .066 * i, 380 + 14 * i, .16, rng.uniform(-.6, .6)) for i in range(25)]; tics(26.3, 27.9, 26, .12); campanita(27.95, .26); tramo('murmur', 26.5, 28.6, .18, 0, 4.); aire(.6, 1600, 400, 1.1, 28.6); viento_(28.7, 30.4, .2); [tic(a, .14, .1, 2300) for a in np.arange(29.1, 30.2, .07)]
# reactor
golpe(30.55, 1.4); tono(30.5, .9, 90, 240, .16); zumbido(30.6, 33.6, .11); campanita(30.95, .2); pop(31., 420, .35); [tono(31.2 + .6 * i, .35, 420, 460, .035) for i in range(4)]; en('burb', 32.6, .25)
# la película
tic(33.65, .4); [tic(a, .07, -.3, 1700) for a in np.arange(33.8, 41.5, .085)]; tramo('aplauso', 34.9, 36.6, .2, 0, .5) if 'aplauso' in C_ else None; tramo('murmur', 34., 36.5, .1); [en('piedra', a, .1, .2, 1.2) for a in np.arange(37., 38., .28)]; tramo('aplauso', 38.3, 39.5, .12, 0, 2.) if 'aplauso' in C_ else None; campanita(39.75, .22); pop(39.95, 480, .35)
# el plan
aire(.6, 1400, 260, 1.3, 41.5); golpe(41.72, 1.1); [grave(a, .3, 46) for a in (42.3, 42.9, 43.5)]; tics(43.9, 46., 40, .15); aire(2.2, 200, 1600, 1.6, 43.9); pop(44.05, 420, .35); golpe(45.9, 1.5)
# el tren de papel
en('papers', 46.3, .35, 0, .9); en('stamp', 46.62, .6); golpe(46.62, .7); traca(46.6, 50.4, .22); tramo('motorc', 46.5, 50.4, .12, 0, .4); tics(47.35, 48.85, 24, .12); campanita(48.9, .24); aire(.5, 300, 1600, 1., 50.3); [pop(50.8 + .13 * i, 420 + 50 * i, .26, -.6 + .2 * i) for i in range(7)]
# Dinamarca
tramo('murmur', 52.5, 54.5, .06); en('trago', 53.0, .3) if 'trago' in C_ else None; pop(53.92, 380, .35); tictac(52.6, 54.5, .5, .12); aire(.4, 1800, 500, 1., 54.6); golpe(55.02, 2.2); en('stamp', 55.02, .6); en('papers', 55.05, .3); en('spray', 55.47, .6, -.2); en('plaf', 55.7, .3, -.4); en('boing', 55.9, .22); pop(56.95, 420, .35); tics(57., 57.9, 18, .14); campanita(57.95, .22)
# el hielo se mueve
aire(.8, 300, 1500, 1.1, 58.8); viento_(59., 65.3, .14); [en('piedra', 61.1 + .2 * i, .2, .1 * i, .9) for i in range(6)]; [en('hielo' if 'hielo' in C_ else 'cruje', a, v, p, r) for a, v, p, r in ((60.55, .5, -.4, .8), (61.5, .4, .4, .9), (62.4, .55, -.2, .7), (63.3, .5, .3, .8), (64.3, .65, 0, .6))]; [en('cruje', a, .4, p, .6) for a, p in ((60.9, .3), (61.9, -.4), (62.9, .2), (63.9, -.3), (64.7, .3))]; golpe(62.2, 1.3); golpe(64.35, 2.); [en('piedra', 61. + .33 * i, .16, rng.uniform(-.6, .6), .9) for i in range(12)]; [en('creak', a, .3, 0, .5) for a in (61.2, 63., 64.5)]
# se fueron
en('creak', 65.7, .3, 0, .6); tramo('motorc', 65.5, 66.8, .12, 0, .4); [luz_(66.9 + .11 * i, .4) for i in range(6)]; golpe(67.55, 1.); viento_(67.5, 72., .2); [(en('stamp', 68.64 + .06 * i, .3, rng.uniform(-.5, .5), .8), golpe(68.64 + .06 * i, .5)) for i in range(10)]; pop(69.05, 400, .3); aire(1.4, 2200, 700, .9, 69.6); nieve_(70.9, .8)
# 2024
aire(2.2, 240, 900, 2.6, 72.15, -.8, .6, .8); pop(72.6, 520, .35); [(bip(a, .14), tono(a + .1, .5, 1900, 900, .03)) for a in (75., 75.5, 76., 76.5, 77.)]; aire(1.6, 400, 2400, 1.3, 75.8); campanita(76.2, .34); campanita(77.3, .2)
# el celular y la factura
aire(.5, 500, 2000, 1.2, 79.4); viento_(79.4, 88.9, .24); tic(81.62, .3); pop(81.7, 640, .4); campanita(81.78, .24); pop(83., 420, .35); tramo('papers', 85.5, 86.5, .25, -.2); pop(85.4, 460, .4); pop(86.05, 560, .4); aire(.8, 1600, 300, 1.1, 87.2); [(golpe(a, 1.4), en('hielo', a + .02, .45, .1, .9), en('cruje', a + .03, .3, .1, 1.1)) for a in (87.9, 88.4)]

# --- mezcla: la voz manda. Voz con compresión suave (sin aplastarla) y efectos siempre por debajo, bajando despacio para que el fondo no «respire»
def lee(f, af=None): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
def media(x, k): k = max(1, int(k)) | 1; q = np.cumsum(np.concatenate([[0.], np.pad(x, k // 2, mode='edge')])); return (q[k:] - q[:-k]) / k
def maxi(x, k): k = int(k) | 1; return np.lib.stride_tricks.sliding_window_view(np.pad(x, k // 2, mode='edge'), k).max(1)
rep = lambda b: np.interp(np.arange(N), np.arange(len(b)) * 480 + 240, b)   # de bloques de 10 ms a muestras
blo = lambda x: x[:N // 480 * 480].reshape(-1, 480).mean(1)
v_ = np.zeros(N); z = lee(D + '/audio.mp3', 'acompressor=threshold=-22dB:ratio=2.2:attack=12:release=180:knee=6:makeup=1'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2))
rms = lambda x, k: np.sqrt(np.maximum(1e-12, media(blo(x ** 2), k)))   # k en bloques de 10 ms
VR = rms(v_, 25); hay = media(media(maxi((VR > .025).astype(float), 55), 16), 16); hayN = rep(hay)
FX = np.tanh(X * .85) * .8; vo = filt(filt(FX, 4500), 300, 'high'); FX = FX - vo * (.55 * hayN)[:, None]
FR = rms(FX.mean(1), 7); techo = .13 * 10 ** (-10 / 20); g = np.minimum(1, techo / FR); g = 1 - hay * (1 - g); g = media(-maxi(-g, 9), 7); FX *= rep(g)[:, None]
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); print('voz', r(v_), 'pico', round(np.abs(v_).max(), 2), 'efectos', r(FX))
