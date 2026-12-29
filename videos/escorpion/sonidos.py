"""Sonidos de «El bicho más caro del mundo»: cada movimiento con el suyo, sin música. Escrito en el tiempo del audio original; aquí se pasa al rápido (÷1.08)."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 60.5; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(60)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {.42, 29.6, 36.0, 39.95, 59.2}   # la persona: «hay mucho sonido cuando mueves la cámara». Solo suena en estos pocos momentos grandes
def cam(a, b, v=.9, p0=-.5, p1=.5, g=300, h=2200):
    if a in CAM: aire((b - a) / VEL, g, h, v * .75, a, p0, p1)
def golpe(t, v=.8, p=0.): en('golpeg', t, .7 * v, p, .85); grave(t, .8 * v); en('cae', t, .35 * v, p, 1.1, .8)
def patitas(t0, t1, v=.3, p=0., paso=.075): [en('piedra', t, v * (.7 + .3 * rng.random()), p + .2 * (k % 2), 1.6 + .5 * rng.random(), .1) for k, t in enumerate(np.arange(t0, t1, paso))]
def gotas(t, v=.5, r=1.): en('burb', t, v, 0, 1.5 * r, .3, 1.2); blip(t, 1500 * r, .12, .14)
def servo(t0, t1, f0, f1, v=.1, p=0.): tono(t0, (t1 - t0) / VEL, f0, f1, v, p, .35); tramo('motorc', t0, t1, v * 2.2, p, .4)
# fondo del desierto y del laboratorio, muy bajo
tramo('viento', 0, 20.1, .10); tramo('lamp', 20.2, 36.5, .06); tramo('ventila', 20.2, 36.5, .05); tramo('burbujas', 36.55, 38.7, .35); tramo('lamp', 46.1, 52.4, .06); tramo('viento', 55.4, 60.4, .10)
# 1 desierto
gotas(.12, .45); tono(.05, .45, 700, 1000, .06); cam(.42, 1.8, 1.7, 0, -.4, 200, 2600); grave(.5, .6); patitas(1.6, 2.7, .45, -.3, .09); cam(7.7, 10.4, .5, -.4, .4, 250, 900)
aire(.4, 2600, 700, 1.0, 2.55, .1, .1); golpe(2.98, .8, .1); en('hielo', 2.99, .35, .1, 1.3, .8); en('espada', 3.66, .7, .2, 1.3); en('choque', 3.72, .75, .3, 1.5); en('hielo', 3.76, .7, .5, 1.0); aire(.6, 700, 2600, .8, 3.75, .1, .9)
aire(.35, 1600, 300, 1.0, 3.84, .1, .1); golpe(4.14, 1.0, .1); en('caja_cae', 4.14, .4, .1, 1, .7); en('espada', 4.54, .7, -.1, 1.15); en('bigswitch', 4.6, .8, -.2, .6); en('golpe', 4.6, .7, -.3, .6); aire(.7, 900, 250, .9, 4.62, -.1, -.9); golpe(5.35, .35, -.9)
cam(4.8, 6.0, 1.3, -.5, .3); gotas(6.0, .5); cam(6.55, 7.6, .9, .4, -.3); aire(.3, 2400, 800, .7, 6.8); golpe(7.12, .55, -.2); en('hielo', 7.13, .35, -.2, 1.2, .7)
tramo('tela', 8.6, 10.5, .40, 0, 2.); [en('tela', 8.8 + k * .2, .22, -.7 + .2 * k, 2.2, .15, 1. + k) for k in range(8)]; en('pop2', 11.6, .5); en('pop', 12.4, .5, 0, .8); [blip(8.7 + k * .085, 700 + k * 45, .10, .07, .2) for k in range(15)]; en('stamp', 9.97, .65); en('notif', 10.0, .3); aire(.42, 1500, 200, 1.6, 10.96, .2, .2); golpe(11.36, 1.25, .2); en('choque', 11.36, .8, .2, .8); en('caja_cae', 11.38, .5, .3, .8, 1.4); en('cruje', 11.75, .3, .3, 1.2, .8); cam(10.6, 11.5, .7)
cam(12.3, 13.25, 1.4, .8, -.5); en('cruje', 12.85, .35, -.3, 1.6, .7, 2.); en('stamp', 13.4, .6); en('espada', 13.86, .5, -.4, 1.6); en('clicr', 13.94, .8, -.3, .6); en('clicr', 13.97, .8, .3, .55); grave(13.94, 1.0, 42)
cam(14.35, 15.75, 1.5, 0, -.5, 180, 1700); patitas(14.7, 16.0, .32, -.1); tramo('viento', 14.6, 16.2, .30, .3, 5.); cam(16.1, 16.75, 1.4, -.5, .1, 400, 3200); en('espada', 16.68, .85, 0, 1.25); golpe(16.76, 1.0); [grave(16.76 + k * .8, .45, 40) for k in range(1, 3)]
tramo('piedra', 16.95, 17.5, .15, -.6); [en('pop', 16.98 + k * .15, .40 - .08 * k, -.8 + .2 * k, .8) for k in range(4)]; tela_ = [en('tela', 18.3, .55, 0, 1.1, .6, 1.6), en('tela', 18.85, .3, 0, 1.4, .5, 4.)]; aire(.5, 1500, 500, .8, 18.25, 0, 0); en('espada', 19.10, .8, -.1, 1.35); en('clicr', 19.18, .8, 0, .6); aire(.4, 500, 2600, 1.2, 19.16); en('tela', 19.3, .5, 0, 1.7, .4, 1.6)
en('corredera', 19.95, .7, 0, 1.6, .8); en('bigswitch', 20.07, 1.0, 0, .55); grave(20.07, 1.1); en('corredera', 20.3, .5, 0, 1.4, .8)
# 2 laboratorio
servo(20.45, 21.42, 180, 420, .13, .4); cam(20.2, 21.0, .8); cam(21.0, 21.6, .8, -.3, .4); en('clicr', 21.58, .9, .2, .5); en('bigswitch', 21.6, .7, .2, .8); servo(22.05, 22.42, 500, 700, .10, -.4); cam(22.1, 23.2, .5, .5, -.4)
for t in np.arange(22.44, 23.08, .11): en('clicr', t, .35, -.1, 1.8); blip(t, 2600, .08, .05)
en('flash', 23.26, .9, 0, .9); grave(23.26, 1.0, 55); [pon(X, 23.12 + k * .035, filt(rng.normal(0, 1, 1500), 3000, 'high') * np.exp(-np.arange(1500) / 260) * (rng.random() > .3), .55, rng.random() - .5) for k in range(14)]; en('cruje', 23.3, .4, 0, 1.9, .4, 3.)
cam(23.35, 24.4, .8, -.4, 0); tono(23.8, .75, 300, 760, .11); tramo('burb', 23.8, 24.6, .16, 0, 4.); aire(.28, 1800, 700, .5, 24.7); en('gota', 25.03, .9); gotas(25.04, .55, .9); cam(25.3, 26.4, .4)
cam(26.5, 28.7, 1.4, 0, 0, 200, 2400); [blip(27.0 + 1.72 * (k / 30) ** .7, 900 + 40 * k, .10, .05, -.8 + 1.6 * rng.random()) for k in range(30)]; [en('burb', 27.0 + k * .17, .28, -.6 + .13 * k, 1.4 + .05 * k, .2, 1.2) for k in range(10)]; en('stamp', 28.74, .6); en('notif', 28.76, .3)
aire(.65, 800, 3200, 1.0, 28.95, -.8, 0); tramo('burbujas', 29.0, 29.7, .5); en('hielo', 29.6, .4, 0, 1.3, .7); cam(29.6, 31.5, 1.5, 0, 0, 220, 2600); [en('pop', 30.36 + k * .09, .3, -.4 + .4 * k, 1.2 + .1 * k) for k in range(3)]; aire(.4, 400, 3000, 1.3, 31.05, -.9, .9)
aire(.45, 300, 1500, .9, 29.3); golpe(29.75, .5); servo(31.0, 31.5, 240, 520, .13); en('bigswitch', 31.46, .8, 0, .8); [en('notif', 31.5, .28, 0, 1.4)]; [en('clicr', 32.2 + k * .105, .45, -.7 + .14 * k, .8 + .04 * k) for k in range(11)]; [blip(32.2 + k * .055, 800 + 35 * k, .09, .05, -.6 + .06 * k) for k in range(20)]; cam(32.2, 33.6, 1.2, 0, 0, 200, 1900); en('stamp', 33.3, .6)
[servo(32.3 + k * .6, 32.85 + k * .6, 260 + 60 * (k % 2), 420 - 60 * (k % 2), .08, [-.6, .6][k % 2]) for k in range(4)]; patitas(33.0, 34.6, .13, 0, .06); cam(34.6, 36.0, 1.1, .4, 0); gotas(34.6, .5); cam(36.0, 36.6, 1.6, 0, 0, 300, 3400); en('burb', 36.52, .9, 0, .7, .9, 6.2); grave(36.55, .8)
# 3 gota y cerebro
[en('burb', 36.8 + k * .3, .35, -.6 + .24 * k, .8 + .1 * k, .4, 1.2 + k * .7) for k in range(6)]; tono(37.6, .5, 400, 800, .08); en('pop2', 38.05, .4); cam(38.35, 39.4, 1.5, -.5, .5, 300, 2800); en('burb', 38.6, .6, 0, .7, .6, 6.2)
[(en('pop', 38.95 + k * .09, .5, -.5 + .2 * k, .9 + .08 * k), en('clicr', 38.95 + k * .09, .4, -.5 + .2 * k, .8)) for k in range(6)]; en('golpeg', 39.44, .35, 0, .8); [grave(39.5 + k * .5, .45, 46) for k in range(2)]; cam(39.95, 40.9, 1.6, 0, -.4, 180, 2400); grave(40.6, .5); en('tela', 40.6, .4, .6, 1.1, .5, 1.6); servo(40.95, 41.45, 500, 900, .08, .4); blip(41.5, 1500, .12, .3)
cam(41.15, 42.15, 1.4, -.4, .3, 250, 2800); [(blip(42.18 + k * .04, 1300 + 160 * k, .11, .22, -.5 + .2 * k), en('lever', 42.2 + k * .04, .15, 0, 2., .15)) for k in range(6)]; en('bigswitch', 42.32, .55); tono(42.95, .4, 330, 1320, .16); sube(42.7, 43.24, .3); en('flash', 43.24, .55, 0, .7); [blip(43.26 + k * .06, 1400 * 1.12 ** k, .09, .35, -.5 + .2 * k) for k in range(6)]; grave(43.24, .8)
cam(43.4, 44.45, 1.5, .3, -.3, 180, 2300); en('tela', 44.2, .3, .5, 1, .5, 1.6); en('tweez', 44.75, .7, .3, 1, .5); [blip(44.95 + k * .06, 1000, .08, .05) for k in range(5)]; en('clicr', 45.25, .3, 0, .9); tramo('burb', 45.6, 46.0, .15, 0, 6.); cam(45.0, 46.0, .35, 0, 0, 300, 2600); en('pop2', 45.62, .6, 0, .7)
# 4 hospital
en('bigswitch', 46.06, .9, 0, .8); tono(46.05, .5, 1100, 1300, .06); cam(46.1, 47.0, .9, 0, -.2); [blip(46.5 + k * .55, 1000, .09, .14, .4) for k in range(3)]; en('tweez', 46.9, .4, 0, 1.2, .5); cam(47.4, 48.5, 1.7, -.8, .8, 300, 2800)
patitas(48.5, 49.3, .22, -.2); en('cruje', 49.2, .3, -.3, 1.8, .4, 3.); en('espada', 49.62, .8, 0, 1.3); en('golpe', 49.72, .8, 0, .8); en('hielo', 49.73, .35, 0, .8, .6); grave(49.72, .9); cam(49.9, 50.55, .8, -.3, .4); [grave(50.4 + k * .4, .35, 48) for k in range(2)]
tono(50.7, .55, 420, 1260, .12); aire(.6, 900, 2800, .8, 50.75, -.4, .3); gotas(51.28, .6, 1.2); [blip(51.32 + k * .07, 1050 * 1.19 ** k, .11, .4, -.3 + .15 * k) for k in range(5)]; [en('pop', 51.4 + k * .22, .25, .3, 1.3) for k in range(3)]; aire(.4, 400, 2600, 1.3, 52.1); en('stamp', 52.48, .5)
# 5 casa
en('clicr', 53.2, .9, 0, .9); en('notif', 53.26, .7); aire(.4, 800, 3400, .9, 53.28, 0, .8); cam(53.4, 54.05, 1.2, -.5, .3); en('tela', 53.65, .4, .2, 1.2, .4, 1.6); tramo('mosca', 53.9, 54.8, .22, .5, 4.); aire(.25, 700, 2600, 1.2, 54.18, .1, .5)
for t, v in ((54.40, .9), (54.88, .6)): en('plaf', t, 1.0 * v, .4); golpe(t, .9 * v, .4); en('caja_cae', t + .02, .25, .4, 1.3, .5)
aire(.25, 700, 2800, 1.3, 54.68, .1, .5); aire(.7, 300, 2600, 1.8, 54.98, .6, -.3); en('tela', 55.2, .5, 0, .8, .6, 1.6); aire(.6, 2600, 400, 1.3, 55.4, 0, -.7)
patitas(55.45, 56.74, .9, .4, .06); tramo('viento', 55.4, 56.8, .22, .4, 8.); en('cruje', 57.05, .3, -.3, 1.7, .4, 2.); aire(.35, 2400, 500, 1.4, 57.25); en('tela', 57.5, .5, 0, .9, .4, 1.6); grave(57.58, .9); en('boing', 57.62, .3, 0, .8); servo(57.95, 58.35, 300, 640, .14, .6); en('clicr', 58.38, .9, .1, .7); en('hielo', 58.4, .4, .1, 1.5, .5)
aire(.6, 500, 2600, .9, 58.85); servo(58.9, 59.6, 600, 280, .08, .6); cam(59.2, 60.2, 1.4, -.4, 0, 250, 2600); [grave(59.4 + k * .4, .4, 44) for k in range(2)]; gotas(60.1, .45)
# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', .80)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
