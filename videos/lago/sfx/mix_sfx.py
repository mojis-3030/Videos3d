# Real sound effects (CC0, freesound) on top of final.mp4 -> final_sfx.mp4
# splash 442773, drill 127538, birds 626574, switch 688743, creak 878048, lift 623734, bell 868263, waterfall 530169, tree 869103, drain 621964, cheer 264377, run 475499
import os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D)
ev = [('birds.mp3', 0.0, 22, 4.6, 5.0, 1.0), ('creak.mp3', 3.8, -13, 2.4, 1.0, 0.6), ('drain.mp3', 4.7, 3, 1.8, 0.0, 0.5), ('birds.mp3', 6.4, 22, 2.8, 20.0, 0.5), ('waterfall.mp3', 10.7, -16, 1.8, 0.0, 0.5),
 ('drill.mp3', 14.6, -9, 2.4, 1.0, 0.1), ('creak.mp3', 17.1, -4, 0.9, 2.4, 0.2), ('creak.mp3', 18.1, -3, 2.0, 1.6, 0.4), ('run.mp3', 19.95, -10, 1.9, 0.3, 0.3), ('splash.mp3', 21.9, -16, 0.6, 0.0, 0.3), ('drill.mp3', 22.3, -18, 2.6, 1.0, 0.5), ('lift.mp3', 27.9, -14, 3.3, 0.0, 0.6),
 ('waterfall.mp3', 31.9, -13, 1.2, 2.0, 0.3), ('drain.mp3', 32.9, 4, 4.2, 2.0, 0.6), ('waterfall.mp3', 37.4, -17, 3.7, 4.0, 0.5), ('creak.mp3', 41.3, -4, 1.9, 1.4, 0.4), ('waterfall.mp3', 41.2, -14, 7.5, 1.0, 0.7), ('splash.mp3', 42.8, -5, 1.5, 0.0, 0.5), ('splash.mp3', 44.4, -9, 1.2, 0.0, 0.4), ('tree.mp3', 46.35, 2, 1.5, 6.3, 0.4),
 ('waterfall.mp3', 48.9, -17, 3.4, 3.0, 0.5), ('waterfall.mp3', 54.9, -19, 3.0, 1.0, 0.8), ('switch.mp3', 58.25, 14, 0.5, 0.0, 0.2), ('switch.mp3', 58.95, 14, 0.5, 0.0, 0.2), *[('switch.mp3', 60.7 + k * 0.34, 14, 0.3, 0.0, 0.1) for k in range(3)], ('bell.mp3', 62.0, -4, 1.6, 0.0, 0.5), ('run.mp3', 62.8, -9, 0.9, 0.3, 0.2), ('waterfall.mp3', 62.6, -15, 1.1, 1.0, 0.3),
 ('drain.mp3', 63.7, 2, 1.3, 0.0, 0.4), ('lift.mp3', 66.9, -7, 1.5, 8.0, 0.3), ('cheer.mp3', 68.9, -15, 3.1, 0.0, 1.2), ('waterfall.mp3', 72.1, -20, 1.8, 0.0, 0.6), *[('splash.mp3', 75.2 + k * 0.2, -11 - (k % 3) * 2, 0.7, 0.0, 0.3) for k in range(9)], ('birds.mp3', 77.8, 22, 3.0, 40.0, 1.0)]
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(V, 'final.mp4')]
for e in ev: cmd += ['-i', os.path.join(D, e[0])]
fc = [f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={o:.3f}:{o + d:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={d - fo:.3f}:d={fo:.3f},volume={g}dB,adelay={int(t * 1000)}|{int(t * 1000)}[e{i}]' for i, (f, t, g, d, o, fo) in enumerate(ev)]
fc.append('[0:a]' + ''.join(f'[e{i}]' for i in range(len(ev))) + f'amix=inputs={len(ev) + 1}:normalize=0:duration=first,alimiter=limit=0.84:attack=2:release=50:level=false[a]')
out = os.path.join(V, 'final_sfx.mp4'); subprocess.run(cmd + ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True); print('->', out, len(ev), 'effects')
