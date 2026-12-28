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
C_ = {n: crudo(n) for n in ('tecla', 'teclab', 'teclea', 'apaga', 'fallo', 'golpeg', 'grave', 'pasa', 'pasa2', 'espada', 'luz', 'foto', 'pop', 'pop2', 'carta', 'carta2', 'clicr', 'tela', 'lamp', 'bigswitch')}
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
def pulsa(t, v=1., r=1.): en('tecla', t, .85 * v, .15, r); en('teclab', t, .5 * v, .15, r); en('teclab', t + .11, .22 * v, .2, 1.25 * r); d = tt(.09); pon(X, t, np.sin(TAU * 105 * d) * np.exp(-d * 45), .5 * v)
def teclea(t0, t1, v=.45, n=None):                 # tecleo: una pulsación por letra, un poco irregular
    n = n or max(3, int((t1 - t0) * 13))
    for i in range(n): en('teclab', t0 + (t1 - t0) * (i + .35 * rng.random()) / n, v * (.7 + .5 * rng.random()), .1 + .3 * rng.random(), .9 + .35 * rng.random())
def sube(t0, t1, v=.2): d = t1 - t0; x = rng.normal(0, 1, int(d * SR)); u = np.arange(len(x)) / len(x); y = filt(x, 2500) - filt(x, 500); pon(X, t0, y * u ** 2.2, v); pon(X, t0, np.sin(TAU * np.cumsum(220 * 2 ** (u * 2)) / SR) * u ** 2, v * .22)
# 1) CÁMARA: cada corte y cada movimiento de cámara
en('pasa', .56, 1.0, 0, .95); aire(.62, 250, 2600, 1.3, .34); en('foto', .86, .35, .2, .8); grave(WH - .08, .8); aire(.95, 200, 700, .5, WH, .2, -.2)
CORTE = [('pasa2', 1.15), ('espada', 1.5), ('pasa', 1.35), ('pasa2', .95), ('espada', 1.25), ('pasa', 1.6)]
for i, s in enumerate(T):
    if i < 3 or s[0] >= TF: continue
    n, r = CORTE[i % 6]; p = -.6 if i % 2 else .6; en(n, s[0], .95 if n != 'espada' else .60, p, r)
    t1 = T[i + 1][0]; z0, z1 = s[2][0], s[3][0]          # el acercamiento o alejamiento suena mientras dura
    if abs(z1 - z0) > .045: aire(min(1.7, t1 - s[0]), 180 if z1 > z0 else 700, 900 if z1 > z0 else 200, .7, s[0] + .02, p * .5, -p * .5)
# 2) MANO, TECLAS Y RATÓN
pulsa(PULSOS['W'][0], 1.35)
for n in ('C1', 'C2'):
    for i, q in enumerate(PULSOS[n]): pulsa(q, 1.05, [1, 1.08, .95, 1.12, 1][i % 5]); tramo('tela', q - .2, q - .02, .20, .4, .9 + .13 * i)
q = PULSOS['M1'][0]; m0 = a('lo', 2) - .15
for i in range(3): tramo('tela', m0 + .08 + i * .3, m0 + .34 + i * .3, .38, .5, 1.0 + .2 * i)      # el ratón rozando el tapete
en('clicr', q, .95, .4); blip(q + .06, 1250, .25, .3); en('pop2', q + .1, .4, -.2); tramo('tela', q + .2, q + .5, .3, .5, 1.3)
tramo('tela', TF - .75, TF - .3, .4, .5, .9)
# 3) LO QUE SE MUEVE EN LA PANTALLA
b = a('Este', 0); tono(b - .05, .75, 260, 1040, .10, -.2, 1); tramo('lamp', b, a('El', 0) - .1, .10); q = a('no', 0, 1); en('fallo', q + .05, .75); en('golpeg', q + .12, .30); grave(a('existe', 0), .6)
b = a('El', 0); tono(b, .7, 330, 1320, .10, .2, 1); grave(a('tampoco', 0), .55); en('fallo', a('tampoco', 0), .35, 0, 1.3); grave(a('nadie', 0) - .1, .7)
b = a('Todo', 1); aire(.5, 300, 1500, .6, b - .15); en('pop', b + .05, .45, -.4); en('pop', b + .17, .45, .4, 1.15); q = a('escribió', 1); teclea(q - .25, a('código', 1) + .3, .85, 22); aire(.4, 400, 1500, .45, q - .4, .5, -.5)
for w_, p in (('cámara', -.2), ('luces', .2)):
    l0 = a('Sin', 1) if w_ == 'cámara' else a('sin', 1, 1); q = a(w_, 1) + .15; aire(.34, 500, 3200, .8, l0 - .1, -.8, .8); en('espada', q + .05, .55, p, 1.7); grave(q + .06, .6)
en('foto', a('cámara', 1), .6); en('luz', a('luces', 1), .8); b = a('sin', 1, 2); q = a('mano', 1)
for i in range(6): en('carta' if i % 2 else 'carta2', b + .06 + i * (q - b - .2) / 6, .42, -.7 + .28 * i, .9 + .08 * i)      # pistas que se deslizan
aire(.5, 2600, 300, 1.0, q - .22); en('golpeg', q + .24, .4); grave(q + .25, .7); tono(q + .3, .4, 900, 200, .07)
b = ini(2); sube(b - .05, a('hace', 2), .24); en('pop2', a('hace', 2) + .03, .55); [blip(b + .1 + i * .07, 420 * 1.122 ** i, .08, .14, -.6 + .2 * i) for i in range(7)]
b = a('Primero', 2); en('pop', b - .02, .5); teclea(b + .1, fin(2) - .55, .75, 34); aire(.5, 500, 3600, .8, fin(2) - .27, -.9, .9)
b = ini(3); tono(b + .2, .8, 180, 720, .06, -.3, 1); q = a('mesa', 3); en('golpeg', q, .28); grave(q, .5, 60); en('teclab', q + .1, .4, -.4, .7); q = a('pantalla', 3); aire(.32, 1400, 300, .7, q - .28); en('bigswitch', q + .06, .55, 0, 1.2); grave(q + .06, .7); en('teclab', q + .19, .3, 0, .8)
t0, t1 = a('teclado', 3), fin(3) + .05
for i in range(0, 104, 2): en('teclab', t0 + (t1 - t0) * i / 104, .13 + .13 * i / 104, -.7 + 1.4 * ((i * 37) % 104) / 104, .85 + .6 * i / 104)
tono(t0, t1 - t0, 300, 900, .025); en('pop2', t1, .7)
for k, (q, r) in enumerate(((ini(4) + .35, .9), (a('luces', 4) - .25, 1.05), (a('luces', 4) + .15, 1.2))): en('luz', q, .7, [-.5, 0, .5][k], r); en('bigswitch', q + .02, .4, 0, r); grave(q + .02, .5, 60); tramo('lamp', q, q + .45, .16, [-.5, 0, .5][k], .2, lambda u: (np.sin(u * 60) > -.2) * (1 - u))
t0, t1 = a('El', 4), a('igual', 4)
for i in range(5): q = t0 + (t1 - t0) * i / 5; aire(.42, 250, 2400, 1.0, q - .1, 0, [-.8, .8][i % 2]); tono(q - .02, .34, [220, 277, 330, 440, 370][i], [440, 554, 660, 880, 740][i], .13); grave(q, .4)
b = a('igual', 4); sube(b, a('real', 4), .16); en('pop2', a('real', 4), .5)
b = ini(5); q = a('Por', 5); aire(1.3, 180, 900, 1.2, b, -.8, .8); aire(1.3, 180, 900, 1.1, b + 1.1, .8, -.8); [blip(b + .2 + i * .19, 700 + 160 * np.sin(i * 1.7), .07, .08, np.sin(i)) for i in range(int((q - b - .3) / .19))]; en('foto', a('cámara', 5), .5)
aire(.45, 300, 2000, 1.0, q - .1); en('bigswitch', q + .28, .45, -.3, 1.1); blip(q + .6, 1000, .16, .2, -.3); en('pop', a('teléfono', 5), .4, .3)
b = ini(6); q = a('sonido', 6); y = sum(np.sin(TAU * f * tt(1.5) + 2 * np.sin(TAU * 5.3 * tt(1.5))) for f in (220, 331, 440)) / 3 * np.abs(np.sin(TAU * 3.1 * tt(1.5))) * np.sin(np.pi * tt(1.5) / 1.5); pon(X, b + .1, y, .13); en('pop2', q, .5)
q = a('golpe', 6); en('golpeg', q, .8); grave(q, 1.1); en('pop', q - .1, .3); q = a('cambio', 6); en('pasa2', q + .05, 1.0, 0, .8); blip(q, 660, .2, .3)
en('fallo', ini(7), .5, 0, .8); b = a('Sí', 7) - .25; q = a('mucho', 7) - .1
for i in range(3): en('carta', b + .08 + i * .22, .7, i * .7 - .7, .9 + .1 * i); en('teclab', b + .2 + i * .22, .3, i * .7 - .7, .7); en('espada', q + .08 + i * .1, .5, i * .7 - .7, 1.5 + .15 * i); en('fallo', q + .1 + i * .1, .55, i * .7 - .7, 1 + .1 * i); grave(q + .08 + i * .1, .5)
b = a('Por', 7); [en('carta2', b + x, .9, p, 1.4) for x, p in ((.35, -.4), (.95, .4), (1.6, 0)) if b + x < a('esto', 7) - .2]; aire(.5, 300, 1800, .9, b - .1); en('pop2', a('mirar', 7), .7)
b = a('esto', 7); teclea(b - .1, b + .4, 1.0, 8); en('fallo', a('no', 7), .45, 0, .7); b = a('hazlo', 7); teclea(b - .05, b + .6, 1.0, 13); en('clicr', fin(7) - .08, .8, .3); [blip(b + .05 + i * .16, 520 + 130 * (i % 3), .15, .09, np.sin(i * 2)) for i in range(int((ini(8) - b) / .16))]
b = ini(8); en('foto', b + .1, .7); en('foto', a('mejor', 8), .7, 0, .9); q = a('Ahora', 8) - .42; en('espada', q + .08, .7, 0, 1.4); grave(q + .08, .7); sube(q + .05, a('Ahora', 8), .15)
q = a('explicar', 8); en('pop2', q, .6); aire(.5, 300, 2400, .6, q - .2); teclea(a('lo', 8), fin(8), .95, 13); en('clicr', fin(8) + .05, .8, .3); blip(fin(8) + .1, 1250, .2, .25)
b = ini(9); aire(1.6, 160, 800, 1.2, b, -.5, .5); aire(1.2, 160, 1000, .7, a('cuarto', 9), .5, -.5); en('golpeg', a('verdad', 9), .35); grave(a('verdad', 9), .6)
q = a('mira', 9); en('golpeg', q, .55); grave(q, .9); sube(q + .1, TF - .05, .36); tramo('lamp', a('cuando', 9), TF, .22)
# 4) FINAL: apagón, el cuarto se dibuja en líneas, la cámara gira y cae
pulsa(TF, 1.9); pon(X, TF + .02, C_['apaga'], .8); [en('luz', TF + x, .6, p, 1 + x) for x, p in ((.06, -.4), (.15, .4), (.25, 0))]; pon(X, TF + .02, C_['grave'][:int(3.2 * SR)] * np.linspace(1, 0, int(3.2 * SR)) ** 1.5, .55); b = TF + .42; en('pasa', b, .6)
tono(b, .85, 160, 1280, .16, 0, 1); [en('teclab', b + .05 + i * .035, .16, -.8 + 1.6 * rng.random(), 1.3 + .02 * i) for i in range(22)]; [(en('pop', TF + x, .45, p, 1 + x / 3), grave(TF + x, .35)) for x, p in ((.6, -.5), (.75, 0), (.9, .5))]
tramo('lamp', b, DUR - .1, .28); aire(2.1, 150, 1100, 1.25, b + .7, -.9, .9); aire(1.0, 260, 4200, 1.5, DUR - .85, .5, 0); en('pasa', DUR - .1, .8, 0, 1.2); sube(DUR - .75, DUR, .24)
d = tt(DUR - TF - .45)
for i, m in enumerate((69, 76, 81, 83, 88)): y = np.sin(TAU * midi(m) * d + .3 * np.sin(TAU * 5 * d)) * np.exp(-d * .9) * np.minimum(1, d / .02); pon(M, TF + .5 + i * .13, y[:int((DUR - TF - .5 - i * .13) * SR)], .16, i * .4 - .8)
# --- mezcla: la voz manda; los efectos solo bajan un poco cuando habla; la música baja con las dos cosas
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
v_ = np.zeros(N); z = lee(D + '/original/voz.wav'); v_[:min(N, len(z))] = z[:N]; v_ *= .13 / np.sqrt(np.mean(v_[np.abs(v_) > .01] ** 2))
sigue = lambda x, s_: np.convolve(np.abs(x), np.ones(int(s_ * SR)) / int(s_ * SR), 'same') if False else np.sqrt(np.maximum(0, filt(x ** 2, 1 / s_, q=1)))
ev, ex = np.clip(sigue(v_, .12) / .10, 0, 1)[:, None], np.clip(sigue(X.mean(1), .10) / .12, 0, 1)[:, None]
FX = np.tanh(X * .85) * float(os.environ.get('FX', .78)); voces = filt(filt(FX, 4200), 350, 'high'); FX = FX - voces * .62 * ev; FX *= 1 - .22 * ev; MU = M * float(os.environ.get('MU', .40)) * (1 - .55 * ev) * (1 - .35 * ex)
def guarda(n, Y): w = wave.open(f'{D}/{n}', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(Y, -1, 1) * 32000).astype(np.int16).tobytes()); w.close()
Y = v_[:, None] * np.sqrt(1.0) + FX + MU; f = int(.006 * SR); Y[:f] *= np.linspace(0, 1, f)[:, None]; Y /= max(1, np.abs(Y).max() / .98); guarda('mezcla.wav', Y); guarda('efectos.wav', FX); r = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1); print('voz', r(v_), 'efectos', r(FX), 'música', r(MU), 'dB')
