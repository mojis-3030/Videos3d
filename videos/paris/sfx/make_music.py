# Suspense/wonder soundtrack from three CC0 tracks (freesound 881073, 789397, 789402) + the synthesized effects -> own-music.wav
import os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D); END = 87.93
P = [('cuento_881073.mp3', 0, 6.0, 21.6, 3), ('oscuro_789397.mp3', 20.4, 128.0, 18.4, 0), ('cuento_881073.mp3', 37.4, 62.0, 22.6, 2), ('oscuro_789397.mp3', 58.6, 95.0, 4.0, 3), ('final_789402.mp3', 61.9, 219.8, END - 61.9, 5)]
cmd = ['ffmpeg', '-y', '-loglevel', 'error']; fc = []
for i, (f, t, o, d, g) in enumerate(P):
    cmd += ['-ss', str(o), '-t', str(d), '-i', os.path.join(D, f)]; fo = 1.6 if i < 4 else 1.2
    fc.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d={0.05 if i == 0 else 0.9},afade=t=out:st={d - fo}:d={fo},volume={g}dB,adelay={int(t * 1000)}|{int(t * 1000)}[p{i}]')
cmd += ['-i', os.path.join(D, 'stem.wav')]; fc.append(f'[{len(P)}:a]aresample=48000,volume=0.75[s]')
fc.append(''.join(f'[p{i}]' for i in range(len(P))) + f'amix=inputs={len(P)}:normalize=0:duration=longest,dynaudnorm=f=600:g=31:m=3[m];[m][s]amix=inputs=2:normalize=0:duration=longest,atrim=0:{END},alimiter=limit=0.95[o]')
subprocess.run(cmd + ['-filter_complex', ';'.join(fc), '-map', '[o]', os.path.join(V, 'own-music.wav')], check=True)
