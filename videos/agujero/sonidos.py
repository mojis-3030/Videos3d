"""Sonidos de «¿Qué pasaría si un agujero negro apareciera cerca?»: los de siempre más los nuevos (campanita, soplido, tics y pop), sin música. Tiempos del audio original."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 83.85; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(83)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {5.0, 20.0, 69.7, 65.3}   # pocos golpes de cámara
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
# el pueblo y el agujero
retumbo(0, 8.42, .30, .35, 1.); tramo('viento', 0, 8.3, .30, 0, 2., lambda u: .5 + .5 * u); [en('creak', t, .28, p, 1.1) for t, p in ((.6, -.5), (3.3, .5))]; campanita(1.5, .12)
[(en('choque', a, .22, p, 1.2, .5), golpe(a, .5, p), soplido(a + .08, .2, p)) for a, p in ((1.16, .3), (1.8, -.2), (2.44, .3), (3.08, -.3))]; tic(3.5, .2); tics(3.6, 4.05, 6, .14); cam(5.0, 6.3, 1.1, -.4, .4, 200, 1800); soplido(4.7, .4)
pop(4.97, 420, .5, -.3); pop(5.92, 640, .5, .4); aire(1.5, 300, 3200, .8, 6.9, -.3, .3)
# nada: silencio, ojos que miran
pop(8.78, 520, .35); [tic(t, .10, p, 2400) for t, p in ((9.15, .3), (9.5, -.3), (9.7, 0))]; pop(8.97, 300, .4); tics(10.05, 10.9, 12, .07); pop(10.78, 480, .4); pop(11.12, 700, .5); en('boing', 11.15, .15, 0, 1.4)
[campanita(12.75 + k * .16, .13 - .012 * k, -.6 + .2 * k) for k in range(6)]; retumbo(12.8, 17.8, .14, .5, 1.); en('goma', 14.75, .28, 0, .7, .9, 9.); pop(16.2, 380, .45, -.5); pop(16.24, 400, .45, .5); en('goma', 16.9, .5, 0, .8, .9, 9.); en('tela', 17.2, .35, 0, .9, .4, 1.6)
# más allá de Plutón
soplido(18.05, .35); retumbo(18.6, 23.4, .20, .2, 1.); cam(20.0, 20.8, .9, -.5, .3); pop(20.08, 560, .4); campanita(20.12, .16)
[(pop(a, 300 + 70 * i, .7, p), golpe(a, .55, p), aire(.6, 400, 1900, .5, a + .05, p, -p), en('boing', a + .06, .20, p, 1. + .1 * i)) for i, (a, p) in enumerate(((21.05, -.2), (21.5, .2), (21.95, -.4), (22.4, .4)))]
soplido(23.2, .26); pop(24.32, 520, .4); campanita(24.5, .14); tono(25.6, .5, 300, 190, .10); pop(25.64, 260, .55)
# se congela / hierve
retumbo(27.0, 29.4, .30, .2, 1.); en('goma', 28.3, .35, 0, .8, .5, 9.); golpe(28.64, 1.0); soplido(28.66, .5); aire(.8, 300, 2100, .8, 28.6, -.4, .6); brisa(29.6, 31.2, .7)
[en('hielo', t, .5 * (.5 + .5 * rng.random()), .6 - 1.2 * rng.random(), 1. + .8 * rng.random(), .4) for t in np.arange(31.2, 32.1, .12)]; campanita(31.98, .20); en('cruje', 31.9, .3, 0, 1.5); aire(.7, 400, 2300, .8, 32.5, .6, -.5); tramo('burbujas', 33.3, 34.8, .55, 0, .5); [en('burb', 33.45 + k * .17, .4, -.5 + .14 * k, 1.1 + .06 * k, .3, 1.2 + .5 * k) for k in range(8)]; aire(1.0, 2600, 5200, .35, 33.9)
# como una masa
retumbo(35.0, 42.0, .30, .3, 1.); soplido(35.9, .3); [en('goma', a, .5, p, r, .6, 9. + 2 * j) for j, (a, p, r) in enumerate(((36.96, -.2, .7), (37.5, 0, .8), (38.2, .2, .95)))]; pop(38.5, 330, .5); aire(1.3, 2200, 6000, .55, 39.4, -.3, .3); aire(.8, 2600, 5200, .4, 40.1); en('trueno', 41.0, .45); golpe(41.5, .9); tramo('burbujas', 40.9, 42.1, .5, 0, 2.)
# el espagueti
aire(1.0, 1900, 500, .8, 42.35, 0, 0); en('boing', 43.2, .4); en('goma', 43.95, .6, 0, .75, .5, 9.); en('goma', 44.6, .6, 0, 1., .5, 12.); tono(43.8, 1.2, 240, 900, .10); [soplido(45.25 + .16 * k, .24, -.4 + .4 * k) for k in range(3)]; en('botella', 45.35, .35, 0, 1.5); en('trago', 45.7, .25, 0, 1.2, .4); pop(45.4, 460, .6); en('stamp', 46.98, .7); campanita(47.0, .16); [tic(46.3 + k * .16, .10, 0, 2300) for k in range(6)]; pop(47.9, 640, .55); en('boing', 47.95, .3)
# astronauta escondido (cuando sale de verdad, NO suena)
soplido(49.0, .25); tramo('lamp', 49, 54, .05); [tic(t, .10, p, 2700) for t, p in ((49.6, -.4), (50.1, .3), (50.7, .5), (51.5, -.2))]; pop(50.24, 560, .45); pop(52.48, 520, .5); tics(52.6, 54.1, 8, .18)
# ¿nos traga? no
en('goma', 56.4, .35, -.2, .8, .9, 9.); retumbo(54.4, 57.5, .30, .4, 1.); en('gomab', 55.2, .25, -.4, 1.1); en('stamp', 57.58, 1.0); golpe(57.58, 1.0); campanita(57.62, .2); aire(.30, 1800, 300, .9, 58.02, .4, .4); golpe(58.32, .8, .4); tramo('ventila', 58.3, 59.3, .55, .3, 4.); en('pop2', 58.62, .6, .3); en('powerdown', 59.0, .3, .3, 1.2)
# el Sol cambiado
soplido(60.2, .25); tramo('lamp', 59.6, 60.9, .12); en('powerdown', 60.9, .5); pop(60.98, 200, .9); golpe(60.98, .9); campanita(61.1, .16); pop(61.6, 480, .5); [en('creak', 61.75 + .3 * k, .25 - .06 * k, .3 - .3 * k, 1.5) for k in range(3)]; en('botella', 62.2, .25, .3, 1.3); campanita(62.3, .15)
[aire(.5, 500, 1300, .4, a, -.6, .6) for a in (63.2, 64.4)]; pop(63.95, 560, .45); campanita(64.55, .16); cam(65.3, 66.0, .8, .4, -.2, 200, 1500); en('clicr', 66.15, .8); en('powerdown', 66.4, .35); [en('hielo', t, .45, .5 - rng.random(), 1.2 + .5 * rng.random(), .4) for t in np.arange(66.6, 67.2, .12)]; campanita(67.1, .2)
# 650 años luz
campanita(68.45, .16); respira(68.3, .9, .5, False); respira(69.0, .6, .4); pop(69.52, 620, .3); [tic(72.9 + k * .27, .07 + .01 * k, -.4 + .1 * k, 2600 + 120 * k) for k in range(8)]; cam(69.7, 72.6, 1.0, -.3, .3, 300, 2600); tics(71.2, 72.5, 30, .17); golpe(72.55, .5); campanita(72.6, .24); en('stamp', 74.34, .8); campanita(74.4, .18)
# el teléfono
soplido(75.75, .3); tramo('viento', 75.5, 83.8, .16, 0, 6.); retumbo(75.6, 83.8, .12, .6, 1.); en('vib', 76.1, .5); pop(76.05, 520, .45); en('notif', 77.3, .4); tramo('clock', 77.5, 82.5, .35, 0, .1); [en('vib', a, .45, 0) for a in (79.25, 79.75)]; pop(79.2, 460, .45)
pop(80.25, 620, .6, -.2); campanita(80.3, .16, -.2); en('clicr', 80.6, .7); pop(81.25, 300, .6, .2); en('gomab', 81.3, .3, .2, .8); en('clicr', 81.65, .7); aire(.5, 1500, 300, .7, 82.55)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', .8)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
