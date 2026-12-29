"""Sonidos de «Vas a bostezar»: cada movimiento con el suyo, sin música. Escrito en el tiempo del audio original; aquí se pasa al rápido (÷1.08)."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 78.95; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(float(a), float(b)) for a, b in re.findall(r'^    \[([\d.]+), ([\d.]+), \(c, t\)', open(D + '/visuals.ts').read(), re.M)]
def bostezo(n, t, v=.5, p=0., i0=0., d=3., r=1.): x = C_[n][int(i0 * SR):int((i0 + d * r) * SR)].copy(); x = np.interp(np.arange(0, len(x), r), np.arange(len(x)), x); x = x / (np.abs(x).max() + 1e-9); u = np.linspace(0, 1, len(x)); x *= np.minimum(1, u * 14) * np.minimum(1, (1 - u) * 6); pon(X, t, x, v, p)
def respira(t, d, v=.5, sube_=True, p=0.): aire(d, 500 if sube_ else 1500, 1900 if sube_ else 500, v, t, p, p, 1.0)
def temblor(t0, t1, v=.2): u = tt((t1 - t0) / VEL); y = np.sin(TAU * 52 * u) * (.6 + .4 * np.sin(TAU * 13 * u)); k = u / u[-1]; pon(X, t0, y * np.minimum(1, k * 6) * np.minimum(1, (1 - k) * 8), v)
def latido(t0, t1, v=.4, paso=.5):
    t = t0
    while t < t1 - .2: grave(t, v, 50); grave(t + .16, v * .6, 44); t += paso
# cortes: un aire distinto en cada uno
for i, (a, b) in enumerate(SH[1:], 1):
    n, r = [('pasa2', 1.15), ('pasa', 1.35), ('carta', .8), ('pasa2', .95), ('espada', 1.5), ('pasa', 1.7)][i % 6]; en(n, a, .40 if n != 'espada' else .24, -.5 if i % 2 else .5, r)
# gancho
bostezo('boste1', 0.0, .75, 0, .55, 2.6, 1.0); aire(.75, 200, 2400, 1.4, .05); en('pasa', .70, 1.0, 0, .8); grave(.74, .9); aire(1.7, 250, 1000, 1.0, .74, -.6, .6); en('gomab', 1.45, .30, 0, .9); en('burb', 1.25, .25, .3, 1, .5, 3.2)
[tono(2.5 + i * .28, .24, 520 - i * 60, 380 - i * 50, .10, .3) for i in range(3)]; en('sigh', 2.75, .25); en('espada', 3.74, .55, .2, 1.6); en('espada', 3.88, .5, .4, 1.8); grave(3.9, .6); en('pop2', 3.92, .4)
en('tela', 4.7, .5, .2, 1.2, .4, 1.6); en('gomab', 4.62, .35); tramo('goma', 4.8, 5.4, .5, 0, .6); [blip(4.7 + i * .16, 500 + i * 60, .10, .1, .4) for i in range(5)]
temblor(5.5, 7.1, .30); sube(5.55 / 1, 6.3, .25); [blip(5.6 + i * .11, 700 + i * 55, .10, .09, .4) for i in range(8)]; tramo('goma', 5.8, 7.0, .55, 0, 4.2); en('golpeg', 6.08, .45); aire(.5, 1800, 4200, .8, 6.1, -.7, -.7); aire(.5, 1800, 4200, .8, 6.5, .7, .7)
# mira esta boca
grave(7.2, .4); respira(8.35, 1.35, .35); bostezo('boste5', 8.7, .13, 0, .8, 2.4); en('gomab', 8.45, .18, 0, .7); aire(.9, 700, 300, .5, 10.2); bostezo('boste5', 11.3, .22, 0, 1.0, 4.0); [aire(.8, 250, 2200, .45, 11.55 + i * .45, [-.9, .9][i % 2], 0) for i in range(3)]
aire(1.0, 200, 3000, .7, 12.85); en('gomab', 13.1, .25); tramo('goma', 13.85, 14.6, .45, 0, 9.0); aire(.8, 300, 1200, .5, 13.85); en('pop', 14.8, .6); en('boing', 14.8, .35, 0, 1.2)
[en('clock', 15.5 + i * .22, .35, .4, 1, .12) for i in range(4)]; en('tela', 15.6, .3, 0, 1.4, .3, 1.6)
tono(16.95, .5, 220, 880, .14); [en('teclab' if 'teclab' in C_ else 'tela', 17.2 + i * .19, .4, 0, .7) for i in range(4)]; en('gomab', 17.2, .4, 0, 1.2); [blip(17.3 + i * .55, 1250, .12, .3) for i in range(2)]; en('pop2', 17.62, .4)
# por qué
for i, (n, i0) in enumerate((('boste4', 3.2), ('boste3', .9), ('boste1', .6), ('boste5', 6.2), ('boste2', 4.2), ('boste5', 13.4))): bostezo(n, 18.5 + i * .16, .30, -.8 + .32 * i, i0, 1.7, .9 + .05 * i)
en('boing', 18.78, .4); [en('pop', 20.44 + i * .16, .45, -.6 + .6 * i, 1 + .1 * i) for i in range(3)]; tramo('murmur', 20.2, 21.6, .25); en('golpeg', 21.93, .2, .4); tono(22.1, .65, 900, 220, .06, .4); aire(.7, 2500, 900, .3, 22.1, .4, .4); [blip(22.5 + i * .3, 420, .16, .2, .5) for i in range(2)]; en('pop2', 22.03, .35)
tramo('lamp', 22.9, 26.55, .07); en('stamp', 23.18, .7); en('carta', 22.96, .4); en('tela', 24.1, .5, 0, 1, .4, 1.6); aire(1.4, 2600, 3400, .55, 24.3, .4, .1); en('pop2', 24.74, .35); respira(24.9, .5, .5); bostezo('boste4', 25.45, .55, 0, 3.0, 1.6, .95); en('stamp', 26.22, .8); en('fallo', 26.24, .35)
en('espada', 26.95, .5, -.2, 1.5); en('espada', 27.1, .5, .2, 1.7); en('luz', 27.93, .9); en('bigswitch', 27.95, .5); tono(27.96, .7, 880, 1320, .14); tramo('lamp', 27.95, 28.3, .2);  en('boing', 29.12, .35, 0, .8)
tono(30.3, 1.0, 180, 700, .13); aire(1.1, 300, 900, .8, 30.3); tramo('burbujas', 30.4, 31.5, .45); [blip(30.4 + i * .12, 420 + 60 * i, .08, .08, .5) for i in range(8)]
tramo('motorc', 31.42, 32.7, .95, 0, .3); [en('teclab' if 'teclab' in C_ else 'bigswitch', 31.5 + i * .092, .30, (-.6, .6)[i % 2], .6, .12) for i in range(10)]; aire(.9, 1200, 3000, .5, 31.5); grave(31.45, .7)
bostezo('boste1', 32.5, .6, 0, .6, 1.3); aire(.35, 300, 2200, .8, 33.5, .8, .3); tramo('ventila', 33.6, 34.5, .45, .3, 2.0); aire(.8, 300, 1600, .45, 33.95, .5, -.4); en('pop', 33.78, .25)
bostezo('boste5', 34.5, .45, 0, 1.0, 1.4); en('gomab', 34.6, .2); respira(35.6, 1.0, 1.3, True, .3); aire(.9, 500, 2600, .9, 35.65, .8, -.2); tono(36.7, 1.1, 900, 240, .06); [blip(36.8 + i * .13, 1900 + 260 * ((i * 5) % 4), .07, .35, -.7 + .16 * i) for i in range(9)]; en('hielo', 37.2, .35)
# cómo vas
en('pop2', 39.08, .4); tramo('room' if 'room' in C_ else 'lamp', 39.9, 43.3, .05); respira(39.95, .9, .7); bostezo('boste2', 40.35, .75, 0, 3.9, 2.9, .9); bostezo('boste1', 41.4, .45, 0, 1.0, 1.6, .85); en('burb', 42.0, .3, .3, 1.4, .3, 6.2); [blip(42.05 + i * .3, 2400 + 300 * i, .07, .4, .4) for i in range(4)]
en('gomab', 43.62, .5); tramo('goma', 43.6, 44.8, .6, 0, 15.6); en('carta', 43.6, .5); temblor(43.6, 45.7, .22); latido(44.3, 45.8, .5, .42); en('stamp', 44.98, .5)
# otro experimento
tramo('lamp', 45.76, 50.05, .06); tramo('murmur', 45.76, 47.0, .16); en('pop2', 46.18, .35); en('pop', 47.09, .5); en('stamp', 47.98, .8); [en('gomab', 48.0 + i * .1, .22, -.6 + .4 * i, 1 + .1 * i) for i in range(4)]; temblor(48.2, 50.0, .22); latido(49.0, 50.1, .45, .4); aire(1.0, 200, 800, .5, 49.0, .7, -.7)
tono(50.3, .95, 220, 1100, .17); tramo('marker', 50.3, 51.2, .5) if 'marker' in C_ else en('carta', 50.5, .4); en('stamp', 50.78, .7); grave(50.8, .7)
en('boing', 51.92, .4, 0, .7); en('gomab', 52.25, .5, 0, .6); grave(52.3, .8); en('bigswitch', 52.3, .4, 0, .6); bostezo('boste4', 51.8, .22, 0, 3.0, 1.6, .75); en('pop2', 52.64, .35)
for i in range(4): q = 53.24 + (i + .5) * np.pi / 10.5; grave(q, 1.0, 44); en('golpeg', q, .45, 0, .8); en('gomab', q, .35, 0, .7)
# ganarle
en('golpeg', 54.58, .5); aire(.6, 300, 2400, .8, 54.3); bostezo('boste3', 54.8, .3, -.3, .9, 1.8); en('pop2', 56.62, .7); tono(56.6, .4, 660, 990, .15); grave(56.62, .6)
tramo('murmur', 57.2, 59.4, .16); bostezo('boste5', 57.3, .32, 0, 6.0, 3.0); en('hielo', 60.06, .8); [blip(60.1 + i * .14, 2000 + 240 * ((i * 3) % 4), .07, .35, -.6 + .2 * i) for i in range(6)]; grave(60.06, .4); aire(1.0, 1500, 3200, .4, 60.1); en('hielo', 61.4, .25, -.4, 1.1); bostezo('boste4', 61.3, .35, 0, 3.0, 1.5)
bostezo('boste1', 63.2, .5, .1, .6, 1.8); en('pop', 63.34, .4); bostezo('boste1', 64.5, .4, 0, .6, 1.3); en('espada', 65.68, .5, 0, 1.5); en('espada', 65.82, .5, .2, 1.7); en('pop', 65.54, .4); en('pop2', 66.02, .35)
[blip(66.72 + i * .04, 1300 - i * 90, .14, .06) for i in range(9)]; en('stamp', 67.04, .8); grave(67.04, .8); en('stamp', 67.84, .9); en('boing', 68.74, .4, -.4); [en('pop', 68.74 + i * .1, .4, -.5 + .5 * i, 1 + .12 * i) for i in range(3)]
respira(69.75, 1.0, 1.5); respira(70.85, .75, .9, False); blip(70.84, 880, .12, .3); en('pop2', 70.86, .35)
en('tela', 71.95, .3, .3, 1.3, .3, 1.6); en('pop2', 72.46, .45); [blip(72.5 + i * .07, 1320 * 1.12 ** i, .08, .3) for i in range(3)]; en('gomab', 73.7, .5, 0, 1.1); en('tela', 73.72, .3); pass
respira(74.15, 1.0, 1.5); aire(.8, 300, 2800, 1.2, 75.55, -.8, .8); tono(75.6, .7, 400, 900, .12); en('pop2', 75.98, .4); temblor(76.8, 77.7, .22); tramo('goma', 76.9, 77.6, .5, 0, 18.0)
respira(77.7, .9, 1.1); bostezo('boste1', 78.2, .6, 0, .5, .75); aire(.7, 250, 1500, .8, 78.3)
# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', .95)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .60 * ev) * (1 - .22 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
