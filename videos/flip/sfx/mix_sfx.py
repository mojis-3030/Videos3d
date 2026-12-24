# Adds the real sound effects (CC0, freesound) on top of final.mp4: a creaking door, keys, hammer, saw, drill, cash register.
# Usage: python3 videos/flip/sfx/mix_sfx.py  -> writes videos/flip/final_sfx.mp4
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D)
S = {s['id']: s for s in json.load(open(os.path.join(V, 'scenes.json')))['scenes']}
def K(sid, kid): return next(k['t'] for k in S[sid]['keys'] if k['id'] == kid)
ev = []   # (file, start, gain dB, trim seconds or None)
ev.append(('door_creak.mp3', S['estrategia']['t0'] + 0.05, -12, 2.5))
ev.append(('keys_jingle.mp3', K('negocia', 'valor') - 0.2, -6, None))
ev.append(('hammer.wav', K('obras', 'pisos') - 0.3, -13, 2.6)); ev.append(('saw.wav', K('obras', 'paredes') - 0.2, -17, 1.4)); ev.append(('drill.wav', K('obras', 'cocina') - 0.3, -16, 1.4))
ev.append(('hammer.wav', S['transforma']['t0'] + 0.1, -14, S['transforma']['t1'] - S['transforma']['t0'] - 0.2)); ev.append(('saw.wav', S['transforma']['t0'] + 0.5, -20, 1.8))
ev.append(('cash.wav', K('numeros', 'c100') - 0.05, -13, None)); ev.append(('cash.wav', K('venta', 'v170') - 0.05, -12, None))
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
