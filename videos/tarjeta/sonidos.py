"""Sonidos de «¿Cómo gana dinero una tarjeta de crédito?»: los de siempre más los nuevos, sin música. Tiempos del audio original."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 79.75; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(79)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {2.4, 17.0, 27.3, 78.5}   # pocos golpes de cámara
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
def mon(t, v=.12, f=2600, p=0.): u = tt(.35); pon(X, t, sum(a * np.sin(TAU * f * m * u) * np.exp(-u * k) for m, a, k in ((1, 1, 14), (1.48, .7, 17), (2.71, .4, 26))), v, p)   # moneda
def monedas(a, b, n, v=.05): [mon(a + (b - a) * (k + rng.random()) / n, v * (.6 + .6 * rng.random()), 2500 + 1500 * rng.random(), rng.uniform(-.6, .6)) for k in range(n)]
def bip(t, v=.16, p=0.): tono(t, .09, 1900, 1900, v, p); tono(t + .11, .13, 2500, 2500, v, p)
def nam(t, v=.8, p=0.): golpe(t, .7 * v, p); en('stamp', t, .4 * v, p); pop(t + .02, 260, .5 * v, p)
# la plaza: cae la tarjeta y se clava
aire(1.7, 300, 3400, .9, .05, -.2, .1); golpe(1.76, 1., 0); en('stamp', 1.77, .6); campanita(1.98, .22); campanita(2.12, .16); cam(2.4, 3.6, .8, -.3, .3, 300, 1700); monedas(2.2, 6.6, 50, .045); pop(4.5, 420, .5); pop(4.78, 520, .3); pop(4.9, 560, .3); tictac(5.1, 5.9, .2, .14); pop(5.94, 620, .55); pop(6.54, 760, .55); campanita(6.58, .14); aire(.4, 500, 2400, .7, 7.2)
# la tienda: 100 -> 98
aire(.3, 700, 1800, .5, 7.75, -.4, 0); bip(8.16, .20); en('clicr', 8.16, .5); mon(9.26, .2, 2400, -.4); pop(9.28, 480, .5, -.4); aire(1., 400, 1500, .5, 10.45, -.4, .3); en('clicr', 11.0, .4); en('golpeg', 11.55, .7, 0, 1.6); en('stamp', 11.55, .8); mon(11.57, .22, 1700); tono(11.6, .5, 1300, 380, .10); en('gomab', 12.18, .5, 0, 1.2); pop(12.2, 380, .4); mon(12.75, .14, 2100, .4); en('stamp', 13.36, .9); golpe(13.36, .5); campanita(13.38, .16); aire(.5, 400, 2600, .8, 14.05)
# se los reparten
en('boing', 14.75, .25); pop(14.98, 460, .5); [en('gomab', a, .22, 0, 1.5) for a in (15.2, 15.98)]; [pop(16.52 + .05 * k, 520 + 160 * k, .5, -.5 + .5 * k) for k in range(3)]; en('stamp', 16.52, .4); cam(17., 18.2, .8, -.5, .5, 300, 1900); pop(18.92, 440, .45); soplido(19.05, .25); nam(19.45, .7); mon(19.5, .16, 2600); aire(.8, 400, 1700, .5, 19.8, -.4, .4); soplido(20.95, .25); nam(21.36, .85); mon(21.4, .16, 2200); pop(21.45, 500, .4); aire(1., 300, 1800, .6, 21.8, -.4, .4); grave(22.7, .3); soplido(23.65, .3); nam(24.05, 1.2); mon(24.1, .24, 1700); monedas(24.1, 25., 14, .07); en('campana', 24.12, .35)
# por millones
mon(25.42, .2, 2300, -.2); mon(25.54, .2, 2700, .2); pop(26.32, 380, .45); en('gomab', 26.6, .2, 0, .8); cam(27.3, 28.6, .9, 0, 0, 250, 2200); monedas(27.4, 30.8, 90, .045); tics(27.55, 28.5, 28, .16); tono(27.55, .9, 240, 1100, .10, 0, .2); golpe(28.5, .8); campanita(28.52, .26); pop(29.24, 520, .4); tictac(29.6, 30.7, .16, .16); hondo(29.6, 30.9, .16)
# el negocio bueno
en('creak', 31.55, .3, 0, .6); [aire(.16, 500, 1300, .5, a, d, -d) for a, d in ((31.6, -.5), (31.82, .5), (32.04, -.5))]; [mon(31.75 + .12 * k, .12, 2200 + 200 * k, .5 * (-1) ** k) for k in range(6)]; hondo(33.2, 36.1, .26); tictac(33.4, 34.3, .3, .16); golpe(34.62, .8); [en('stamp', a, .35) for a in (34.88, 35.06)]; golpe(35.26, 1.2); en('stamp', 35.26, .9); en('campana', 35.28, .4, 0, .8); monedas(35.35, 36.1, 16, .07)
# 60 al año, 5 cada mes
[en('gomab', 36.36 + .09 * k, .16, -.5 + .12 * k, 1.8) for k in range(9)]; pop(36.4, 520, .5); [tic(37.1 + .07 * k, .22, -.4 + .1 * k, 1700 + 90 * k) for k in range(9)]; aire(.36, 2400, 260, .9, 38.28); golpe(38.62, 1.2); en('cae', 38.68, .4); en('trueno', 38.64, .3, 0, 1., 1.); pop(39.98, 440, .5); golpe(40.66, .7); en('cruje', 40.68, .5, 0, .8, .6); [pop(40.8 + .035 * k, 420 + 50 * k, .28, -.5 + .09 * k) for k in range(12)]; [tic(41.76 + .075 * k, .28, -.4 + .07 * k, 1500 + 110 * k) for k in range(12)]; campanita(42.68, .18)
# la bola de nieve
tramo('viento', 43, 50.2, .18, 0, 2.); golpe(43.4, 1.); en('cae', 43.46, .3); pop(45.24, 520, .5); campanita(45.3, .16); en('cruje', 45.4, .25, 0, 1.4, .6); [pop(a, 420 + 60 * i, .4) for i, a in enumerate((46.9, 47.35, 47.8, 48.45))]; tramo('piedra', 46.2, 48.4, .10, 0, .1); aire(.75, 200, 3000, 1.2, 48.35, -.5, .4); retumbo(48.2, 49.1, .3, .1, 1.); [tic(48.5 + .07 * k, .22, 0, 1500 + 160 * k) for k in range(8)]; golpe(49.07, 1.3); en('plaf', 49.08, .8); en('cae', 49.12, .6); en('boing', 49.5, .2, .4); aire(.35, 2200, 300, .8, 50.6, -.4, -.4); golpe(50.96, 1.1, -.3); en('stamp', 51.62, .8, -.3); pop(51.64, 360, .4, -.3)
# el bote
tramo('olas', 52.2, 59.4, .30, 0, 1.); en('creak', 52.7, .3, 0, .7); soplido(53.0, .3); en('gomab', 53.1, .6, 0, .7); chapuzon(53.12, .5); campanita(54.36, .12); tramo('burbujas', 53.95, 59.3, .22, .3, 1.); [en('gota', a, .4, .4, 1.2) for a in np.arange(55.25, 59.2, 1.05)]; aire(.7, 300, 1500, .6, 55.4, .4, 0); tono(55.35, .9, 600, 240, .10); pop(56.4, 380, .5); tono(57.35, .25, 420, 400, .09); pop(57.6, 460, .4); en('creak', 58.2, .3, -.2, .8); pop(58.68, 360, .5)
# las cámaras
en('clicr', 59.5, .8); zumbido(59.5, 64.3, .10); [tic(59.45 + .625 * k, .22, .3 * (-1) ** k, 1300) for k in range(7)]; [pop(a, f, .4, p) for a, f, p in ((60.88, 520, -.4), (61.43, 620, .4), (62.01, 460, -.4), (62.53, 580, .4))]; pop(63.32, 480, .45); tictac(63.4, 64.2, .2, .26); aire(.4, 500, 3000, .7, 64.05)
# el truco (cuando sale lo escondido NO suena nada nuevo)
[mon(64.78 + .05 * k, .12, 2000 + 220 * k, -.2) for k in range(5)]; pop(65.12, 520, .5); aire(.4, 500, 1900, .6, 66.1, -.3, .3); en('stamp', 66.54, 1.); golpe(66.54, .8); mon(66.56, .2, 2500, .3); en('stamp', 67.32, 1.); golpe(67.32, .8); campanita(67.36, .22); tono(67.9, .5, 400, 900, .09); tramo('burbujas', 68.3, 69.3, .4, 0, 1.); tono(68.5, .7, 900, 220, .10); [en('gota', a, .35, -.1, 1.2) for a in (68.6, 68.85, 69.1)]; campanita(69.0, .28); pop(69.0, 700, .5); aire(.6, 300, 1700, .6, 69.75, -.4, .3); monedas(69.8, 72.3, 46, .05); en('stamp', 71.72, 1.); golpe(71.72, .9); campanita(71.76, .24)
# completo o mínimo
soplido(72.55, .35); pop(72.6, 420, .4); pop(73.28, 560, .5); tictac(73.4, 74.2, .24, .16); pop(74.34, 620, .55); bip(74.62, .10); pop(75.54, 440, .55); [tic(75.95 + .15 * k, .24, 0, 1500 if k % 2 else 1900) for k in range(4)]; aire(.3, 500, 2000, .5, 76.35)
# sin mirar, y vuelta a la plaza
[bip(76.94 + .385 * k, .15, .3) for k in range(4)]; [mon(77.0 + .385 * k, .12, 1800, .3) for k in range(4)]; en('cruje', 77.2, .2, .4, 2., .6); tramo('motorc', 77.0, 78.2, .10, .4, .4); cam(78.5, 79.7, .8, .2, -.2, 300, 1900); campanita(79.0, .12)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', 1.1)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
