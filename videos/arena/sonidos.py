"""Sonidos de «La arena blanca». La persona pidió SOLO los de la muestra: campanita, soplido, tics y pop. Todos hechos por síntesis. Tiempos del audio original."""
import numpy as np, subprocess, wave, json, os, re, glob
D = os.path.dirname(os.path.abspath(__file__)); VEL = 1.08; FIN = 66.95; DUR = FIN / VEL; SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); X = np.zeros((N, 2)); tt = lambda d: np.arange(int(d * SR)) / SR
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

SH = [(i * 1.0, i + 1.0) for i in range(66)]
def campanita(t, v=.16, p=0.): u = tt(.5); pon(X, t, np.minimum(1, u * 2000) * (np.sin(TAU * 2420 * u) * np.exp(-9 * u) + .32 * np.sin(TAU * 2420 * 2.76 * u) * np.exp(-16 * u) + .12 * np.sin(TAU * 2420 * 5.4 * u) * np.exp(-30 * u)), v, p)   # algo brilla o palabra clave
def soplido(t, v=.35, p=0.): u = tt(.28); x = rng.normal(0, 1, len(u)); x = filt(filt(x, 2200, 'high'), 16000); x /= np.abs(x).max(); pon(X, t, x * np.minimum(1, u / .012) * np.where(u < .1, 1, np.exp(-26 * (u - .1))), v, p)   # llega o aterriza el protagonista

def pop(t, f=520, v=.42, p=0.): u = tt(.09); pon(X, t, np.sin(TAU * np.cumsum(f * (1 + 1.4 * np.exp(-u * 60))) / SR) * np.minimum(1, u * 1500) * np.exp(-u * 48), v, p)
def tic(t, v=.16, p=0., f=3100): u = tt(.03); pon(X, t, (np.sin(TAU * f * u) + .5 * np.sin(TAU * f * 1.7 * u)) * np.exp(-u * 260), v, p)
def tics(a, b, n, v=.15, p=0.): [tic(a + (b - a) * (k / n), v, p, 2800 + 500 * k / n) for k in range(n)]
# la playa: de lejos a un grano
soplido(.05, .3); campanita(.55, .10, .3); soplido(2.75, .38); [pop(4.35 + k * .12, 480 + 55 * k, .22, -.6 + .15 * k) for k in range(9)]; soplido(5.35, .34); campanita(5.62, .30); campanita(6.05, .10, .3)
# pez escondido: se dibuja en la arena, reloj (el pez de verdad NO suena)
soplido(6.6, .28); tics(7.4, 8.6, 11, .09, .1); pop(8.05, 620, .4); pop(10.2, 540, .45); tics(10.4, 11.8, 7, .16)
# piedritas que caen y se vuelven pedacitos
[pop(12.95 + i * .075, 300 + 26 * i, .40, [-.5, .1, .6, -.2, .4, -.7, .8][i]) for i in range(7)]; soplido(14.35, .34); [pop(14.56 + k * .05, 700 + 60 * ((k * 5) % 9), .2, -.7 + .16 * k) for k in range(10)]
[pop(a, f, .4, p) for a, f, p in ((16.52, 520, -.4), (17.38, 600, 0), (18.68, 680, .4))]; soplido(15.9, .2); campanita(19.65, .22, .3); campanita(20.1, .10, -.2)
# quién lo muele: hacia el mar y la ola
soplido(21.05, .3); pop(21.45, 440, .5); soplido(23.2, .34, -.3); soplido(23.75, .44, .2); soplido(24.25, .55); [pop(24.5 + k * .07, 420 + 90 * ((k * 4) % 7), .22, -.7 + .13 * k) for k in range(12)]
# llega el pez loro
pop(25.3, 380, .35, .4); soplido(26.35, .48, .4); pop(27.33, 500, .5); campanita(27.78, .16); tics(28.55, 29.5, 16, .17); campanita(29.52, .18); soplido(28.95, .22); pop(30.75, 620, .35)
# raspa, traga y muele
for j, a in enumerate((31.35, 31.75, 32.15, 32.6)): tic(a - .03, .3, -.2, 1900); tic(a + .02, .26, -.2, 2300); [pop(a + .04 + k * .045, 520 + 70 * ((k * 3 + j) % 6), .22, -.4 + .1 * k) for k in range(4)]
soplido(33.35, .36); soplido(33.8, .42); [pop(34.45 + i * .16, 260 + 24 * ((i * 4) % 9), .42, -.6 + .13 * ((i * 4) % 9)) for i in range(9)]; [(tic(a, .34, 0, 1700), tic(a + .05, .28, .2, 2100), tic(a + .1, .2, -.2, 2500)) for a in (34.8, 35.3, 35.81)]
# por detrás
soplido(35.95, .3); pop(37.98, 240, .75, .3); [pop(38.08 + k * .06, 360 + 50 * ((k * 5) % 8), .28, .1 + .05 * k) for k in range(12)]
[tic(a, .2, -.2) for a in (39.64, 40.22)]; soplido(40.7, .26); [pop(41.0 + k * .08, 640 + 70 * ((k * 5) % 7), .14) for k in range(10)]; [campanita(41.02 + k * .28, .20 - .05 * k, -.3 + .3 * k) for k in range(3)]
# mil libras y el cardumen
soplido(42.3, .24); pop(42.95, 260, .6, .2); tics(43.1, 44.3, 24, .16); [pop(43.1 + k * .11, 300 + 40 * ((k * 5) % 9), .2, .2) for k in range(16)]; campanita(44.32, .22); pop(44.78, 600, .4)
soplido(45.5, .34, .4); pop(45.9, 500, .4); [pop(46.5 + k * .17, 420 + 45 * ((k * 4) % 9), .2, -.6 + .15 * k) for k in range(9)]; pop(47.55, 560, .4, -.3); pop(48.22, 640, .4, .3)
# siete de cada diez
[tic(48.98 + i * .05, .22, -.5 + .15 * i, 2600 + 160 * i) for i in range(7)]; campanita(49.36, .24); soplido(51.2, .34, .5); [pop(51.535 + i * .062, 300 + 50 * i, .45, .5 - .15 * i) for i in range(7)]; [pop(52.0 + k * .06, 420 + 60 * ((k * 5) % 7), .2, .1) for k in range(10)]
# prohibido
soplido(52.9, .34); tic(53.75, .25, -.3, 2000); pop(54.14, 220, .85, -.2); pop(54.2, 330, .5); soplido(54.85, .4)
# el puesto y el plato
tic(55.75, .2, -.3); tic(56.6, .2, .3); pop(57.42, 420, .5, -.4); pop(57.58, 480, .5, .4); soplido(57.45, .28); pop(57.9, 300, .7); campanita(57.98, .14); soplido(59.0, .2); pop(59.3, 380, .45); soplido(59.75, .26, .5); tics(60.5, 61.2, 6, .14, .4)
pop(61.5, 460, .6, -.4); pop(62.3, 620, .6, .4); campanita(62.38, .14, .4)
# sin toalla, y vuelta a la playa
soplido(63.3, .42, -.3); pop(64.3, 420, .35); [tic(64.5 + k * .13, .09, .5 - .1 * k, 3400) for k in range(9)]; pop(65.42, 640, .4, -.2); soplido(65.8, .36)

# --- mezcla: la voz manda
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/audio.mp3'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2)); sigue = lambda x, s_: np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1))); ev = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', 2.1)); vo = filt(filt(FX, 4200), 350, 'high'); FX = (FX - vo * .74 * ev) * (1 - .30 * ev)
Y = v_[:, None] + FX; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y[-f:] *= np.linspace(1, 0, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); assert np.isfinite(Y).all()
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
guarda('mezcla.wav', Y); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); usados = set(re.findall(r"'(\w+)'", open(__file__).read())); print('voz', r(v_), 'efectos', r(FX), 'dB; sin usar:', [n for n in C_ if n not in usados])
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); print('tomas flojas:', [(a, round(max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)))) for a, b in SH if max(db(FX[int(q / VEL * SR):int(q / VEL * SR) + 4800]) for q in np.arange(a, b - .1, .1)) < -27])
