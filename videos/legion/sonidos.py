"""Sonidos de «¿Cómo trasladaban los antiguos ejércitos miles de soldados?»: los de siempre más los nuevos, sin música. Tiempos del audio original."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 74.4; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(74)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {2.6, 23.55, 45.6, 73.0}   # pocos golpes de cámara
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
# la columna
tramo('viento', 0, 9.7, .20, 0, 1.); marcha(.3, 6.0, .10, .55); marcha(6.0, 9.7, .55, .5); soplido(.05, .28); cam(2.6, 4.2, .8, -.2, .2, 250, 1500); campanita(6.4, .14); pop(6.9, 480, .5); tics(6.9, 8.9, 14, .15); en('gomab', 8.95, .3, 0, .9)
# el mapa
aire(.35, 700, 3000, .7, 9.7); marcha(9.8, 12.25, .34, .34, 1); [pop(9.75 + .4167 * k, 460 + 60 * k, .34, .3 * (-1) ** k) for k in range(1, 6)]; golpe(12.25, .7); campanita(12.15, .26); aire(.25, 2200, 300, .8, 12.75, .4, .4); golpe(12.98, .9, .3); tics(13.1, 13.95, 10, .2); en('campana', 13.95, .3, .3); marcha(14.5, 16.5, .8, .6); pop(14.82, 420, .4); en('creak', 15.6, .4, 0, .8); pop(15.62, 340, .5)
# la carga
marcha(16.5, 23.5, .42, .3); en('stamp', 17.16, .7); golpe(17.16, .5); [(soplido(a, .3), pop(a + .06, f, .5, p), campanita(a + .1, .12, p)) for a, f, p in ((20.18, 460, -.5), (21.02, 540, .5), (21.9, 400, -.5), (22.76, 620, .5))]; en('golpeg', 20.24, .5, -.5, 1.8); en('campana', 21.96, .3, -.5, 1.7); aire(.12, 1200, 5000, .5, 23.0, .5, .5); cam(23.55, 24.05, .8, 0, 0, 300, 1900)
golpe(24.05, 1.1); en('cae', 24.1, .4); en('creak', 24.15, .5, 0, .6); [tic(24.3 + .19 * k, .18, 0, 1300 + 90 * (k % 4)) for k in range(9)]; pop(24.7, 480, .5); pop(25.64, 620, .3)
# las mulas de Mario
marcha(26.2, 31.05, .34, .4); [en('golpeg', a, .10, .4, 2.2) for a in np.arange(26.4, 31, .4245)]; pop(28.94, 520, .45); en('boing', 29.95, .45, -.2, 1.); pop(29.95, 640, .5, -.2); en('stamp', 30.4, .6); golpe(31.08, .5); soplido(31.0, .3, .4); [(golpe(a, .5 + .15 * i, -.2), en('cae', a + .02, .3, -.2, 1.2)) for i, a in enumerate((31.75, 32., 32.28, 32.55))]; en('creak', 32.35, .4, -.2, .7)
# el hambre y la montaña de trigo
[en('golpeg', a, .28, .3 * (-1) ** i, 1.8) for i, a in enumerate(np.arange(33.2, 35.7, .449))]; retumbo(33.3, 35.7, .16); tono(34.22, .5, 160, 90, .14); pop(34.24, 380, .5); tramo('viento', 35.9, 41.6, .16, 0, 3.); tics(36.76, 37.4, 16, .16); pop(37.42, 480, .4); aire(.4, 2400, 250, 1., 38.5); golpe(38.92, 1.3); grano(38.9, 40.0, .5); en('cae', 38.96, .6); campanita(39.4, .2); grano(40.02, 40.36, .4); [(golpe(a, .8), grano(a, a + .3, .4), campanita(a + .05, .12)) for a in (40.66, 41.12, 41.5)]
# la comida mandaba
soplido(41.9, .3); en('campana', 41.95, .45); campanita(42.1, .2); [en('gomab', a, .16, 0, 1.2 + .2 * rng.random()) for a in (42.4, 42.65, 42.95, 43.2)]; pop(42.64, 420, .5); aire(.5, 3200, 300, .9, 43.8); pop(43.92, 260, .6); [(golpe(a, .8, p), en('golpeg', a + .02, .5, p, 1.6)) for a, p in ((44.6, -.5), (44.84, .5))]; hondo(44, 45.5, .2)
# el río y el puente
cam(45.6, 47.2, .7, -.3, .3, 300, 1600); tramo('olas', 45.6, 56.9, .22, 0, 3.); marcha(45.7, 47.0, .16, .2); en('gomab', 47.05, .3, 0, .8); pop(46.95, 360, .4); golpe(48.36, 1.1); en('stamp', 48.36, .7); golpe(48.72, .8); campanita(49.55, .22); en('campana', 49.52, .25, -.4); [(en('golpeg', a, .26, .4 * (-1) ** i, 1.2 + .3 * (i % 3)), en('stamp', a + .02, .10, .4 * (-1) ** i, 1.4)) for i, a in enumerate(np.arange(51.05, 52.9, .16))]; campanita(52.68, .26); marcha(53.1, 54.7, .4, .5); pop(54.0, 460, .45); aire(.8, 400, 2000, .7, 54.75, .2, -.2); pop(55.02, 560, .4); golpe(55.96, .7); en('cruje', 56.0, .3, 0, .6, 1.); en('trueno', 56.62, .35, 0, .9, 1.2); chapuzon(56.6, .8)
# se busca
aire(.25, 2600, 500, .6, 57.0); en('stamp', 57.24, .9); [en('golpeg', a, .5, p, 1.7) for a, p in ((57.4, -.4), (57.56, .4))]; [pop(a, f, .4) for a, f in ((58.36, 460), (58.92, 560), (59.72, 660))]; [tic(57.7 + .4545 * k, .14, .2 * (-1) ** k, 1500) for k in range(7)]; pop(60.84, 480, .45); tictac(60.9, 61.9, .2, .26); aire(.4, 500, 3000, .7, 61.65)
# la organización (cuando pasa lo escondido NO suena nada nuevo)
[en('gomab', a, .28, 0, .8) for a in (62.4, 62.95)]; pop(62.74, 420, .5); en('stamp', 63.72, .9); tono(63.65, .4, 500, 160, .12); golpe(63.74, .7); tramo('viento', 64.0, 66.1, .16, 0, 5.); aire(.5, 400, 1600, .7, 64.45); golpe(64.95, 1.2); en('golpeg', 64.96, .7, 0, 1.3); campanita(64.98, .2)
# ¿y tú?
marcha(66.2, 70.9, .22, .3); golpe(67.12, 1.2, -.3); en('cae', 67.16, .5, -.3); en('boing', 67.18, .18, -.3); pop(67.02, 480, .4, .4); pop(68.44, 620, .55, .4); pop(69.44, 440, .55, .4); golpe(69.8, .8, -.3); en('creak', 69.6, .4, -.3, .7); tictac(70.2, 70.9, .18, .22)
soplido(71.0, .3); [en('golpeg', a, .45, -.1, 1.) for a in (71.0, 71.8, 72.32)]; [respira(a, .3, .55, k % 2 == 0) for k, a in enumerate(np.arange(71.1, 72.8, .39))]; pop(72.36, 700, .5, -.4); cam(73.0, 74.3, .8, .2, -.2, 300, 1700); tramo('viento', 73, 74.35, .2, 0, 7.); marcha(73.1, 74.2, .14, .1)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', 1.0)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
