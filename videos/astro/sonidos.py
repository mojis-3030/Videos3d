"""Sonidos de «¿Por qué los astronautas envejecen de forma diferente?»: los de siempre más los nuevos, sin música. Tiempos del audio original."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 72.85; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(72)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {3.0, 10.9, 44.0, 71.0}   # pocos golpes de cámara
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
# la órbita y la cara partida
zumbido(0, 10, .14); soplido(.05, .3); tictac(.5, 4.8, .5, .16); cam(3.0, 4.6, .9, -.4, .3); [respira(a, .9, .5, k % 2 == 0) for k, a in enumerate((4.6, 5.9, 7.7, 8.9))]; tictac(6.0, 7.6, .27, .24); pop(6.32, 640, .45); soplido(6.4, .28); pop(7.42, 340, .5); campanita(7.6, .24); pop(9.2, 280, .5); en('boing', 9.22, .2)
cam(10.9, 11.75, 1.0, 0, 0, 300, 2400); pop(10.15, 460, .5); [pop(10.22 + .05 * k, 520 + 50 * k, .2, -.6 + .15 * k) for k in range(9)]; tictac(10.4, 11.6, .2, .3)
# 28,000 km/h
zumbido(11.8, 15.2, .14); tics(12.6, 13.6, 26, .16); campanita(13.62, .16); [aire(.55, 350, 2300, .75, a, p, -p) for a, p in ((12.0, .6), (13.05, -.6), (14.1, .6))]; en('jet_sube', 14.8, .3, 0, 1.2, 1.4)
# más rápido, más lento
pop(15.3, 520, .4); pop(15.42, 420, .4); tramo('viento', 15.8, 18.9, .28, 0, 2., lambda u: .3 + .7 * u); tictac(15.6, 16.9, .22, .26); [tic(t, .3, .3, 1300) for t in (17.2, 17.62, 18.1, 18.62)]; pop(17.42, 330, .5, .3); tono(17.4, .7, 420, 230, .09)
pop(19.12, 460, .4); en('clicr', 19.7, .9); golpe(19.7, .6); pop(19.78, 240, .5); pop(20.45, 560, .4); en('stamp', 20.78, .9); golpe(20.78, .6); campanita(20.82, .22)
# siete milésimas, un parpadeo
pop(21.7, 500, .5); tictac(21.8, 22.7, .2, .22); [(pop(22.86 + i * .12, 420 + 60 * i, .4, -.5 + .2 * i), en('carta', 22.87 + i * .12, .25, -.5 + .2 * i, 1.2, .2)) for i in range(6)]; tics(24.0, 24.55, 12, .2); campanita(24.58, .24)
soplido(25.88, .25); en('gomab', 26.7, .3, 0, 1.3); pop(26.78, 260, .7); tic(26.32, .3, -.6, 3200); pop(27.45, 520, .45); campanita(28.05, .22); [pop(28.02 + k * .05, 600 + 70 * ((k * 5) % 9), .2, -.7 + .15 * k) for k in range(10)]
# el cuerpo no se enteró
zumbido(28.8, 32.9, .14); respira(29.0, 1., .45); respira(30.9, .9, .45, False); pop(30.45, 380, .5, .3); en('boing', 30.5, .22, .3); aire(.6, 400, 2200, .7, 32.35); tramo('heart', 33.0, 35.4, .5, 0, 0.); pop(33.03, 420, .5, -.4); pop(33.55, 520, .5, .4); en('sigh', 34.1, .35, -.3, .85); en('sigh', 34.75, .28, .4, 1.1); tono(34.2, .8, 330, 180, .06)
# un año aquí, un mes allá
pop(35.98, 420, .45, -.4); [en('cruje', 36.5 + k * .45, .22, -.4, 1.6 + .1 * k, .35, .3 * k) for k in range(4)]; [en('piedra', t, .16, -.4 + .2 * rng.random(), 2.2, .1) for t in np.arange(36.5, 38.3, .11)]; en('carta', 37.4, .4, -.4); pop(38.05, 360, .5, -.4); pop(38.92, 480, .5, .4); [en('piedra', t, .24, .4, 2.4, .1) for t in np.arange(39.0, 40.0, .06)]; en('cruje', 39.5, .35, .4, 1.9, .5); pop(39.8, 520, .55, .4); en('stamp', 40.28, .6); campanita(40.3, .18)
# los gemelos
en('tela', 41.0, .3); [pop(41.1 + k * .15, 480 + 100 * k, .35, -.3 + .6 * k) for k in range(2)]; soplido(43.5, .3, -.3); pop(43.92, 300, .5, -.4); pop(42.4, 560, .5); campanita(42.45, .18); en('trueno', 44.0, .7, -.3); aire(1.2, 250, 1900, 1.0, 43.88, -.4, 0); golpe(44.0, .7, -.3); cam(44.0, 44.9, .8, -.3, .2, 200, 1600); zumbido(44.9, 46.2, .14); pop(45.08, 500, .4); soplido(46.2, .34); en('tela', 46.7, .35, .1); [en('cruje', t, .14, -.2, 2.2, .15, .2) for t in (47.05, 47.4, 47.75)]; pop(47.52, 560, .4)
# defensas, peso y ADN
zumbido(48.2, 55.8, .11); pop(49.74, 460, .5, -.4); en('botella', 49.98, .5, -.4, .8); en('hielo', 50.0, .4, -.4, 1.1, .4); pop(50.7, 420, .5, .4); en('clicr', 50.86, .7, .4); tono(50.86, .4, 500, 260, .10, .4); soplido(51.35, .4, .3); [tic(51.9 + k * .09, .12, -.5 + .1 * k, 2200 + 130 * k) for k in range(9)]; en('goma', 52.05, .45, 0, 1.1, .6, 9.); tono(51.95, .6, 420, 900, .09); campanita(52.72, .24); tono(54.5, .55, 800, 420, .08); [pop(54.22 + .07 * k, 420 + 60 * k, .3, -.4 + .4 * k) for k in range(3)]; [campanita(a, .17, p) for a, p in ((54.8, -.4), (55.0, 0), (55.2, .4))]; tic(55.3, .2, .4)
# radar (cuando el marciano sale de verdad, NO suena)
pop(56.05, 380, .5); [en('radiobip', a, .22, p, 1.) for a, p in ((56.9, -.3), (57.9, .3), (59.0, -.2), (60.1, .3))]; pop(57.55, 520, .4); pop(59.3, 480, .45); tictac(59.4, 60.8, .25, .26)
# las dos cosas
zumbido(61, 66.8, .13); soplido(61.7, .4); respira(61.2, .9, .4); respira(63.2, .9, .4, False); campanita(62.72, .26); pop(62.78, 420, .5); pop(64.45, 600, .5, .4); tictac(64.55, 65.6, .25, .26, .4); pop(65.98, 300, .55, -.4); en('cruje', 66.05, .3, -.4, 1.6, .4)
# me voy, me quedo
pop(67.0, 460, .45); en('tela', 67.1, .3); pop(68.0, 560, .45); en('carta', 68.02, .3); tramo('viento', 67, 69.6, .10, -.5, 3.); pop(69.12, 520, .6, -.5); en('trueno', 69.2, .28, -.5, 1.3, 1.); pop(69.87, 380, .6, .5); en('tela', 69.95, .4, .5)
zumbido(70.7, 72.8, .14); cam(71.0, 72.6, .9, .3, -.3, 300, 1800); respira(70.8, .8, .4); campanita(71.45, .16)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', .8)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
