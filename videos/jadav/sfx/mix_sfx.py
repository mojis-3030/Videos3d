# Real sound effects (CC0, freesound) over final.mp4 -> final_sfx.mp4: wind over the sand, the river, steps on sand, watering, birds, deer, elephant, rhino.
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D)
S = {s['id']: s for s in json.load(open(os.path.join(V, 'scenes.json')))['scenes']}
def K(sid, kid): return next(k['t'] for k in S[sid]['keys'] if k['id'] == kid)
ev = []
def add(f, t, g, d=None, ss=0): ev.append((f, t, g, d, ss))
add('wind.mp3', 0, -20, S['vida']['t0'], 20)                                   # dry wind over the sand until life returns
add('river.mp3', S['rio']['t0'], -18, S['inundaciones']['t1'] - S['rio']['t0'], 5)
add('steps.mp3', S['n1979']['t0'] + 0.3, -18, S['n1979']['t1'] - S['n1979']['t0'] - 0.3, 3)
add('steps.mp3', S['dia']['t0'], -19, K('dia', 'riega') - S['dia']['t0'], 20); add('steps.mp3', S['reforestadores']['t0'], -19, S['reforestadores']['t1'] - S['reforestadores']['t0'], 40)
add('water.mp3', K('dia', 'riega'), -12, S['dia']['t1'] - K('dia', 'riega'))
add('birds.mp3', S['anos']['t0'] + 2, -20, S['final']['t1'] - S['anos']['t0'] - 2)       # the forest fills with birds
add('birds.mp3', K('vida', 'aves'), -12, 2.5, 30)
add('deer.mp3', K('vida', 'animales') + 0.2, -14); add('deer.mp3', K('animales', 'ciervos') + 0.1, -14)
add('ele.mp3', K('animales', 'ele') - 0.1, -10); add('rhino.mp3', K('animales', 'rino'), -16, 1.5)
fin = os.path.join(V, 'final.mp4'); out = os.path.join(V, 'final_sfx.mp4'); cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', fin]
for f, t, g, d, ss in ev: cmd += (['-ss', str(ss)] if ss else []) + ['-i', os.path.join(D, f)]
fc = []
for i, (f, t, g, d, ss) in enumerate(ev):
    tr = f'atrim=0:{d:.3f},afade=t=in:d=0.3,afade=t=out:st={max(0, d - 0.4):.3f}:d=0.4,' if d else ''
    fc.append(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,{tr}volume={g}dB,adelay={int(t * 1000)}|{int(t * 1000)}[e{i}]')
fc.append('[0:a]' + ''.join(f'[e{i}]' for i in range(len(ev))) + f'amix=inputs={len(ev) + 1}:normalize=0:duration=first,alimiter=limit=0.84:attack=2:release=50:level=false[a]')
cmd += ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True); print('->', out, len(ev), 'effects')
