"""Sonidos de «¿Cómo construyeron las pirámides sin una sola máquina?»: los de siempre más los nuevos, sin música. Tiempos del audio original."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 76.1; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(76)]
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
# Giza
tramo('viento', 0, 9.1, .20, 0, 1.); soplido(.05, .28); cincel(.4, 5.4, 12); hala(.2, 6, .06, .34); hala(6, 9.1, .34, .30); cam(2.9, 4.6, .8, -.2, .2, 250, 1500); pop(4.66, 520, .5); tics(4.9, 6.1, 6, .16); tono(7.2, 1.7, 240, 520, .10, 0, .6); zumbido(7.2, 9.1, .14); pop(7.75, 640, .45); campanita(8.02, .14)
# dos millones y más que un carro
retumbo(9.3, 12.3, .22, .2, 1.); [en('golpeg', a, .30, rng.uniform(-.6, .6), 1.1 + .7 * rng.random()) for a in np.arange(9.7, 12.2, .11)]; tics(9.6, 12.3, 34, .13); golpe(12.36, 1.3); campanita(12.4, .28); pop(13.02, 520, .4); golpe(13.9, 1.1, -.4); en('creak', 14.0, .45, 0, .6); pop(14.46, 420, .45); aire(.3, 2200, 300, .7, 15.1, .4, .4); golpe(15.38, .8, .4); en('bocina', 15.5, .16, .4, 1.9, .5); campanita(15.5, .16)
# una cada dos minutos
tics(16.6, 17.35, 20, .18); golpe(17.4, .9); campanita(17.44, .2); tramo('burbujas', 18.0, 21.9, .16, -.4, 1.); pop(18.0, 420, .4, -.4); [(golpe(a, .75, .4), en('stamp', a, .35, .4)) for a in (18.8, 19.5, 20.15, 20.55, 20.9, 21.2, 21.45, 21.66, 21.84)]; pop(19.48, 560, .4, -.4); aire(1.2, 300, 2200, .5, 20.7, -.6, .6)
# ¿cómo la movías?
[(en('creak', a, .35, .1, .7), respira(a, .3, .4)) for a in (22.35, 23.25, 24.1)]; [respira(a, .5, .35, k % 2 == 0, .4) for k, a in enumerate((22.2, 22.75, 23.2))]; pop(23.46, 360, .5); en('gomab', 23.5, .35, 0, .8)
en('creak', 24.9, .45, 0, 1.1); hala(24.5, 26., .28, .3); cam(26., 27., .8, -.5, .4, 300, 1700); hala(26., 28.7, .42, .5); pop(25.5, 460, .5); pop(27.04, 560, .55)
tramo('viento', 28.8, 32.4, .22, 0, 3.); [en('creak', a, .5, 0, .6) for a in (29.2, 30.0, 30.6)]; pop(29.76, 480, .45); grano(29.7, 31.0, .3); golpe(31.12, 1.1); grano(31.05, 31.6, .6); en('cruje', 31.1, .5, 0, .5, 1.); tono(31.1, .5, 420, 130, .13); pop(31.26, 260, .5)
# la tumba
hondo(32.5, 39.2, .34); [en('cruje', a, .10, .5, 2.2, .6) for a in np.arange(32.6, 39, .31)]; soplido(33.1, .3); campanita(33.9, .2); pop(33.92, 420, .4); cam(35.6, 36.7, .8, 0, 0, 250, 1500); pop(36.46, 560, .45); campanita(36.5, .16); tramo('burbujas', 38.22, 39.25, .6, 0, 1.); en('gota', 38.6, .5); pop(38.36, 640, .5)
# los científicos
soplido(39.45, .25); en('clicr', 39.6, .4) if 'clicr' in C_ else None; [en('creak', a, .2, p, 1.6) for a, p in ((40.6, -.4), (40.9, .4))]; pop(40.95, 480, .45, -.4); tramo('burbujas', 41.65, 42.9, .4, .4, 1.); [en('gota', a, .4, .4, 1.1) for a in (41.8, 42.1, 42.4, 42.7)]; pop(42.55, 620, .45, .4); pop(43.05, 420, .4, -.4); pop(43.12, 520, .4, .4); tono(43.95, .4, 900, 450, .14, .4); golpe(44.06, .9); campanita(44.1, .28)
# rampas
pop(46.0, 520, .5); tono(46.0, .4, 300, 800, .09); golpe(47.2, 1.2); en('cae', 47.25, .5); pop(47.1, 480, .4); [(golpe(a, .7), pop(a + .03, f, .45)) for a, f in ((48.55, 420), (49.14, 520), (49.76, 620))]; tictac(48.7, 50.2, .31, .14); en('stamp', 50.4, .9); en('gomab', 50.45, .35, 0, .7)
# la película
[en('golpeg', a, .10, 0, 2.4) for a in np.arange(51.5, 53.1, .085)]; pop(52.36, 420, .45); en('stamp', 53.18, 1.1); golpe(53.18, .9); tono(53.18, .35, 300, 120, .12)
# su ciudad, sus panaderías, sus tumbas
tramo('viento', 54.0, 58.6, .18, 0, 6.); cincel(54.1, 55.1, 7, .3); [pop(54.97 + .028 * i, 300 + 16 * i, .22, -.6 + .05 * i) for i in range(24)]; golpe(55.58, .8); campanita(55.72, .18); aire(.6, 400, 1700, .5, 55.9, .4, -.4); [pop(56.42 + .083 * i, 460 + 40 * i, .3) for i in range(10)]; tramo('cruje', 56.0, 57.4, .08, 0, .5); campanita(56.62, .16); aire(.6, 400, 1700, .5, 57.35, -.4, .4); [golpe(57.66 + .09 * i, .4) for i in range(4)]; en('campana', 57.9, .28, 0, .8)
# 20 a 30 mil
marcha(58.8, 61.95, .3, .45, 0); tics(59.2, 59.6, 12, .18); golpe(59.62, .7); aire(.8, 300, 1700, .6, 59.9); tics(60.2, 60.7, 14, .18); golpe(60.72, 1.1); campanita(60.76, .24)
# la lupa
zumbido(62.1, 66.4, .10); [pop(a, f, .4, p) for a, f, p in ((63.48, 520, -.4), (63.99, 620, .4), (64.54, 460, -.4), (64.94, 580, .4))]; [aire(.7, 500, 1500, .3, a, p, -p) for a, p in ((62.4, -.5), (64.2, .5))]; pop(65.62, 480, .45); tictac(65.7, 66.4, .2, .26); aire(.4, 500, 3000, .7, 66.2)
# ¿paciencia o ayuda? (cuando sale lo escondido NO suena nada nuevo)
en('campana', 66.8, .5); golpe(66.82, .6); [en('gomab', a, .18, 0, 1.3) for a in (67.1, 67.4)]; pop(67.74, 360, .6); hala(68.5, 70.4, .3, .26); pop(69.86, 520, .55); aire(.4, 500, 2600, .7, 70.35, -.5, .5); tono(70.5, 1.1, 260, 620, .11, 0, .6); zumbido(70.4, 71.7, .14); pop(70.99, 660, .55); tictac(71.2, 71.7, .14, .24)
# el amigo
soplido(71.85, .25); [en('gomab', a, .14, 0, 1.5) for a in (72.3, 72.7, 73.1)]; en('golpeg', 72.0, .4, 0, 1.6); pop(73.24, 420, .6); golpe(73.7, .5); aire(.4, 400, 2600, .7, 74.15); cam(74.6, 76, .8, .2, -.2, 250, 1500); tramo('viento', 74.6, 76.05, .2, 0, 7.); cincel(74.7, 75.9, 4); hala(74.7, 76, .08, .05)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', 1.0)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
