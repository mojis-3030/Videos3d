"""Sonidos de «¿Cómo hicieron túneles debajo del océano?»: los de siempre más los nuevos, sin música. Tiempos del audio original."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 82.1; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
def pon(buf, t, x, v=1., p=0.):
    i = int(t / VEL * SR);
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

SH = [(i * 1.0, i + 1.0) for i in range(82)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {2.7, 15.4, 44.7, 73.5}   # pocos golpes de cámara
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
def rumor(t0, t1, v=.3):   # motor grave de la tuneladora
    k = int((t1 - t0) / VEL * SR); y = np.arange(k) / SR; u = np.linspace(0, 1, k); g = filt(rng.normal(0, 1, k), 380); g /= np.abs(g).max(); pon(X, t0, (np.sin(TAU * 48 * y) + .6 * np.sin(TAU * 96 * y) + 1.1 * g) * np.minimum(1, u * 10) * np.minimum(1, (1 - u) * 10), v)
def piedras(a, b, n, v=.3): [en('piedra', a + (b - a) * k / n, v * (.7 + .3 * rng.random()), .5 * (-1) ** k, .7 + .5 * rng.random(), .1) for k in range(n)]
def obra(t, v=.3, p=0.): en('golpeg', t, v, p, 1.3)
# la obra: la gota cae, busca por dónde entrar y la cámara baja
tramo('olas', 0, 3.3, .30, 0, .5); soplido(.05, .3, -.3); chapuzon(.42, .9, -.3); tramo('burbujas', .5, 4.0, .28, 0, .5); [en('gomab', a, .28, -.1, 1.5, .4) for a in (1.55, 1.92, 2.44)]; pop(1.55, 420, .4); cam(2.7, 3.9, .9, 0, 0, 300, 1900); [obra(a, v, p) for a, v, p in ((2.4, .25, .4), (3.1, .35, .5), (3.75, .4, -.3), (4.35, .45, .4), (4.8, .35, -.5), (5.5, .3, .5))]; en('creak', 4.1, .25, .5, 1.2); servo(3.2, 4.3, 160, 240, .05, .4); pop(5.22, 560, .5); tics(6.3, 7.6, 7, .16); rumor(5.2, 8.1, .16); piedras(6.4, 8.0, 5, .2); en('clicr', 7.9, .3)
# corte del mar: la gota choca con el fondo
aire(.7, 400, 2600, .8, 8.15, .5, -.5); tictac(8.3, 9.2, .22, .16); tramo('burbujas', 9.0, 14.0, .22, 0, 1.); tono(9.6, .9, 900, 380, .09); golpe(10.62, .7); en('boing', 10.66, .3, 0, 1.1); en('gomab', 11.2, .25, 0, 1.3); ballena(9.3, .16); soplido(12.5, .3); hondo(12.2, 15, .18); aire(.9, 500, 2400, .6, 13.0, -.6, .6); golpe(14.08, .6); piedras(14.1, 14.6, 4, .3); campanita(14.12, .14)
# de Inglaterra a Francia, 40 metros
cam(15.4, 16.3, .8, -.3, .3, 300, 2000); en('campana', 15.66, .3, -.5); pop(15.64, 480, .45, -.5); pop(16.32, 620, .45, .5); tramo('olas', 15.4, 17.2, .22, 0, 2.); tics(16.95, 17.4, 14, .18); tono(16.95, .45, 300, 900, .08); campanita(17.42, .26); pop(17.76, 520, .45); aire(1.6, 300, 1500, .7, 18.0, -.7, .7); tictac(18.4, 19.9, .3, .14); soplido(19.9, .3)
# roca blandita
golpe(20.32, .5); piedras(20.35, 20.7, 3, .3); en('gomab', 21.36, .5, -.2, .8); pop(21.38, 460, .5, -.2); servo(21.85, 22.8, 260, 620, .10, .3); en('piedra', 22.3, .6, .3, .9); piedras(22.25, 22.75, 7, .4); golpe(22.9, .5, .5); soplido(22.95, .25, .4); en('gota', 23.2, .5, -.2); [en('gomab', a, .35, -.2, 1.3) for a in (23.22, 23.74, 24.28)]; tono(23.55, .4, 500, 300, .07); en('stamp', 24.86, .9); golpe(24.86, .5)
# la máquina
hondo(25.5, 27.5, .3); en('creak', 25.9, .3, 0, .7); [pop(25.82, 300, .4), pop(26.25, 640, .4)]; tictac(26.4, 27.4, .2, .18); en('clicr', 27.55, .9); campanita(27.6, .22); soplido(27.6, .3); aire(.34, 2200, 300, .9, 28.95, .3, .3); golpe(29.28, 1., .4); en('cae', 29.35, .4, .4); [pop(29.5 + .13 * i, 460 + 110 * i, .3, .4) for i in range(3)]; tono(29.9, .25, 400, 800, .09); en('stamp', 30.08, .6); campanita(30.12, .16); rumor(30.5, 31.2, .3)
# muerde y tapa
rumor(31.2, 37.4, .20); piedras(32.28, 33.4, 11, .45); en('cruje', 32.3, .7, .3, .7, .6); golpe(32.3, .7, .3); pop(32.32, 380, .5, .3); aire(.7, 400, 1800, .6, 33.9, .6, -.5); servo(35.5, 36.0, 200, 420, .10, -.2); [en('golpeg', a, .4, p, 1.4) for a, p in ((35.9, .1), (35.96, -.1))]; golpe(36.04, .9); campanita(36.1, .2); pop(36.54, 520, .45)
for a, b in ((37.56, 38.38), (39.26, 40.04)): rumor(a - .3, b - .2, .32); en('cruje', a + .04, .8, .3, .75, .6); golpe(a + .02, .8, .3); piedras(a, a + .4, 6, .5); servo(b - .34, b - .04, 260, 520, .10); golpe(b, 1.); en('stamp', b, .6); campanita(b + .04, .22)
# por los dos lados
tramo('olas', 41, 43.2, .2, 0, 2.); pop(41.9, 420, .5, -.6); pop(42.14, 560, .5, .6); rumor(41.6, 45.4, .22); tics(43.42, 44.1, 24, .17); tono(43.42, .65, 240, 860, .09); campanita(44.1, .26); pop(44.36, 480, .4); cam(44.7, 45.3, .8, 0, 0, 300, 2000); piedras(45.2, 45.5, 4, .5); golpe(45.52, 1.); en('cruje', 45.55, .8, 0, .7, .8); piedras(45.55, 45.9, 7, .5); en('stamp', 45.95, .45); campanita(45.98, .26); [pop(46.0 + .09 * k, 700 + 90 * k, .22, .6 * (-1) ** k) for k in range(6)]; aire(.4, 500, 2000, .5, 46.95); en('creak', 47.3, .35); tono(47.3, .3, 500, 420, .08); pop(47.9, 460, .5); tic(48.5, .3); campanita(48.62, .16)
# la linterna
en('clicr', 49.45, .8); hondo(49.4, 54.6, .22); [pop(a, f, .4, p) for a, f, p in ((50.86, 520, -.5), (51.32, 620, .5), (51.86, 460, -.4), (52.34, 580, .4))]; aire(1.2, 300, 900, .5, 49.8, -.5, .5); aire(1.2, 300, 900, .5, 51.4, .5, -.5); pop(53.65, 480, .45); tictac(53.7, 54.6, .2, .26)
# la roca que no sirve
en('gomab', 54.95, .3, 0, 1.4); en('cruje', 55.4, .9, 0, .6, .6); golpe(55.4, .7); chapuzon(55.55, .8); piedras(55.5, 56.3, 8, .45); tramo('burbujas', 55.5, 56.6, .5, 0, 1.); tono(55.6, .5, 400, 900, .10); pop(55.72, 700, .5)
# por pedazos, tren de juguete
soplido(56.7, .25); golpe(57.16, .9); en('cae', 57.2, .3); obra(57.9, .3, -.4); obra(58.3, .3, .4); [golpe(a, .7, p) for a, p in ((59.12, .5), (59.32, -.3), (59.52, -.6))]; [pop(60.1 + .06 * k, 420 + 70 * k, .35, -.5 + .3 * k) for k in range(4)]; golpe(60.2, .6, .3); en('bocina', 60.42, .28, .3, 2.6, .4); [aire(.12, 900, 2600, .8, a, .2, .2) for a in np.arange(60.55, 61.3, .17)]; campanita(60.5, .16)
# tapar, flotar, hundir (cuando sale lo escondido NO suena nada nuevo)
en('stamp', 61.56, .9); golpe(61.56, .9); en('golpeg', 61.62, .4, .3, 1.3); tramo('olas', 61.4, 63.6, .34, 0, 3.); en('bocina', 62.5, .22, .3, .9, .8); pop(62.66, 520, .45); chapuzon(63.6, .9); tramo('burbujas', 63.7, 65.7, .45, 0, 1.); tono(63.78, .5, 520, 200, .09); golpe(64.34, .7); golpe(65.16, .8, .4); piedras(65.16, 65.4, 3, .3)
# Dinamarca-Alemania
aire(.6, 500, 2400, .6, 65.8, -.4, .4); [pop(66.12 + .16 * k, 420 + 80 * k, .4, 0) for k in range(5)]; tramo('viento', 66, 68.8, .14, 0, 2.); aire(.3, 700, 2000, .6, 67.42, .3, .3); pop(67.46, 560, .5, -.3); aire(.3, 700, 2000, .6, 68.12, .3, .3); pop(68.2, 460, .5, -.3); tictac(68.3, 68.8, .2, .12)
# 70 000 toneladas
aire(.4, 2400, 250, 1., 69.32); golpe(69.72, 1.2); en('trueno', 69.75, .5, 0, .9, 1.); en('creak', 69.95, .5, 0, .7); [pop(69.8 + .07 * k, 620 + 60 * k, .25, .6 * (-1) ** k) for k in range(4)]; tics(69.9, 70.95, 26, .17); tono(69.9, 1., 180, 880, .10, 0, .2); en('campana', 71.0, .5); golpe(71.0, .7); campanita(71.02, .2); pop(71.55, 480, .5); en('creak', 71.9, .3, 0, .9)
# el mar entero encima
hondo(72.5, 75.6, .32); aire(.8, 300, 1000, .5, 72.5, .5, -.5); en('creak', 73.1, .25, 0, .6); cam(73.5, 74.5, .9, 0, 0, 250, 1700); tramo('burbujas', 73.9, 75.6, .35, 0, 2.); [pop(74.12 + .06 * k, 700 + 60 * k, .22, -.6 + .15 * k) for k in range(8)]; ballena(74.4, .24); golpe(74.66, .5)
# ¿túnel o avión?
aire(1.1, 300, 1700, .9, 75.72, -.5, .5); pop(76.54, 460, .55); tictac(76.6, 77.6, .24, .14); soplido(77.7, .35); aire(1.0, 500, 3200, .8, 77.75, -.8, .8); pop(78.36, 640, .55); tictac(78.5, 79.1, .16, .24)
# el que le tiene miedo, y vuelta al mar
soplido(79.18, .25); [tic(79.4 + .05 * k, .13, .1 * (-1) ** k, 1500) for k in range(14)]; en('gota', 80.18, .6, .5); pop(80.2, 720, .5, .5); en('boing', 80.3, .4); aire(.5, 300, 2600, .8, 80.5); chapuzon(80.95, .7); tramo('burbujas', 81.0, 81.7, .4, 0, 1.); tramo('olas', 81.2, 82.05, .28, 0, 6.); aire(.8, 300, 1700, .5, 81.0)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', .8)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
