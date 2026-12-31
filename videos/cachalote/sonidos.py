"""Sonidos y música (hecha por síntesis, propia) de «La basura más cara del mundo». Tiempos finales."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.; FIN = 62.9; RIT = json.load(open(D + '/ritmo.json')); DUR = RIT[-1][1]; aF = lambda s: float(np.interp(s, [k[0] for k in RIT], [k[1] for k in RIT])); SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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
# mar abierto
olas(0, 5.3, .16); olas(5.3, 12.2, .12); olas(12.2, 18.1, .12); golpe(.03, .8); zas(.55, .4); tramo('spray', 1.05, 1.9, .3) if 'spray' in C_ else None; aire(.9, 900, 3600, 1.4, 1.0); ballena(.75, .16)
splash(2.75, .7, .3); en('cae', 2.76, .35, .3); cola(3.36, .9); splash(3.95, .7, .3); en('piedra', 3.96, .5, .3, .8); cola(4.42, 1.)
soplido(5.35, .2); campanita(5.85, .2); tramo('burbujas', 5.5, 6.7, .25, 0, 1.); [en('gomab', a, .12, 0, 1.) for a in (5.9, 6.4)]
aire(.42, 1800, 500, 1., 7.0); splash(7.42, 1.); soplido(7.5, .2)
[en('papers', a, .2, q, 1.2, .4) for a, q in ((9.1, -.5), (9.5, .4), (9.9, -.2), (10.3, .5))]; tics(9.1, 10.45, 24, .13); campanita(10.5, .3)
[(splash(11.62 + .2 * i, .4, -.5 + .25 * i), pop(11.62 + .2 * i, 420 + 60 * i, .2)) for i in range(5)]
en('stamp', 13.75, .5); golpe(13.75, .5); en('creak', 15.15, .25, 0, 1.7); golpe(15.22, .8); en('boing', 15.98, .2, 0, 1.1); aire(.6, 500, 2400, 1.2, 15.98)
en('stamp', 17.06, .6); golpe(17.06, .5); aire(1., 900, 3400, 1.5, 16.35); ballena(16.5, .2)
# lo hondo
splash(18.2, .6); hondo(18.2, 22.4, .16); tramo('burbujas', 18.2, 20.3, .28); clics(18.6, 19.5, .13, .22); clics(19.5, 19.84, .05, .24); en('cruje', 19.88, .6, 0, .8); golpe(19.88, 1.1); tramo('burbujas', 19.9, 21.4, .26, 0, 2.); pop(20.3, 380, .4); en('piedra', 21.55, .3, 0, 1.3); en('gomab', 21.0, .15)
# la tripa
en('goma', 22.5, .3, 0, .8) if 'goma' in C_ else None; tramo('burbujas', 22.6, 29.8, .14, 0, .5); [en('piedra', a, .16, q, 1.7) for a, q in ((22.8, -.4), (23.1, .3), (23.45, -.1), (23.8, .4), (24.1, -.3))]
[(en('gomab', 24.5 + .35 * i, .22, -.5 + .2 * i, 1.1), en('burb', 24.55 + .35 * i, .22, 0, 1.5, .25, 1.2)) for i in range(6)]; [en('gota', a, .2, q) for a, q in ((26.8, -.4), (27.2, .3), (27.6, 0))]; en('goma', 28.2, .35, 0, .7); en('boing', 29.36, .22, 0, .9); golpe(29.36, .8); campanita(29.45, .2)
# uno de cada cien
hondo(30, 34.3, .14); tramo('burbujas', 30, 31.4, .16); ballena(30.5, .2); ballena(31.7, .13); tics(31.95, 32.85, 26, .15); campanita(32.85, .34); clics(33.3, 34.1, .12, .12)
# por dónde sale
hondo(34.35, 40.7, .14); pop(34.6, 520, .35); en('creak', 34.75, .3, 0, .8); [tic(a, .18) for a in np.arange(35.3, 37.7, .3)]; tramo('burbujas', 37.5, 38.25, .2); en('gomab', 38.0, .3); en('boing', 38.3, .3, 0, .8); pop(38.32, 260, .7); golpe(38.33, 1.6); tramo('burbujas', 38.35, 39.9, .36, 0, 1.); en('stamp', 38.62, .3); aire(.9, 400, 2400, 1.8, 39.75); tramo('burbujas', 39.8, 40.6, .3)
# flota y llega
splash(40.76, .9); olas(40.8, 44.8, .2); [en('gota', a, .2, q) for a, q in ((41.3, -.3), (41.9, .3), (42.4, 0))]; tics(41.0, 42.65, 9, .18); tramo('gaviotas', 42.6, 44.7, .14, .3, .5) if 'gaviotas' in C_ else None; golpe(42.95, .8); golpe(43.35, 1.3); en('cae', 43.36, .4); en('piedra', 43.4, .3)
# la perfumería
aire(.4, 1800, 500, 1., 44.97); golpe(45.38, 1.6); en('cae', 45.38, .4); [en('cristal' if 'cristal' in C_ else 'piedra', 45.42 + .05 * i, .1, .5, 2.4) for i in range(3)]; tramo('spray', 47.15, 47.5, .25) if 'spray' in C_ else None; campanita(47.45, .34); campanita(47.62, .2, .3); soplido(47.2, .2); tramo('burbujas', 48.7, 50.2, .22, 0, 1.); campanita(49.3, .16, -.3); campanita(49.8, .16, .3)
golpe(51.95, 1.7); en('cruje', 51.8, .4, .2, .9); en('cae', 51.96, .45); ballena(52.2, .2); [tramo('spray', a, a + .32, .34, .2) for a in (53.2, 53.65)] if 'spray' in C_ else None
# el celular
aire(.5, 500, 2000, 1.3, 54.3); tic(56.5, .3); pop(56.55, 640, .4); campanita(56.62, .24); aire(.5, 400, 2600, 1.2, 57.3)
# ¿la recoges?
olas(57.8, 60.6, .2); tramo('gaviotas', 57.9, 60.2, .12, -.3, 3.) if 'gaviotas' in C_ else None; en('cloth', 58.8, .3, .4, 1.1); pop(59.35, 420, .35); en('boing', 59.62, .14, .3, 1.5); pop(60.03, 520, .3); splash(60.74, 1.3); en('golpeg', 60.74, .7); aire(1., 900, 3400, 1.2, 60.85); ballena(61.0, .18); olas(61, 62.9, .2); campanita(62.55, .16)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
MU = np.tanh(M * .8) * float(os.environ.get('MU', .82)); MU = MU * (1 - .42 * ev); FX = np.tanh(X * .85) * float(os.environ.get('FX', 1.0)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX + MU; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'música', r(MU), 'dB; sin usar:', [n for n in C_ if n not in usados])
