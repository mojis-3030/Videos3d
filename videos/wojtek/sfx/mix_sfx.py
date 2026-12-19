# Real sound effects (CC0, freesound) over final.mp4 -> final_sfx.mp4: explosions, artillery, the bear's growl, laughter, the harbour, the ship horn, the stamp, birds at the zoo.
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D)
S = {s['id']: s for s in json.load(open(os.path.join(V, 'scenes.json')))['scenes']}
def K(sid, kid): return next(k['t'] for k in S[sid]['keys'] if k['id'] == kid)
ev = []
def add(f, t, g, d=None, ss=0): ev.append((f, t, g, d, ss))
# battle: distant explosions every 2.4 s through the battle scenes (as drawn), artillery shots, the flashes
for sid in ['hook', 'guerra', 'medida', 'oso', 'cassino', 'ayudar', 'caja']:
    s = S[sid]; t = s['t0'] + 0.3; i = 0
    while t < s['t1'] - 0.3: add(['exp1.mp3', 'exp2.mp3', 'exp3.mp3'][i % 3], t, -17, min(2.4, s['t1'] - t), 0); t += 2.4; i += 1
for sid, kid in [('hook', 'n1944'), ('guerra', 'bat'), ('cassino', 'mc'), ('caja', 'miedo')]: add('exp2.mp3', K(sid, kid), -9, 2.5)
add('gun.mp3', K('hook', 'cajas'), -12); add('gun.mp3', K('caja', 'c2'), -13)
# the reveal: a growl when he turns
add('growl.mp3', K('oso', 'oso') - 0.05, -8, 1.6); add('growl2.mp3', K('ayudar', 'ayuda') - 0.2, -14, 1.2)
# camp: laughter
add('laugh.mp3', S['lucha']['t0'] + 0.2, -16, S['cerveza']['t1'] - S['lucha']['t0'] - 0.2)
# port: harbour ambience and the horn
add('harbor.mp3', S['problema']['t0'], -16, S['barco']['t1'] - S['problema']['t0'], 10); add('horn.mp3', S['problema']['t0'] + 0.2, -14, 2.5)
add('stamp.mp3', K('alistaron', 'rango') - 0.05, -8)
add('birds.mp3', S['escocia']['t0'], -18, S['final']['t1'] - S['escocia']['t0'])
fin = os.path.join(V, 'final.mp4'); out = os.path.join(V, 'final_sfx.mp4'); cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', fin]
for f, t, g, d, ss in ev: cmd += (['-ss', str(ss)] if ss else []) + ['-i', os.path.join(D, f)]
fc = []
for i, (f, t, g, d, ss) in enumerate(ev):
    tr = f'atrim=0:{d:.3f},afade=t=out:st={max(0, d - 0.3):.3f}:d=0.3,' if d else ''
    fc.append(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,{tr}volume={g}dB,adelay={int(t * 1000)}|{int(t * 1000)}[e{i}]')
fc.append('[0:a]' + ''.join(f'[e{i}]' for i in range(len(ev))) + f'amix=inputs={len(ev) + 1}:normalize=0:duration=first,alimiter=limit=0.84:attack=2:release=50:level=false[a]')
cmd += ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True); print('->', out, len(ev), 'effects')
