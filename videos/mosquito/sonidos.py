"""Sonidos de «¿Por qué te pican a ti y a él no?»: cada movimiento con el suyo, sin música. Escrito en el tiempo del audio original; aquí se pasa al rápido (÷1.08)."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 55.95; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(55)]
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
CAM = {.4, 12.7, 30.1, 54.5}   # la persona: «hay mucho sonido cuando mueves la cámara». Solo suena en estos pocos momentos grandes
def cam(a, b, v=.9, p0=-.5, p1=.5, g=300, h=2200):
    if a in CAM: aire((b - a) / VEL, g, h, v * .75, a, p0, p1)
def golpe(t, v=.8, p=0.): en('golpeg', t, .7 * v, p, .85); grave(t, .8 * v); en('cae', t, .35 * v, p, 1.1, .8)
def patitas(t0, t1, v=.3, p=0., paso=.075): [en('piedra', t, v * (.7 + .3 * rng.random()), p + .2 * (k % 2), 1.6 + .5 * rng.random(), .1) for k, t in enumerate(np.arange(t0, t1, paso))]
def gotas(t, v=.5, r=1.): en('burb', t, v, 0, 1.5 * r, .3, 1.2); blip(t, 1500 * r, .12, .14)
def servo(t0, t1, f0, f1, v=.1, p=0.): tono(t0, (t1 - t0) / VEL, f0, f1, v, p, .35); tramo('motorc', t0, t1, v * 2.2, p, .4)

def zum(t0, t1, v, p0=0., p1=0., r0=1., r1=1., forma='pasa', i0=0., n='zumb'):   # zumbido que cruza de un oído al otro y cambia de tono al pasar
    k = int((t1 - t0) / VEL * SR); u = np.linspace(0, 1, k); r = r0 + (r1 - r0) * u + .015 * np.sin(TAU * 5 * u * (t1 - t0)); q = np.cumsum(r) + i0 * SR; x = C_[n]; y = np.interp(q % (len(x) - 1), np.arange(len(x)), x); y = y / (np.abs(y).max() + 1e-9); g = np.sin(np.pi * u) ** 1.5 if forma == 'pasa' else np.minimum(1, u * 10) * np.minimum(1, (1 - u) * 8) if forma == 'fijo' else u ** 2 * np.minimum(1, (1 - u) * 14) if forma == 'llega' else (1 - u) ** 2 * np.minimum(1, u * 14)
    y *= g; p = p0 + (p1 - p0) * u; pon(X, t0, np.stack([y * np.cos((p + 1) * np.pi / 4), y * np.sin((p + 1) * np.pi / 4)], 1) * 1.2, v)
def enjambre(t0, t1, v, forma='fijo'): [zum(t0 + .05 * k, t1, v * .55, -.8 + .4 * k, .8 - .4 * k, .85 + .09 * k, .9 + .07 * k, forma, k * 1.7) for k in range(5)]
def galleta(t, p, v=.9): en('galleta', t, v, p, .95); en('galleta2', t + .01, v * .6, p, 1.); grave(t, .35); aire(.16, 900, 3000, .7, t - .15, p, p)
tramo('grillos', 0, 17.2, .10); tramo('grillos', 37.5, 51.2, .07); tramo('grillos', 53.9, 55.9, .10); tramo('lamp', 20.1, 30.7, .05); tramo('lamp', 33.5, 37.4, .05)
# galería
zum(-.05, .75, 1.0, 0, 0, 1.0, 1.05, 'fijo'); zum(.7, 1.9, .55, 0, -.8, 1.0, .85, 'sale'); cam(.4, 1.55, 1.4, 0, 0, 200, 2400); grave(.45, .6); zum(1.8, 2.6, .8, -.9, .1, 1.1, .95); cam(1.8, 2.5, .8, -.6, .2); zum(2.5, 3.6, .6, -.2, .7, .95, 1.12, 'llega'); cam(2.6, 3.5, .8, -.5, .5)
galleta(1.45, .1, .5); galleta(2.0, .3, .4); galleta(3.66, -.3); en('ay', 3.80, .45); galleta(3.95, .4, .6); enjambre(2.9, 4.4, .40); [blip(3.3 + k * .09, 900 + 40 * k, .09, .05, .4) for k in range(11)]
cam(4.3, 5.1, 1.1, .7, -.5); en('burb', 5.1, .35, -.3, 1.3, .7, 1.4); en('hielo', 4.95, .3, -.3, 1.3, .6); en('notif', 5.3, .45, -.2); zum(4.8, 5.9, .45, .6, -.1, 1.0, 1.1); zum(5.6, 6.4, .5, -.1, .9, 1.15, .9, 'sale')
cam(5.9, 6.7, .9, -.5, .5); galleta(6.55, .4, .5); galleta(7.0, -.3, .45); enjambre(6.2, 10.4, .24); aire(.4, 1800, 400, 1.0, 7.1); golpe(7.5, 1.0, -.2); en('tela', 7.52, .5, -.2, .8, .5, 1.6); en('stamp', 7.95, .8, -.2); aire(.5, 500, 2600, 1.0, 8.5, -.2, -.9); galleta(8.2, .4, .4); galleta(8.6, -.3, .45); galleta(9.2, .4, .35); cam(8.0, 9.0, .8, -.4, .6)
zum(9.1, 9.9, .55, -.9, .9, 1.1, .9); enjambre(10.25, 11.1, .45, 'sale'); cam(10.6, 11.6, 1.0, .3, 0)
# aliento y rastro
respira(11.35, .75, .8); respira(12.35, .45, .5, True); respira(12.85, .9, 1.1, False); cam(12.7, 14.4, 1.3, 0, -.4, 180, 1700); [blip(13.0 + k * .11, 1500 + 90 * ((k * 5) % 7), .06, .22, .5 - .1 * k) for k in range(13)]; tono(13.1, 1.2, 300, 620, .07)
zum(14.6, 15.4, .8, -.9, -.3, .9, 1.0); zum(15.3, 16.9, .60, -.4, .5, 1.0, 1.12, 'fijo'); enjambre(15.0, 16.5, .30); cam(15.1, 16.4, 1.0, -.7, .4); cam(16.5, 17.2, 1.5, .2, 0, 300, 3000)
# piel
zum(17.25, 18.0, .85, .5, 0, 1.0, .75, 'fijo'); en('golpeg', 17.98, .35, 0, 1.6); [en('piedra', 17.98 + k * .05, .3, -.3 + .1 * k, 1.8, .1) for k in range(6)]; [en('piedra', 18.2 + k * .09, .28, -.2 + .1 * (k % 3), 1.7, .1) for k in range(5)]; cam(18.1, 18.9, .7); en('boing', 18.85, .3, 0, 1.3); en('gomab' if 'gomab' in C_ else 'pop', 19.05, .4, 0, .7); [en('burb', 18.9 + k * .16, .22, -.4 + .2 * k, 1.5, .2, 1.2 + k) for k in range(4)]; cam(19.2, 19.95, .9, 0, 0, 300, 2600)
en('tela', 19.8, .9, 0, .9, .7, 1.6); aire(.5, 500, 2400, 1.0, 19.6); en('tela', 20.3, .6, 0, 1.2, .6, 4.)
# laboratorio
cam(20.1, 21.0, .9); [en('tela', 21.2 + k * .22, .65, -.7 + .35 * k, 1.1 + .1 * k, .4, 1.6 + k * .5) for k in range(5)]; [en('pop', 21.42 + k * .22, .4, -.7 + .35 * k, 1 + .08 * k) for k in range(5)]; cam(21.9, 22.9, .8, .5, -.5)
aire(.35, 1700, 400, .9, 22.98); golpe(23.3, .5); en('hielo', 23.3, .4, 0, .9, .6); zum(23.0, 23.6, .35, 0, 0, 1.2, 1.2, 'fijo'); en('clicr', 23.42, .9); en('cruje', 23.55, .35, 0, 1.8, .4, 2.); enjambre(23.6, 24.9, .75); cam(23.7, 24.6, .8, -.4, .5); [en('piedra', 24.5 + k * .04, .3, .2 + .05 * k, 1.8, .1) for k in range(10)]; en('luz', 24.75, .4, .3)
enjambre(24.8, 26.6, .26); cam(24.9, 25.9, .8, 0, .5); [blip(26.72 + k * .03, 600 + 45 * k, .10, .05, .2) for k in range(20)]; sube(26.6, 27.3, .3); en('stamp', 27.32, .8); grave(27.32, .9); en('notif', 27.36, .35); enjambre(26.7, 28.0, .55); cam(26.6, 27.6, 1.1); cam(27.7, 28.5, 1.2, .5, -.8); zum(28.3, 29.0, .4, -.5, -.4, 1.2, 1.1, 'fijo'); en('boing', 28.62, .3, -.4, .8)
cam(28.95, 29.9, 1.2, -.7, .4); aire(.6, 500, 1800, .7, 29.1, .9, .1); en('hielo', 29.8, .4, 0, 1.1, .7); cam(30.1, 30.75, 1.3, 0, 0, 300, 3200); en('pop2', 30.72, .6, 0, .7)
# ácidos
[(en('burb', 30.9 + k * .19, .42, -.7 + .12 * k, 1.1 + .08 * (k % 4), .3, 1.0 + (k * .7) % 6), blip(30.95 + k * .19, 700 + 80 * ((k * 3) % 5), .07, .16, .7 - .12 * k)) for k in range(13)]; tono(31.5, .5, 420, 840, .08); cam(30.8, 31.7, 1.0); [zum(31.0 + k * .24, 31.9 + k * .24, .35, (-1) ** k * .9, (-1) ** k * .2, 1.1, .8, 'llega', k) for k in range(6)]; [en('piedra', 31.75 + k * .12, .3, -.5 + .12 * k, 1.7, .1) for k in range(9)]; cam(32.0, 33.4, .8, -.5, .5)
# meses
[(en('hojas', 34.02 + k * .42, .75, -.2 - .1 * k, 1.35), aire(.3, 700, 2600, .7, 33.92 + k * .42, 0, -.9), en('clicr', 34.05 + k * .42, .3, 0, 1.2)) for k in range(5)]; [enjambre(33.4 + k * 1.05, 34.2 + k * 1.05, .5, 'llega') for k in range(3)]; [enjambre(34.35 + k * 1.05, 34.9 + k * 1.05, .35, 'sale') for k in range(2)]; cam(35.8, 37.0, 1.0, -.4, .3); en('stamp', 37.0, .45); enjambre(36.3, 37.45, .35)
# mala suerte, tú, truco
cam(37.5, 38.6, .9, -.4, .3); enjambre(37.6, 40.4, .22); aire(.4, 1700, 350, 1.0, 38.2); golpe(38.62, .7, -.1); en('choque', 38.62, .55, -.1, 1.6); en('hielo', 38.64, .4, -.1, .6, .8); aire(.5, 600, 2800, 1.1, 39.45, -.1, -.9); en('choque', 39.5, .3, -.5, 2.0); cam(39.3, 39.95, 1.3, 0, 0, 300, 2800); en('stamp', 39.88, .5); grave(39.88, .8); enjambre(40.4, 40.95, .4, 'sale'); en('luz', 40.95, .5); tono(40.7, .4, 500, 1000, .09); en('notif', 41.12, .3)
# abanico
aire(.4, 1700, 300, 1.1, 41.95, .5, .5); golpe(42.28, .55, .5); en('caja_cae', 42.29, .35, .5, 1.2, .8); en('bigswitch', 42.6, .9, .5); tramo('ventila', 42.6, 48.7, .55, .4, 2.0, lambda u: np.minimum(1, u * 6) * (1 - .55 * np.minimum(1, u * 2.2))); tono(42.6, .8, 90, 190, .14, .4); cam(42.3, 43.3, .9, 0, .5); enjambre(42.0, 43.6, .28)
aire(1.3, 300, 2600, 2.0, 43.4, .8, -.9, .9); aire(1.0, 300, 2400, 1.8, 44.0, .7, -.8, .9); enjambre(43.5, 44.5, .7, 'sale'); [zum(43.6 + k * .12, 44.3 + k * .12, .35, .3, -1, 1.2, .6, 'sale', k) for k in range(4)]; cam(43.4, 44.5, 1.0, .4, -.4)
enjambre(45.4, 46.3, .5, 'llega'); [en('piedra', 46.1 + k * .06, .4, -.3 + .06 * k, 1.7, .1) for k in range(10)]; aire(1.0, 300, 2600, 1.5, 46.9, .8, -.9, .9); [zum(46.95 + k * .07, 47.7 + k * .07, .4, .1, -1, 1.2, .6, 'sale', k) for k in range(5)]; en('notif', 47.1, .4); en('sigh', 47.75, .3, .2)
cam(48.4, 49.3, .9, .3, -.3); aire(.4, 1700, 500, .8, 49.6); en('stamp', 50.0, .8, .1); en('tela', 50.02, .4, .1, 1.1, .4, 1.6); en('boing', 50.2, .3, .1); tramo('ventila', 48.7, 51.0, .20, .4, 6.0)
# tu casa y bucle
zum(50.85, 51.7, 1.1, 1, -1, 1.15, .8); cam(51.0, 51.3, 1.0); zum(51.5, 52.0, .5, -.9, -.2, 1.0, 1.1, 'fijo'); zum(51.95, 52.6, .5, -.2, .4, 1.1, .95, 'fijo'); zum(52.55, 53.5, .55, .4, .9, 1.0, 1.1, 'fijo'); galleta(51.5, -.6, .45); galleta(51.95, -.2, .4); galleta(52.5, .6, .45); galleta(53.1, .2, .5); cam(52.3, 53.0, .9); [en('pop', t, .35, p, 1.) for t, p in ((51.6, -.6), (52.3, 0), (53.05, .6))]
zum(53.5, 54.3, 1.1, 1, -1, 1.15, .8); enjambre(54.0, 55.0, .28); galleta(54.55, .4, .35); cam(54.5, 55.7, 1.5, 0, 0, 250, 2600); zum(54.5, 55.97, .95, -.2, 0, .85, 1.0, 'llega'); sube(55.0, 55.75, .16)
# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', .72)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
