"""Sonidos de «¿Cómo afloja el WD-40 un tornillo oxidado?»: cada movimiento con el suyo, sin música. Escrito en el tiempo del audio original; aquí se pasa al rápido (÷1.08)."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 81.65; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(81)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {3.35, 19.2, 58.75, 80.0}   # la persona: «hay mucho sonido cuando mueves la cámara». Solo suena en estos pocos momentos grandes
def cam(a, b, v=.9, p0=-.5, p1=.5, g=300, h=2200):
    if a in CAM: aire((b - a) / VEL, g, h, v * .75, a, p0, p1)
def golpe(t, v=.8, p=0.): en('golpeg', t, .7 * v, p, .85); grave(t, .8 * v); en('cae', t, .35 * v, p, 1.1, .8)
def patitas(t0, t1, v=.3, p=0., paso=.075): [en('piedra', t, v * (.7 + .3 * rng.random()), p + .2 * (k % 2), 1.6 + .5 * rng.random(), .1) for k, t in enumerate(np.arange(t0, t1, paso))]
def gotas(t, v=.5, r=1.): en('burb', t, v, 0, 1.5 * r, .3, 1.2); blip(t, 1500 * r, .12, .14)
def servo(t0, t1, f0, f1, v=.1, p=0.): tono(t0, (t1 - t0) / VEL, f0, f1, v, p, .35); tramo('motorc', t0, t1, v * 2.2, p, .4)


# sonidos del reel de referencia (29-12-2026), hechos por síntesis: se AÑADEN a los de siempre
def campanita(t, v=.16, p=0.): u = tt(.5); pon(X, t, np.minimum(1, u * 2000) * (np.sin(TAU * 2420 * u) * np.exp(-9 * u) + .32 * np.sin(TAU * 2420 * 2.76 * u) * np.exp(-16 * u) + .12 * np.sin(TAU * 2420 * 5.4 * u) * np.exp(-30 * u)), v, p)   # algo brilla o palabra clave
def soplido(t, v=.35, p=0.): u = tt(.28); x = rng.normal(0, 1, len(u)); x = filt(filt(x, 2200, 'high'), 16000); x /= np.abs(x).max(); pon(X, t, x * np.minimum(1, u / .012) * np.where(u < .1, 1, np.exp(-26 * (u - .1))), v, p)   # llega o aterriza el protagonista
def metal(t, v=.8, p=0., r=1.): en('martillo', t, v, p, r); grave(t, v * .5)
def liquido(t0, t1, v=.35): [en('burb', t, v * (.7 + .3 * rng.random()), .5 - rng.random(), 1. + .7 * rng.random(), .3, 1. + 6 * rng.random()) for t in np.arange(t0, t1, .14)]
def cruj(t0, t1, v=.4, paso=.07): [en('piedra', t, v * (.5 + .5 * rng.random()), .6 - 1.2 * rng.random(), .8 + .8 * rng.random(), .12) for t in np.arange(t0, t1, paso)]
def aprieta(t0, t1, v=.3): tramo('cruje', t0, t1, v, 0, 3., lambda u: u ** 1.3); temblor(t0, t1, v * .8)
tramo('lamp', 0, 19.8, .04); tramo('lamp', 31.4, 46., .04)
# la gota entra
gota_ = lambda t, v=.8: (en('gota', t, v), blip(t, 1500, .10, .14))
tono(.02, .6, 700, 1050, .07); gota_(.6, 1.0); en('hielo', .62, .3, .2, 1.4, .5); en('burb', 1.52, .5, .3, .9, .4, 1.2); cruj(1.6, 3.5, .6, .06); liquido(1.7, 3.4, .28); [en('cruje', t, .35, .2, 1.6, .25, 2 + t) for t in (1.8, 2.4, 3.0)]; cam(3.35, 4.5, 1.2, .2, -.4, 200, 2200); en('stamp', 4.45, .6, .4); en('notif', 4.5, .3, .4)
aire(.5, 500, 1500, .4, 5.6)
# el óxido crece
cruj(7.4, 12.7, .42, .10); tramo('cruje', 7.5, 9.5, .30, 0, 1.); tramo('cruje', 10.2, 12.7, .42, 0, 6., lambda u: .4 + .6 * u); temblor(11.4, 12.7, .25); metal(12.72, .8, 0, .7); en('bigswitch', 12.74, .8, 0, .6)
# a la fuerza
aire(.45, 400, 2000, .9, 13.75, .9, .1); metal(14.4, .7, .1, 1.1); en('clicr', 14.42, .6); aprieta(14.9, 16.9, .55); tramo('chirri', 15.1, 16.9, .30, .1, .2); [en('cruje', t, .4, 0, 1.9, .2, 4 + t % 3) for t in (15.5, 15.95, 16.3, 16.6)]; metal(16.92, 1.1, 0, .8); en('choque', 16.92, 1.0, 0, 1.2); en('hielo', 16.95, .5, -.3, .8, .9); aire(.7, 2600, 500, 1.0, 16.95, 0, -.9); metal(17.75, .35, -.9, 1.4)
# huequitos, pelo y líquido
cam(19.2, 19.95, 1.3, 0, 0, 300, 2600); tramo('viento', 19.9, 22.0, .16, 0, 3.); en('pop2', 20.65, .6); aire(.8, 200, 900, .9, 20.9, -.6, .6); en('tela', 21.2, .3, 0, .7, .6, 2.)
liquido(21.95, 28.7, .42); aire(.8, 300, 1400, .9, 21.95); tono(22.1, .6, 300, 650, .08); aire(.9, 1600, 2600, .35, 23.6, -.5, .5); en('pop', 23.75, .3, .2, 1.4); [(en('gomab', 26.1 + k * .42, .3, (-1) ** k * .6, 1.1) if 'gomab' in C_ else en('pop', 26.1 + k * .42, .4, (-1) ** k * .6, .8), tono(26.1 + k * .42, .3, 320, 520, .05)) for k in range(6)]; en('burb', 28.7, .8, 0, .7, .8, 6.2)
# café
en('botella', 29.0, .4, -.2, .9); tramo('tela', 29.15, 30.6, .30, .1, 2.); tono(29.15, 1.4, 260, 620, .08); [en('burb', 29.2 + k * .2, .3, .2, 1.4, .2, 1. + k) for k in range(7)]
# no se lo come, lo moja
en('pop2', 31.62, .5); [en('teclab', t, .8, .2, .7) for t in (31.78, 32.12)]; [en('clicr', t, .6, .2, .6) for t in (31.78, 32.12)]; en('stamp', 32.44, .9); liquido(33.5, 34.4, .45); aire(1.0, 300, 1700, .9, 33.2); tono(33.2, .8, 700, 300, .08); liquido(34.4, 36.6, .22); en('espada', 35.75, .35, -.3, 1.2); en('espada', 36.35, .35, .3, 1.35)
# espera, échale, golpecitos
en('pop2', 37.3, .5); tramo('clock', 37.3, 38.6, .45, -.2, .1); en('spray', 38.95, 1.0, .3, 1.0, .75); en('clicr', 38.68, .7, .5); [(metal(t, .85, .1, 1.15), en('clicr', t, .4, .1, .8)) for t in (39.5, 39.86, 40.22)]; en('pop2', 40.55, .45); [en('teclab', 40.62 + k * .075, .35, -.2, 1.6) for k in range(16)]; [blip(40.62 + k * .15, 1600, .06, .04) for k in range(8)]
tramo('chirri', 42.0, 42.7, .35, .1, .4); [en('clicr', 42.1 + k * .13, .55, .1, .9 + .05 * k) for k in range(9)]; liquido(42.1, 43.2, .25); en('notif', 42.4, .4)
aire(.4, 500, 2600, .8, 44.6, 0, -.8); en('boing', 44.75, .3, 0, 1.3); metal(45.05, .4, -.7, 1.4); metal(45.4, .25, -.9, 1.6); en('stamp', 44.4, .4, .3)
# 1953
tramo('viento', 46.1, 55.1, .12); en('stamp', 46.6, .6); [en('botella', t, .3, p, 1.2) for t, p in ((48.4, -.3), (49.1, .1), (49.7, .4))]; liquido(48.4, 50., .12); cruj(51.6, 52.4, .5, .06); en('cruje', 51.9, .4, 0, 1.2, .6, 4.); tramo('rain', 51.8, 54.6, .30, 0, 2.); [en('gota', 52.45 + k * .13, .35, .6 - .2 * k % 1.2, 1.1 + .07 * k) for k in range(7)]; en('spray', 53.95, .6, -.3, .85, .9); aire(1.0, 400, 2600, 1.0, 53.65, -.8, .8); liquido(53.7, 54.6, .4); en('notif', 54.58, .35)
# los frascos
liquido(55.4, 56.8, .40); [en('botella', 55.5, .4)]; en('pop2', 56.8, .6, 0, .6); en('stamp', 56.88, .9); grave(56.9, .7); aire(.5, 400, 1400, .7, 56.9); liquido(57.6, 58.4, .45); en('botella', 57.5, .3); en('pop2', 58.38, .6, 0, .55); en('stamp', 58.46, .9); grave(58.48, .7)
cam(58.75, 59.4, .8); u_ = np.linspace(0, 1, 37); [(en('teclab', 59.35 + 1.95 * float(np.interp(n, [0, .1, .3, .5, .7, .9, 1], [0, .2, .36, .5, .64, .8, 1])), .55, -.6 + 1.2 * n, .8 + .5 * n), blip(59.35 + 1.95 * float(np.interp(n, [0, .1, .3, .5, .7, .9, 1], [0, .2, .36, .5, .64, .8, 1])), 420 + 500 * n, .05, .05)) for n in u_]; sube(60.6, 61.7, .25)
en('luz', 61.78, .8); en('botella', 61.78, .6, 0, 1.3); grave(61.78, .7); [blip(61.82 + k * .07, 1050 * 1.19 ** k, .11, .4, -.3 + .15 * k) for k in range(5)]
# letras, apunte, 39
aire(.35, 1700, 400, .9, 62.8); golpe(63.12, .9, -.3); golpe(63.42, .9, .3); [en('pop', t_, .45, p_) for t_, p_ in ((65.25, .3), (65.77, -.3))]; liquido(64.7, 65.1, .3); aire(.7, 400, 2600, 1.1, 65.1, -.3, .9); liquido(65.15, 65.8, .55); golpe(66.78, .8, .4); en('botella', 66.8, .6, .4); en('stamp', 67.55, .8, .4)
en('hojas', 68.75, .8); golpe(68.9, .4); [tramo('lapiz', a, b, .75, 0, i0) for a, b, i0 in ((68.95, 69.6, 1.), (69.65, 70.02, 2.6), (70.05, 70.4, 4.))]; aire(.45, 600, 2600, .7, 71.0); en('hojas', 71.1, .4)
en('bigswitch', 71.85, .7, 0, .7); en('stamp', 72.2, .5); en('pop2', 72.35, .4, .4, .7); tono(73.0, .75, 700, 160, .13, .4); [en('piedra', 73.0 + k * .05, .3, .4, 1.8, .1) for k in range(14)]; blip(73.8, 220, .16, .4)
# el amigo
en('spray', 74.75, 1.0, 0, 1.0, .5); [en('spray', 75.15 + k * .49, .75, [-.7, .7][k % 2], 1.05, .4) for k in range(4)]; tramo('chirri', 75.3, 76.0, .15, -.6, .2); [en('clicr', 75.1 + k * .49, .5, [-.7, .7][k % 2]) for k in range(4)]
[(golpe(77.0 + k * .26, .5, -.7 + .45 * k), en('pop', 77.4 + k * .26, .45, -.7 + .45 * k, 1. + .1 * k)) for k in range(4)]; en('boing', 77.27, .3, -.2, 1.2); en('teclab', 77.8, .5, .7); [en('spray', 77.2 + k * .5, .4, [-.6, .6][k % 2], 1.1, .3) for k in range(3)]; en('spray', 79.05, .9, 0, .95, .7)
cam(80.0, 81.3, 1.1, 0, 0, 250, 2400); [grave(80.2 + k * .5, .35, 44) for k in range(2)]; tono(80.4, 1.0, 420, 700, .08); en('burb', 81.0, .4, 0, 1.2, .4, 1.2)
# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', 1.15)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
