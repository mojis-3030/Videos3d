# Adds the real sound effects (CC0, freesound) on top of final.mp4: the air raid siren (start and loop), the explosion of the plane,
# the old phone being picked up, the ticking clock and the rubber stamp.
# Usage: python3 videos/petrov/sfx/mix_sfx.py  -> writes videos/petrov/final_sfx.mp4
import json, os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D)
S = {s['id']: s for s in json.load(open(os.path.join(V, 'scenes.json')))['scenes']}
def K(sid, kid): return next(k['t'] for k in S[sid]['keys'] if k['id'] == kid)
END = S['final']['t1']
ev = []   # (file, start, gain dB, duration, offset in the clip, fade out)
ev.append(('siren.mp3', 0.0, -21, S['quieto']['t1'] - 0.2, 0.8, 2.0))
ev.append(('explosion.mp3', K('avion', 'derribado') + 0.1, -9, 1.7, 0.0, 0.5))
ev.append(('phone.mp3', S['telefono']['t0'] + 0.25, -4, 1.4, 0.0, 0.2))
ev.append(('clock.mp3', S['espera']['t0'] + 0.05, -13, min(4.0, S['espera']['t1'] - S['espera']['t0'] - 0.1), 0.0, 0.3))
ev.append(('stamp.mp3', K('regano', 'regano') + 0.15, -5, 0.6, 0.0, 0.15))
ev.append(('siren.mp3', K('final', 'sirena') - 0.1, -19, END - K('final', 'sirena') + 0.1, 0.8, 0.6))
fin = os.path.join(V, 'final.mp4'); out = os.path.join(V, 'final_sfx.mp4')
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', fin]
for e in ev: cmd += ['-i', os.path.join(D, e[0])]
fc = []
for i, (f, t, g, d, off, fo) in enumerate(ev):
    fc.append(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={off:.3f}:{off + d:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0, d - fo):.3f}:d={fo:.3f},volume={g}dB,adelay={int(t * 1000)}|{int(t * 1000)}[e{i}]')
fc.append('[0:a]' + ''.join(f'[e{i}]' for i in range(len(ev))) + f'amix=inputs={len(ev) + 1}:normalize=0:duration=first,alimiter=limit=0.84:attack=2:release=50:level=false[a]')
cmd += ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True); print('->', out, len(ev), 'effects')
