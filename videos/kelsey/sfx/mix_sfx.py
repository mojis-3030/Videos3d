# Adds the real sound effects (CC0, freesound) on top of final.mp4: barks, paws and steps on snow, the door, the siren, the wind.
# Usage: python3 videos/kelsey/sfx/mix_sfx.py  -> writes videos/kelsey/final_sfx.mp4
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D)
S = {s['id']: s for s in json.load(open(os.path.join(V, 'scenes.json')))['scenes']}
def K(sid, kid): return next(k['t'] for k in S[sid]['keys'] if k['id'] == kid)
ev = []   # (file, start, gain dB, trim seconds or None)
def bark(t, g=-6, i=0): ev.append(([ 'b1', 'b3', 'b4', 'b5', 'b2' ][i % 5] + '.wav', t, g, None))
# hook: two barks when she reaches him
te = K('hook', 'ojos'); bark(te + 0.02, -5, 0); bark(te + 0.52, -6, 1)
ev.append(('snowsteps.wav', K('hook', 'corre'), -10, te - K('hook', 'corre')))
kn = K('nego', 'nego'); bark(kn + 0.2, -8, 2)
# she barks desperately (every 0.9 s), on her chest later every 0.75 s, then towards the road every 1 s
tl = K('ladrar', 'ladra') - 0.2; [bark(tl + i * 0.9, -6, i) for i in range(3)]
t0 = S['abandono']['t0']; [bark(t0 + i * 0.75, -6, i + 1) for i in range(4)]
tl = K('atencion', 'llamar') - 0.6; [bark(tl + i * 1.0, -8, i + 2) for i in range(3)]
# the neighbour hears her far away
t0 = S['vecino']['t0']; [ev.append(('bfar.wav', t0 + 0.1 + i * 0.8, -10, None)) for i in range(3)]
ev.append(('nbsteps.wav', t0, -14, K('vecino', 'escucha') - t0)); ev.append(('nbsteps.wav', K('vecino', 'sale'), -13, S['encontro']['t1'] - K('vecino', 'sale')))
# the door and Bob's steps outside
ev.append(('doorc.wav', K('salio', 'puerta') - 0.45, -9, None)); ev.append(('snowsteps.wav', K('salio', 'puerta') + 0.2, -14, S['resbalo']['t0'] + 0.9 - K('salio', 'puerta')))
ev.append(('doorc.wav', K('aparecio', 'aparece') - 0.3, -12, 1.2)); ev.append(('snowsteps.wav', K('aparecio', 'kel'), -11, 1.8))
# the ambulance
ev.append(('sirenc.wav', S['llamada']['t1'] - 0.6, -15, S['hospital']['t1'] - S['llamada']['t1'] + 0.6))
# a happy bark at the reunion
bark(K('reunirse', 'kel') + 0.15, -12, 3)
# real winter wind under the night scenes (low)
ev.append(('windc.wav', 0.0, -24, 58.0)); ev.append(('windc.wav', 58.0, -24, S['hospital']['t0'] - 58.0))
fin = os.path.join(V, 'final.mp4'); out = os.path.join(V, 'final_sfx.mp4')
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', fin]
for f, t, g, d in ev: cmd += ['-i', os.path.join(D, f)]
fc = []
for i, (f, t, g, d) in enumerate(ev):
    tr = f'atrim=0:{d:.3f},afade=t=out:st={max(0, d - 0.3):.3f}:d=0.3,' if d else ''
    fc.append(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,{tr}volume={g}dB,adelay={int(t * 1000)}|{int(t * 1000)}[e{i}]')
fc.append('[0:a]' + ''.join(f'[e{i}]' for i in range(len(ev))) + f'amix=inputs={len(ev) + 1}:normalize=0:duration=first,alimiter=limit=0.84:attack=2:release=50:level=false[a]')
cmd += ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True); print('->', out, len(ev), 'effects')
