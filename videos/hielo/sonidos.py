"""Sonidos de «¿Por qué los icebergs esconden casi todo?»: los de siempre más los nuevos, sin música. Tiempos del audio original."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 68.75; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(68)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {5.35, 13.3, 36.8, 67.4}   # pocos golpes de cámara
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
# el mar polar y la bajada
tramo('viento', 0, 5.8, .26, 0, 1.); tramo('olas', 0, 5.8, .30, 0, .5); soplido(.05, .3); en('cruje', 1.3, .35, -.3, .7, .6); en('hielo', 3.0, .25, .3, .8, .5); cam(5.35, 6.0, .8, 0, 0, 300, 2000); chapuzon(5.85, 1.0); tramo('burbujas', 5.9, 9.8, .30, 0, .5); hondo(6, 13.2, .16); pop(6.98, 420, .45); ballena(7.4); en('cruje', 8.0, .25, 0, .55, .7); pop(8.28, 380, .5, -.4); pop(9.13, 560, .5, .4)
# diez bloques
[pop(10.12 + i * .075, 420 + 50 * i, .38, -.6 + .13 * i) for i in range(10)]; soplido(11.55, .4); [tic(11.75 + i * .05, .22, -.4 + .1 * i, 2200 + 140 * i) for i in range(9)]; campanita(12.0, .28); en('botella', 12.02, .3, 0, 1.4); cam(13.3, 14.3, .8, -.2, .2, 300, 1900); chapuzon(13.55, .35); pop(13.8, 520, .5); tramo('olas', 13.6, 15.5, .28, 0, 2.)
# pesa un poquito menos, flota
pop(15.68, 440, .5); en('creak', 16.7, .30, 0, 1.4); [tic(16.6 + .16 * k, .12, .3 - .1 * k, 1500) for k in range(5)]; pop(16.78, 600, .4); chapuzon(18.95, .7); pop(19.15, 700, .5); campanita(19.2, .2); tramo('burbujas', 19.1, 23.7, .28, 0, 1.); tono(20.4, .55, 300, 620, .09); pop(21.15, 520, .35); campanita(21.2, .12); en('burb', 22.7, .5, 0, 1.2, .5, 1.2); pop(22.72, 640, .5, .4); en('boing', 22.75, .18, .3)
# el cubito en el vaso
pop(24.15, 560, .4, .4); [en('botella', a, .22, .4, 1.7) for a in (24.82, 25.24)]; soplido(25.3, .25)
aire(.4, 1900, 600, .5, 25.7); en('botella', 26.12, .7, 0, 1.2); en('hielo', 26.13, .7, 0, 1.1); en('gota', 26.14, .5); [en('botella', 26.35 + .22 * k, .25 - .06 * k, .2 - .2 * k, 1.5) for k in range(3)]; tramo('burbujas', 26.3, 28.8, .18, 0, 2.); pop(27.9, 480, .5); tic(27.9, .3); campanita(28.45, .16); chapuzon(28.95, .8)
# el barco de noche y el edificio (cuando sale el pingüino NO suena nada)
tramo('olas', 29.3, 36.0, .28, 0, 3.); tramo('viento', 29.3, 36.0, .16, 0, 3.); en('bocina', 30.0, .30, -.4, .55, 1.3); aire(.36, 2200, 300, 1.0, 33.35, .3, .3); golpe(33.72, 1.0, .3); chapuzon(33.74, .5, .3); pop(34.06, 420, .5, .3); [pop(34.64 + .07 * i, 680 + 50 * i, .3, .3) for i in range(5)]; campanita(35.05, .2, .3); cam(36.8, 37.3, .8, 0, 0, 300, 1700); chapuzon(37.0, .7); hondo(37.0, 37.5, .2)
# se voltea
tramo('viento', 37.6, 41.0, .24, 0, 5.); tramo('olas', 37.6, 41, .24, 0, 1.); en('hielo', 39.72, .9, .3, .8, .8); golpe(39.72, .7, .3); en('botella', 39.76, .3, .3, 1.2); en('cruje', 41.1, .7, 0, .5, 1.0); golpe(41.26, .9); hondo(41.2, 46.8, .2); pop(41.28, 260, .6); tramo('burbujas', 42.6, 44.3, .5, 0, 1.); [en('gota', 42.9 + .2 * k, .25, -.5 + .16 * k, 1. + .08 * k) for k in range(7)]; en('cruje', 44.5, .7, -.2, .55, 1.1); pop(44.9, 720, .5); en('boing', 44.95, .2)
en('cruje', 45.75, .9, 0, .4, 1.4); en('trueno', 46.1, .7, 0, .8, 1.6); aire(1.3, 200, 2400, 1.0, 45.8, -.5, .5); chapuzon(46.3, .9); golpe(46.85, 1.0); aire(.7, 400, 5200, 1.1, 47.08, 0, 0); chapuzon(47.62, 1.0)
# la energía
tramo('olas', 47.7, 53.6, .42, 0, 2.); tics(49.2, 51.0, 30, .15); tono(49.2, 1.7, 180, 820, .10, 0, .2); pop(48.95, 420, .4); golpe(51.1, 1.0); en('trueno', 51.12, .5, 0, .9, 1.2); campanita(51.1, .18); pop(52.0, 520, .5); tictac(52.1, 53.6, .16, .24)
# prismáticos
en('clicr', 53.85, .7); soplido(53.9, .25); [pop(a, f, .4, p) for a, f, p in ((55.0, 520, -.5), (55.55, 620, .5), (56.15, 460, -.4), (57.05, 580, .4))]; tramo('viento', 53.8, 58.8, .16, 0, 2.); pop(57.55, 480, .45); tictac(57.6, 58.5, .2, .26); soplido(58.5, .35)
# la tabla
tramo('olas', 59, 65.1, .28, 0, 4.); en('stamp', 60.02, .9); golpe(60.02, .8); en('campana', 60.0, .45); [en('creak', a, .3, 0, 1.2) for a in (60.2, 60.6)]; [tic(61.5 + .07 * k, .16, 0, 1700) for k in range(10)]; en('creak', 62.6, .5, .2, .8); en('gota', 62.7, .4, .3); pop(62.68, 520, .6, -.4); campanita(62.72, .14, -.4); chapuzon(64.52, .8, .3); pop(64.48, 320, .65, .4); en('gomab', 64.5, .3, .4, .8)
# el que llora
en('sollozo', 65.7, .35, 0, 1., 1.3); [en('gota', 65.7 + .17 * k, .3, .4 * (-1) ** k, 1.2 + .06 * k) for k in range(8)]; tramo('burbujas', 66.6, 67.4, .5, 0, 1.); chapuzon(67.45, .7); cam(67.4, 68.6, .7, .2, -.2, 300, 1700); tramo('viento', 67.5, 68.7, .24, 0, 6.); tramo('olas', 67.5, 68.7, .26, 0, 6.)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', .8)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
