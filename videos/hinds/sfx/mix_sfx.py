# Real sound effects (CC0, freesound) on top of final.mp4 -> final_sfx.mp4. Usage: python3 videos/hinds/sfx/mix_sfx.py
# padlock 662385, door 734707, coins 756382, gasp 264376, run 475499, knock 629987, bang 383761, siren 819894, plane 789390, press 846530, paper 560352
import os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D)
ev = [  # file, start, gain dB, duration, offset, fade out
 ('run.mp3', 1.85, -12, 0.7, 0.3, 0.2), ('knock.mp3', 3.70, 2, 0.5, 0.0, 0.1), ('coins.mp3', 10.6, -10, 1.6, 0.55, 0.5), ('run.mp3', 11.4, -13, 1.2, 0.3, 0.2),
 ('siren.mp3', 12.65, -4, 1.5, 0.0, 0.5), ('door.mp3', 15.45, -10, 1.3, 0.2, 0.5), ('door.mp3', 28.6, -18, 0.8, 0.2, 0.3),
 *[('padlock.mp3', 30.75 + k * 0.32, -8, 0.3, 0.28, 0.08) for k in range(4)], ('run.mp3', 30.9, -12, 1.35, 0.3, 0.2), ('siren.mp3', 34.5, -4, 1.5, 0.0, 0.5),
 ('stamp.mp3', 39.55, -7, 0.6, 0.0, 0.15), ('padlock.mp3', 43.95, -4, 0.6, 0.28, 0.2), ('door.mp3', 45.35, -8, 1.5, 0.2, 0.6), ('padlock.mp3', 46.2, -3, 0.5, 0.28, 0.2), ('bang.mp3', 46.5, -10, 2.0, 0.6, 0.6),
 ('clock.mp3', 48.7, -8, 1.2, 0.0, 0.2), ('plane.mp3', 49.95, -20, 1.7, 0.0, 0.4), ('siren.mp3', 50.1, -7, 1.4, 0.0, 0.5), ('run.mp3', 53.0, -12, 1.4, 0.3, 0.2), ('siren.mp3', 58.95, -5, 1.4, 0.0, 0.5),
 ('paper.mp3', 62.6, -10, 1.8, 0.5, 0.4), ('clock.mp3', 65.6, -8, 0.95, 0.0, 0.2), ('knock.mp3', 68.73, 2, 0.5, 0.0, 0.1), ('stamp.mp3', 68.95, -7, 0.6, 0.0, 0.15), ('door.mp3', 69.75, -16, 1.2, 0.2, 0.5),
 ('press.mp3', 72.4, -20, 2.5, 60.0, 0.5), ('paper.mp3', 75.7, -8, 0.6, 0.5, 0.2), ('stamp.mp3', 76.5, -7, 0.6, 0.0, 0.15), ('knock.mp3', 79.98, 2, 0.5, 0.0, 0.1), ('stamp.mp3', 80.25, -7, 0.6, 0.0, 0.15), ('gasp.mp3', 80.4, -11, 1.4, 0.0, 0.6)]
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(V, 'final.mp4')]
for e in ev: cmd += ['-i', os.path.join(D, e[0])]
fc = [f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={o:.3f}:{o + d:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={d - fo:.3f}:d={fo:.3f},volume={g}dB,adelay={int(t * 1000)}|{int(t * 1000)}[e{i}]' for i, (f, t, g, d, o, fo) in enumerate(ev)]
fc.append('[0:a]' + ''.join(f'[e{i}]' for i in range(len(ev))) + f'amix=inputs={len(ev) + 1}:normalize=0:duration=first,alimiter=limit=0.84:attack=2:release=50:level=false[a]')
out = os.path.join(V, 'final_sfx.mp4')
subprocess.run(cmd + ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True); print('->', out, len(ev), 'effects')
