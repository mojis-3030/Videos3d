# Real sound effects (CC0, freesound) on top of final.mp4 -> final_sfx.mp4
# biplane 648720, boom 879283, bells 878025, cheer 264377, nail 850175, lever 877303, steam 387871, hum 883849, airraid 382611, run 475499, paper 560352, press 846530
import os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D)
ev = [('nail.mp3', 1.65, 0, 1.2, 0.0, 0.2), ('biplane.mp3', 4.15, -11, 1.9, 2.8, 0.4), ('boom.mp3', 7.4, -17, 0.8, 0.0, 0.4), ('paper.mp3', 9.6, -13, 0.9, 0.5, 0.3), ('steam.mp3', 10.6, -5, 4.3, 12.0, 0.8), ('lever.mp3', 18.0, 4, 1.0, 0.4, 0.3),
 ('airraid.mp3', 23.3, -21, 6.0, 0.8, 1.5), ('biplane.mp3', 25.05, -10, 2.2, 3.4, 0.5), ('boom.mp3', 26.45, -9, 2.0, 0.0, 0.8), ('boom.mp3', 26.85, -12, 1.8, 0.0, 0.8), ('run.mp3', 27.1, -14, 2.0, 0.3, 0.4), ('boom.mp3', 27.95, -10, 2.4, 0.0, 1.0),
 ('biplane.mp3', 31.6, -17, 5.2, 1.0, 1.0), ('hum.mp3', 51.2, -22, 2.8, 0.0, 0.6), ('steam.mp3', 54.3, -9, 1.7, 13.0, 0.5), ('nail.mp3', 59.0, -3, 2.8, 0.0, 0.3), ('bells.mp3', 61.95, 8, 4.6, 6.55, 1.4), ('cheer.mp3', 62.6, -16, 2.6, 0.0, 1.4), ('paper.mp3', 63.6, -14, 1.6, 0.5, 0.4),
 ('press.mp3', 66.7, -21, 1.6, 60.0, 0.5), ('lever.mp3', 79.36, 12, 0.7, 0.3, 0.2), ('hum.mp3', 79.5, -15, 3.2, 0.0, 1.4), ('cheer.mp3', 85.3, -24, 2.5, 2.0, 1.2)]
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(V, 'final.mp4')]
for e in ev: cmd += ['-i', os.path.join(D, e[0])]
fc = [f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={o:.3f}:{o + d:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={d - fo:.3f}:d={fo:.3f},volume={g}dB,adelay={int(t * 1000)}|{int(t * 1000)}[e{i}]' for i, (f, t, g, d, o, fo) in enumerate(ev)]
fc.append('[0:a]' + ''.join(f'[e{i}]' for i in range(len(ev))) + f'amix=inputs={len(ev) + 1}:normalize=0:duration=first,alimiter=limit=0.84:attack=2:release=50:level=false[a]')
out = os.path.join(V, 'final_sfx.mp4'); subprocess.run(cmd + ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True); print('->', out, len(ev), 'effects')
