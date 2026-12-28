"""Música original (sintetizada aquí) y efectos, todo sincronizado con las escenas -> music.wav"""
import numpy as np, subprocess, wave; from comun import *
SR = 48000; N = int(DUR * SR) + SR // 10; TAU = 2 * np.pi; rng = np.random.default_rng(5); M = np.zeros((N, 2)); X = np.zeros((N, 2))
def pon(buf, t, x, v=1., p=0.):
    i = int(t * SR); 
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n <= 0: return
    if x.ndim == 1: x = np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1) * 1.2
    buf[i:i + n] += x[:n] * v
def filt(x, f, tipo='low', q=2):
    F = np.fft.rfft(x, axis=0); w = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / np.sqrt(1 + (w / f) ** (2 * q)); g = g if tipo == 'low' else 1 - g if tipo == 'high' else g; F = F * (g if x.ndim == 1 else g[:, None]); return np.fft.irfft(F, len(x), axis=0)
env = lambda n, a_, d: np.minimum(1, np.arange(n) / (a_ * SR + 1)) * np.exp(-np.arange(n) / (d * SR))
tt = lambda d: np.arange(int(d * SR)) / SR
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
saw = lambda f, t, ph=0: 2 * ((f * t + ph) % 1) - 1
# --- música: 112 pulsos por minuto, La menor, acordes propios
B = 60 / 112; t0b = ini(1) - .1; ACO = [(45, [57, 60, 64, 71]), (41, [57, 60, 65, 72]), (48, [55, 60, 64, 71]), (43, [55, 59, 62, 69])]
corte = [(ini(7) - .12, a('Por', 7) - .1), (a('Entonces', 9) - .1, 1e9)]
callado = lambda t: any(p <= t < q for p, q in corte)
def acorde(t): return ACO[int(max(0, (t - t0b)) // (4 * B)) % 4]
k = tt(.42); kick = np.sin(TAU * (46 * k + 20 * (1 - np.exp(-k * 28)))) * np.exp(-k * 9) + .25 * rng.normal(0, 1, len(k)) * np.exp(-k * 260)
h = filt(rng.normal(0, 1, int(.09 * SR)), 7000, 'high') * env(int(.09 * SR), .0005, .018); cl_ = filt(rng.normal(0, 1, int(.25 * SR)), 1400, 'high') * env(int(.25 * SR), .001, .05); cl_ = filt(cl_, 8000)
bomba = np.ones(N)
t = -4 * B * 3 + t0b; j = -12
while t < DUR:
    for s_ in range(4):
        u = t + s_ * B / 4 * 1.0
        if u < 0 or u >= TF: continue
        full = u >= t0b and not callado(u); bas, no = acorde(u); q = j * 4 + s_
        if full and s_ == 0:
            pon(M, u, kick, .55); i = int(u * SR); n = min(int(.3 * SR), N - i); bomba[i:i + n] = np.minimum(bomba[i:i + n], .35 + .65 * (np.arange(n) / n) ** .7)
        if full and s_ == 0 and j % 2: pon(M, u, cl_, .16)
        if full: pon(M, u, h, .10 if s_ == 2 else .045 + .02 * (q % 3 == 0), .3)
        if (full or u < t0b) and (q % 16) in (0, 3, 6, 10, 12, 14):   # arpegio
            m = no[(q * 5) % 4] + (12 if q % 3 == 0 else 0); d = tt(.5); y = (saw(midi(m), d) + saw(midi(m) * 1.004, d, .3)) * .5; y = filt(y, 900 + 1500 * ss(6, 40, u)) * env(len(d), .003, .11); pon(M, u, y, .17, -.4 + .8 * ((q * 7) % 5) / 4); pon(M, u + B * .75, y, .06, .5)
        if full and (q % 4 in (0, 2, 3)): d = tt(B / 4 * .95); f = midi(bas - 12 + (12 if q % 8 == 3 else 0)); y = filt(np.tanh(1.6 * (saw(f, d) + .8 * np.sin(TAU * f * d))), 340) * env(len(d), .004, .16); pon(M, u, y, .42)
    if j % 4 == 0 and t < TF:      # colchón
        L_ = 4 * B; d = tt(L_ + .6); _, no = acorde(t + .01); y = sum(saw(midi(m) * (1 + e), d, e * 90) for m in no for e in (-.004, 0, .005)) / 12; y = filt(y, 700) * np.minimum(1, d / .5) * np.minimum(1, (d[-1] - d) / .6); pon(M, t, y, .5 if not callado(t) else .6)
    t += B; j += 1
M *= bomba[:, None]
# --- efectos
def crudo(n, r=1.):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/sfx/raw/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
    if r != 1: x = np.interp(np.arange(0, len(x), r), np.arange(len(x)), x)
    return x / (np.abs(x).max() + 1e-9)
C_ = {n: crudo(n) for n in ('tecla', 'teclab', 'teclea', 'apaga', 'fallo', 'golpeg', 'grave')}
for n in ('tecla', 'teclab'): x = C_[n]; i = np.argmax(np.abs(x) > .15); C_[n] = x[max(0, i - 200):]
def viento(d, f0, f1, v=1.):
    x = rng.normal(0, 1, int(d * SR)); o = np.zeros(len(x)); lo = bp = 0.; u = np.arange(len(x)) / len(x); w = 2 * np.sin(np.pi * np.minimum(.2, (f0 + (f1 - f0) * u) / SR))
    for i in range(len(x)): lo += w[i] * bp; bp += w[i] * (x[i] - lo - bp / 1.3); o[i] = bp
    return o * np.sin(np.pi * u ** .8) ** 2 * .5
W1, W2, W3 = viento(.34, 500, 2600), viento(.5, 300, 3400), viento(.26, 2400, 600)
def pulsa(t, v=.8): pon(X, t - .004, C_['tecla'], .75 * v, .15); pon(X, t - .002, C_['teclab'], .38 * v, .15); d = tt(.09); pon(X, t, np.sin(TAU * 105 * d) * np.exp(-d * 45), .4 * v)
def blip(t, f=900, v=.1, d=.12): u = tt(d); pon(X, t, np.sin(TAU * f * u) * np.exp(-u * 34) + .4 * np.sin(TAU * f * 2.01 * u) * np.exp(-u * 50), v)
def grave(t, v=.5, f=48): u = tt(.7); pon(X, t, np.sin(TAU * (f * u + 1.6 * (1 - np.exp(-u * 18)))) * np.exp(-u * 6), v)
def sube(t0, t1, v=.2): d = t1 - t0; x = rng.normal(0, 1, int(d * SR)); u = np.arange(len(x)) / len(x); y = filt(x, 2500) - filt(x, 500); pon(X, t0, y * u ** 2.2, v); f = 220 * 2 ** (u * 2); pon(X, t0, np.sin(TAU * np.cumsum(f) / SR) * u ** 2, v * .22)
def teclea(t0, t1, v=.22): n = int((t1 - t0) * SR); i = int(2.0 * SR); y = C_['teclea'][i:i + n].copy(); f = int(.02 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); pon(X, t0, y, v, -.1)
pulsa(PULSOS['W'][0], 1.1); pon(X, .40, W2, .8); grave(WH - .02, .55); sube(3.9, a('Y', 0) - .1, .10)
for n in ('C1', 'C2'):
    for q in PULSOS[n]: pulsa(q, .75)
pon(X, PULSOS['M1'][0], C_['teclab'], .45, .4); pon(X, PULSOS['M1'][0] + .09, C_['teclab'], .2, .4); blip(PULSOS['M1'][0] + .12, 1250, .13, .25)
for i, s in enumerate(T):        # cada cambio de toma, un aire distinto
    if i < 3 or s[0] >= TF: continue
    pon(X, s[0] - .14, [W1, W3, W2][i % 3], [.34, .30, .24][i % 3], -.5 if i % 2 else .5)
pon(X, a('no', 0, 1), C_['fallo'], .3); grave(a('existe', 0), .4); grave(a('tampoco', 0), .35); grave(a('nadie', 0), .45)
teclea(a('escribió', 1) - .25, a('código', 1) + .3, .2); [(grave(a(w, 1) + .12, .4), blip(a(w, 1) + .12, 320, .12)) for w in ('cámara', 'luces')]; pon(X, a('mano', 1) - .15, W3, .5); grave(a('mano', 1) + .3, .45)
sube(ini(2) + .1, a('hace', 2), .10); blip(a('hace', 2), 700, .12, .3); teclea(a('Primero', 2) + .1, fin(2) - .55, .17)
blip(a('mesa', 3), 520, .12); grave(a('pantalla', 3), .4); t0, t1 = a('teclado', 3), fin(3) + .05
for i in range(0, 104, 3): pon(X, t0 + (t1 - t0) * i / 104, C_['teclab'][:4000], .10 + .06 * (i / 104), -.6 + 1.2 * ((i * 37) % 104) / 104)
blip(t1, 1320, .15, .3)
for q in (ini(4) + .35, a('luces', 4) - .25, a('luces', 4) + .15): pon(X, q, C_['teclab'], .4); grave(q, .3, 60); d = tt(.5); pon(X, q, np.sign(np.sin(TAU * 100 * d)) * np.exp(-d * 9), .035)
t0, t1 = a('El', 4), a('igual', 4)
for i in range(5): q = t0 + (t1 - t0) * i / 5; pon(X, q - .08, W1, .4, (i % 3 - 1) * .5); blip(q, [440, 554, 659, 880, 740][i], .13, .3)
blip(a('real', 4) - .05, 990, .12, .35); blip(a('teléfono', 5) - .1, 660, .10); grave(a('Por', 5) - .05, .4)
pulsa(a('tecla', 6), .9); grave(a('golpe', 6), .9); pon(X, a('golpe', 6), C_['golpeg'][:int(.8 * SR)], .3); pon(X, a('cambio', 6) - .1, W2, .9)
pon(X, a('Sí', 7) - .2, C_['fallo'], .45); [(pon(X, a('mucho', 7) - .1 + i * .1, C_['golpeg'][:9000], .28, i * .6 - .6), grave(a('mucho', 7) - .1 + i * .1, .3)) for i in range(3)]; blip(a('mirar', 7), 520, .10)
teclea(a('esto', 7) - .15, a('esto', 7) + .3, .2); teclea(a('hazlo', 7) - .1, a('hazlo', 7) + .55, .2); blip(fin(7) - .08, 1250, .13, .25); sube(fin(7) - .5, ini(8) - .1, .12)
grave(a('Ahora', 8) - .42, .5); pon(X, a('Ahora', 8) - .45, W3, .5); blip(a('explicar', 8), 880, .14, .35); teclea(a('lo', 8), fin(8), .15); blip(fin(8) + .05, 1250, .12, .25)
grave(ini(9) - .1, .35); grave(a('mira', 9), .5); sube(a('mira', 9), TF - .05, .22)
pulsa(TF, 1.5); pon(X, TF + .02, C_['apaga'], .55); pon(X, TF + .02, C_['grave'][:int(3.2 * SR)] * np.linspace(1, 0, int(3.2 * SR)) ** 1.5, .5); grave(TF + .42, .5); pon(X, TF + .34, W2, .5)
d = tt(DUR - TF - .45)
for i, m in enumerate((69, 76, 81, 83, 88)): y = np.sin(TAU * midi(m) * d + .3 * np.sin(TAU * 5 * d)) * np.exp(-d * .9) * np.minimum(1, d / .02); pon(X, TF + .5 + i * .13, y[:int((DUR - TF - .5 - i * .13) * SR)], .075, i * .4 - .8)
sube(DUR - .75, DUR, .2); pon(X, TF + 1.3, viento(1.6, 220, 1100), .7, -.3); pon(X, DUR - .62, viento(.6, 400, 3600), .9)
Y = M * .42 + X; Y = np.tanh(Y * .9); f = int(.012 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]
w = wave.open(D + '/music.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close(); print('sonido listo', round(DUR, 2), 's, pico', round(float(np.abs(Y).max()), 2))
