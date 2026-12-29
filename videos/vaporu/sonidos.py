"""Sonidos de «¿Por qué el Vivaporú se siente frío?»: cada movimiento con el suyo, sin música. Escrito en el tiempo del audio original; aquí se pasa al rápido (÷1.08)."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 73.15; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(73)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {1.72, 24.45, 41.0, 71.5}   # la persona: «hay mucho sonido cuando mueves la cámara». Solo suena en estos pocos momentos grandes
def cam(a, b, v=.9, p0=-.5, p1=.5, g=300, h=2200):
    if a in CAM: aire((b - a) / VEL, g, h, v * .75, a, p0, p1)
def golpe(t, v=.8, p=0.): en('golpeg', t, .7 * v, p, .85); grave(t, .8 * v); en('cae', t, .35 * v, p, 1.1, .8)
def patitas(t0, t1, v=.3, p=0., paso=.075): [en('piedra', t, v * (.7 + .3 * rng.random()), p + .2 * (k % 2), 1.6 + .5 * rng.random(), .1) for k, t in enumerate(np.arange(t0, t1, paso))]
def gotas(t, v=.5, r=1.): en('burb', t, v, 0, 1.5 * r, .3, 1.2); blip(t, 1500 * r, .12, .14)
def servo(t0, t1, f0, f1, v=.1, p=0.): tono(t0, (t1 - t0) / VEL, f0, f1, v, p, .35); tramo('motorc', t0, t1, v * 2.2, p, .4)


# sonidos del reel de referencia (29-12-2026), hechos por síntesis: se AÑADEN a los de siempre
def campanita(t, v=.16, p=0.): u = tt(.5); pon(X, t, np.minimum(1, u * 2000) * (np.sin(TAU * 2420 * u) * np.exp(-9 * u) + .32 * np.sin(TAU * 2420 * 2.76 * u) * np.exp(-16 * u) + .12 * np.sin(TAU * 2420 * 5.4 * u) * np.exp(-30 * u)), v, p)   # algo brilla o palabra clave
def soplido(t, v=.35, p=0.): u = tt(.28); x = rng.normal(0, 1, len(u)); x = filt(filt(x, 2200, 'high'), 16000); x /= np.abs(x).max(); pon(X, t, x * np.minimum(1, u / .012) * np.where(u < .1, 1, np.exp(-26 * (u - .1))), v, p)   # llega o aterriza el protagonista

def crema(t, v=.6, p=0., r=.8): en('gomab', t, v * .7, p, r); en('burb', t + .03, v, p, .8 * r, .4, 1.2)
def hiela(t0, t1, v=.5): [en('hielo', t, v * (.5 + .5 * rng.random()), .8 - 1.6 * rng.random(), 1. + .8 * rng.random(), .4) for t in np.arange(t0, t1, .13)]; tramo('cruje', t0, t1, v * .8, 0, 5., lambda u: .3 + .7 * u); tono(t0, (t1 - t0) / VEL, 900, 2400, .05)
def brisa(t0, t1, v=.5): aire((t1 - t0) / VEL, 700, 2300, v, t0, -.5, .5, 1.)
# el dedo se congela
tramo('lamp', 0, 3.8, .04); crema(.18, .9, .1); soplido(.72, .4); hiela(.75, 1.75, .75); brisa(1.0, 2.4, .7); cam(1.72, 2.3, 1.0, 0, -.3, 200, 2200); soplido(2.0, .30, -.2); campanita(1.5, .16)
blip(2.47, 1100, .12, .14, .4); campanita(2.5, .15, .4); en('pop', 2.5, .4, .4); en('hielo', 3.16, 1.0, 0, .75, 1.2); en('hielo', 3.2, .7, -.4, 1.1, .9); en('hielo', 3.24, .6, .4, .9, .9); [en('botella', 3.17 + k * .05, .45 - .06 * k, -.5 + .25 * k, 1.1 + .25 * ((k * 3) % 4)) for k in range(5)]; en('botella', 3.18, .5, .3, 1.2); [blip(3.3 + k * .07, 2600 + 300 * ((k * 3) % 4), .05, .2, -.6 + .2 * k) for k in range(6)]
# la cama
tramo('grillos', 4.0, 10.3, .08); [(en('tela', 4.2 + k * .35, .35, .1, 1.3, .3, 1.6 + k), en('gomab', 4.25 + k * .35, .25, .1, .9)) for k in range(4)]; crema(4.4, .4); hiela(5.5, 6.1, .7); soplido(5.55, .35); temblor(5.9, 6.75, .25); en('sigh', 5.95, .22); [en('hielo', 6.8 + k * .07, .3, .5 - .2 * k, 1.4, .3) for k in range(5)]
aire(.3, 1800, 500, .7, 7.38); en('pop2', 7.68, .7, .2); [blip(7.75 + k * .06, 700 + 60 * k, .07, .05, .2) for k in range(7)]; en('tela', 8.35, .5, -.6, .9, .5, 1.6); tono(8.35, .6, 240, 520, .10, .4); en('clicr', 8.95, .6); tramo('lamp', 8.9, 10.3, .10); en('notif', 9.15, .4); campanita(9.42, .15)
# los sospechosos
[(en('bigswitch', 10.75 + k * .22, .6, -.6 + .6 * k, .9), en('luz', 10.77 + k * .22, .35, -.6 + .6 * k)) for k in range(3)]; [en('pop', 11.72 + k * .12, .5, -.6 + .6 * k, .9 + .1 * k) for k in range(3)]; temblor(12.1, 13.0, .2); aire(.35, 1700, 300, 1.1, 13.0); golpe(13.34, 1.0); en('botella', 13.36, .5, 0, .7); soplido(13.36, .4); en('boing', 13.55, .3)
# sensores: botones
aire(1.1, 250, 900, .7, 14.55, -.4, .4); [en('pop', 15.95 + k * .05, .32, -.8 + .11 * k, .8 + .05 * k) for k in range(15)]; soplido(16.0, .3); brisa(17.4, 18.9, .8); [campanita(17.6 + k * .27, .10, (-1) ** k * .6) for k in range(4)]; [en('clicr', 17.6 + k * .26, .4, (-1) ** k * .5, .9) for k in range(5)]
en('bigswitch', 20.08, .9, 0, .8); campanita(20.12, .16); en('boing', 20.4, .2, 0, 1.4); aire(.6, 500, 2200, .9, 21.0, -.9, 0); soplido(21.55, .4); [en('burb', 21.2 + k * .2, .3, -.4 + .2 * k, 1.3, .3, 1. + k) for k in range(6)]; en('gomab', 22.42, .5, 0, .7); tramo('goma', 22.5, 23.4, .35, 0, 4.2); en('bigswitch', 23.56, 1.1, 0, .7); en('clicr', 23.56, .9, 0, .7); campanita(23.58, .22); grave(23.56, .8); [pon(X, 23.62 + k * .05, filt(rng.normal(0, 1, 1500), 3000, 'high') * np.exp(-np.arange(1500) / 260), .35, rng.random() - .5) for k in range(12)]
# el aviso y el cerebro
cam(24.45, 25.6, 1.2, -.3, .3, 300, 2600); tono(24.5, 1.05, 400, 1500, .10, .5); [blip(24.6 + k * .12, 900 + 110 * k, .06, .07, .4 - .1 * k) for k in range(9)]; en('stamp', 25.72, .8); campanita(25.72, .2); en('gomab', 25.78, .4, 0, .6); en('tela', 26.35, .7, 0, .8, .6, 1.6); soplido(26.6, .4); en('pop2', 26.62, .5); [en('teclab', 26.75 + k * .075, .35, (-1) ** k * .3, 1.5) for k in range(10)]; brisa(26.6, 27.5, .5)
# la abuela
tramo('clock', 27.7, 30.2, .25, .5, .1); en('cruje', 27.9, .3, -.3, 1.2, .8, 2.); en('cruje', 28.9, .3, .3, 1.1, .8, 7.); en('stamp', 30.62, .7); grave(30.62, .7); aire(.3, 900, 3200, .9, 30.7, -.5, -.8); aire(.3, 900, 3200, .9, 30.75, .5, .8); aire(.3, 700, 2400, .8, 31.12)
# la nariz
[en('tela', 31.7 + k * .12, .3, -.7 + .35 * k, 1.8, .25, 1.6 + k) for k in range(5)]; respira(32.0, .7, .9); en('goma', 32.45, .5, 0, .8, .5, 4.2); en('pop2', 32.88, .6, 0, .7); aire(.35, 500, 1500, .7, 33.2)
# la prueba
tramo('murmur', 33.8, 36.4, .10); [(en('teclab', 34.2 + ((k * 7) % 18) * .036, .45, -.7 + .08 * k, 1. + .03 * k), en('pop', 34.2 + ((k * 7) % 18) * .036, .2, -.7 + .08 * k, 1.2)) for k in range(18)]; campanita(34.86, .18); en('notif', 34.86, .35); respira(37.95, .6, .6)
aire(.35, 1700, 400, .9, 38.6, -.4, -.4); golpe(38.95, .7, -.4); golpe(39.08, .7, .4); en('botella', 38.97, .35, -.4); en('botella', 39.1, .35, .4, 1.1); [(en('burb', 39.35 + k * .13, .4, -.4, 1. + .05 * k, .25, 1.2 + k * .5), en('burb', 39.4 + k * .13, .4, .4, 1. + .05 * k, .25, 4.2 + k * .3)) for k in range(7)]; tono(39.3, .95, 260, 560, .09); en('stamp', 41.0, .7); campanita(41.02, .2)
# no la destapa
respira(42.1, .6, .8); [(en('goma', a, .4, 0, .8 + .1 * j, .3, 9.), en('pop2', a + .3, .4, 0, .8)) for j, a in enumerate((42.75, 43.12, 43.5))]; [en('pop', 44.05 + k * .09, .45, .1 + .2 * k, .9 + .15 * k) for k in range(4)]; soplido(44.4, .35, .4); brisa(44.5, 45.8, 1.0); campanita(45.2, .16, .4)
# alivio de noche
tramo('grillos', 46.3, 49.8, .14); respira(46.7, 1.1, .7); respira(47.9, 1.1, .6, False); respira(49.0, .7, .5)
# tres avisos
aire(.35, 1700, 300, 1.0, 50.45); golpe(50.78, 1.0); en('campana' if 'campana' in C_ else 'notif', 50.8, .3); aire(.4, 600, 2400, .7, 51.2)
for a, b, p in ((51.86, 52.0, -.5), (53.34, 53.5, 0), (55.16, 55.45, .5)): aire(.3, 1800, 400, .9, a - .3, p, p); golpe(a, .9, p); en('pop', a + .03, .5, p, .8); en('stamp', b + .05, .55, p)
en('botella', 51.95, .3, -.3, 1.4); respira(53.55, .3, .8)
# la farmacia
en('campana' if 'campana' in C_ else 'notif', 56.9, .3); tramo('clock', 57.0, 64.4, .28, -.6, .1); [en('botella', t, .2, p, 1.3) for t, p in ((57.6, .5), (58.3, -.4), (59.0, .3))]; [(en('piedra', 58.75 + k * .285, .45, -.2, .8, .3), en('botella', 58.8 + k * .285, .16, -.2, .7)) for k in range(11)]; [en('tela', 61.6 + k * .3, .3, .2 * k, .9, .3, 1.6 + k) for k in range(3)]
[aire(.16, 600, 1500, .9, t, .3, .3) for t in (62.6, 62.85, 63.3, 63.55)]; [grave(t + .02, .15, 120) for t in (62.6, 62.85, 63.3, 63.55)]; crema(64.1, .45, .3); respira(64.3, .6, .9, True, .3); campanita(64.4, .2, .3); [blip(64.42 + k * .07, 1050 * 1.19 ** k, .08, .4, .1 * k) for k in range(5)]
# la receta para todo
[(crema(65.45 + k * .33, .6, -.6 + .4 * k, 1. + .06 * k), campanita(65.62 + k * .33, .13, -.6 + .4 * k)) for k in range(4)]; aire(.4, 500, 2400, .8, 67.05); [en('carta' if 'carta' in C_ else 'tela', 67.5 + k * .15, .5, -.4 + .8 * k) for k in range(2)]; [en('pop', 67.6 + k * .15, .5, -.4 + .8 * k) for k in range(2)]
en('stamp', 69.02, .7, -.4); campanita(69.04, .16, -.4); en('stamp', 69.84, .7, .4); campanita(69.86, .16, .4); aire(.35, 500, 2300, .7, 70.2); en('tela', 70.7, .4, 0, 1., .5, 1.6); en('bigswitch', 70.95, .5, 0, 1.2)
cam(71.5, 72.9, 1.1, 0, 0, 250, 2400); soplido(71.45, .3); [grave(71.7 + k * .5, .35, 44) for k in range(3)]; tono(71.9, 1.0, 400, 640, .07)
# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', 1.15)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
