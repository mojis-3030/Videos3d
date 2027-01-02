"""Sonidos y música (hecha por síntesis, propia) de «Encerrado en un baúl». Tiempos finales."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.; FIN = 80.2; RIT = json.load(open(D + '/ritmo.json')); DUR = RIT[-1][1]; aF = lambda s: float(np.interp(s, [k[0] for k in RIT], [k[1] for k in RIT])); SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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
def motor_(a, b, v=.2, p=0.): tramo('motorc', a, b, v, p, .4)
def pecho(a, b, v=.3, paso=.8):
    t = a
    while t < b: grave(t, v, 52); grave(t + .17, v * .6, 46); t += paso
def grillos_(a, b, v=.05): [tono(t, .09, 4200, 4300, v, rng.uniform(-.6, .6), .6) for t in np.arange(a, b, .32)]
def chapa(t, v=.8, p=0.): golpe(t, 1.3 * v, p); en('golpeg', t, .5 * v, p, .8); en('stamp', t, .35 * v, p, .7)
# los ojos y la cerradura
motor_(0, 2.5, .26); pecho(.15, 2.3, .55); aire(.3, 300, 900, .8, .1); aire(.35, 300, 1200, .9, .55); en('creak', 1.1, .2, .3, .7); tic(2.05, .35); campanita(2.1, .2); aire(.7, 300, 3800, 1.7, 2.35); motor_(2.8, 12.0, .2); aire(1., 1800, 500, 1.1, 2.95); tono(3.3, .5, 500, 1100, .06)
# segundos para pensar
[(tic(6.35 + .38 * i, .5, 0, 1500), grave(6.35 + .38 * i, .3, 60)) for i in range(5)]; pop(8.4, 420, .4); [pop(8.8 + .22 * i, 480 + 70 * i, .32) for i in range(3)]; tictac(9.3, 11.6, .5, .2); en('coche_pasa', 10.6, .18, .5); aire(.5, 300, 2600, 1.2, 11.8)
# gritar y patear
motor_(12., 19.6, .12); [en('gomab', 12.7 + .4 * i, .1, .3 * (-1) ** i) for i in range(4)]; pop(12.95, 380, .3); [chapa(a, .8, p) for a, p in ((14.0, -.4), (14.23, .4), (14.62, -.3), (15.0, .3))]; [golpe(13.2 + .39 * i, .5) for i in range(3)]; tono(13.4, 2.4, 900, 240, .03); pecho(13., 16.8, .35, .48); respira(15.5, .5, .5, False); respira(16.1, .5, .5, False); respira(17.1, 1.1, .7, True); respira(18.2, 1., .6, False); pop(17.15, 440, .35); [pop(18.6 + .16 * i, 460 + 90 * i, .32) for i in range(3)]
# algo que brille
motor_(19.6, 25.2, .1); pop(19.8, 480, .4); pecho(19.8, 21.2, .3); en('cloth', 20.4, .2, -.2, 1.1); campanita(21.15, .34); campanita(21.4, .2, .3); tono(21.1, 1.4, 700, 1100, .035); en('creak', 25.0, .3, .2, 1.2); pop(25.15, 420, .35); en('bigswitch', 25.4, .6, .2); chapa(25.47, .9); aire(.7, 300, 2800, 1.4, 25.5); pop(26.45, 620, .35); campanita(26.55, .24)
# los asientos
pop(27.55, 480, .4); en('boing', 28.75, .2, 0, 1.1); aire(.5, 400, 2000, 1., 29.6); [en('gomab', a, .25, p, .8) for a, p in ((31.4, -.3), (32.1, .3))]; pop(31.55, 400, .35); pop(20.65, 560, .3); pop(37.5, 520, .35); [en('creak', a, .35, p, .7) for a, p in ((31.45, -.2), (32.1, .2))]; chapa(32.98, .8, -.3); chapa(33.33, .8, .3); aire(.9, 300, 3200, 1.4, 33.9); pop(34.7, 640, .4); campanita(34.8, .22)
# la luz trasera
motor_(35.3, 49., .14); pop(35.75, 480, .4); en('boing', 36.4, .2, 0, 1.); en('piedra', 39.4, .25, .2, 1.4); en('stamp', 39.58, .35, .2, 1.3); aire(.4, 600, 2200, 1., 39.6); [golpe(a, .9) for a in (40.6, 41.38 - .4)]; en('cruje', 40.95, .4); en('golpeg', 41.2, .55); en('cae', 41.45, .35, .3); viento_ = tramo('viento', 41.2, 45., .22, 0, 1.); aire(.6, 300, 3000, 1.3, 42.05); [en('cloth', 42.6 + .28 * i, .12, -.3, 1.7, .14) for i in range(4)]; en('bocina', 44.0, .3, .2, 2.2, .5); pop(44., 560, .4)
# no brinques
tramo('viento', 45., 48.3, .28, 0, 2.); en('creak', 45.1, .3); pop(46.15, 300, .45); golpe(46.15, 1.2); en('coche_pasa', 46.9, .2, .5); en('brake', 48.1, .26, .1) if 'brake' in C_ else None; pop(48., 520, .35); chapa(48.75, .6); golpe(49.15, .7)
# 1995
aire(.5, 400, 2400, 1., 49.2); campanita(49.5, .3); pop(49.55, 440, .35); tono(49.5, 1.4, 600, 900, .03); aire(.5, 2400, 500, 1., 51.); tramo('pajaros', 51.3, 54., .07) if 'pajaros' in C_ else None; pop(51.95, 480, .35); aire(.5, 400, 1600, 1., 54.2); golpe(54.9, .8); chapa(55.83, 1.3); [golpe(56.05 + .28 * i, .6, .2 * (-1) ** i) for i in range(4)]; en('bigswitch', 57.0, .5); chapa(57.05, .7); campanita(57.2, .3)
# obligatorio
[(en('piedra', 58. + .35 * i, .14, -.2, .9), grave(58. + .35 * i, .25, 70)) for i in range(6)]; tramo('murmur', 58., 61.5, .14); en('stamp', 59.95, .9); golpe(59.95, 2.4); tramo('aplauso', 60.1, 61.6, .22, 0, .5)
# ni uno
grillos_(61.8, 64.2, .03); [pop(64.1 + .11 * i, 380 + 25 * i, .14, rng.uniform(-.6, .6)) for i in range(16)]; aire(1.6, 300, 1600, 1.2, 64.3); campanita(67.97, .34); golpe(67.97, 1.)
# míralo
[en('piedra', 69. + .24 * i, .14, -.2, .9) for i in range(4)]; en('bigswitch', 69.95, .45); chapa(70.0, .5); aire(.4, 300, 1800, .9, 70.); pop(70.55, 500, .4); campanita(70.6, .26)
# el final
motor_(72.1, 79.9, .17); aire(.5, 500, 2000, 1.2, 72.3); tic(73.95, .3); pop(74.0, 640, .4); campanita(74.08, .24); pop(76.2, 460, .4); pop(76.9, 560, .4); aire(.6, 3600, 300, 1.6, 78.2); chapa(78.75, .6); pecho(78.9, 80.1, .5); aire(.3, 900, 300, .8, 79.75)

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
