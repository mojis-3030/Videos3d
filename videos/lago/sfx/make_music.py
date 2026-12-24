# Soundtrack: "uncertainty" (freesound 774883) and a hopeful orchestral ending (789402), both CC0, + the synthesized effects -> own-music.wav
import os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D); END = 80.8
P = [('incert.mp3', 0, 3.0, 67.6, 6), ('final_789402.mp3', 66.7, 73.0, END - 66.7, 4)]
cmd = ['ffmpeg', '-y', '-loglevel', 'error']; fc = []
for i, (f, t, o, d, g) in enumerate(P):
    cmd += ['-ss', str(o), '-t', str(d), '-i', os.path.join(D, f)]
    fc.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d={0.05 if i == 0 else 0.7},afade=t=out:st={d - 1.3}:d=1.3,volume={g}dB,adelay={int(t * 1000)}|{int(t * 1000)}[p{i}]')
cmd += ['-i', os.path.join(D, 'stem.wav')]; fc.append(f'[{len(P)}:a]aresample=48000,volume=0.8[s]')
fc.append(''.join(f'[p{i}]' for i in range(len(P))) + f'amix=inputs={len(P)}:normalize=0:duration=longest,dynaudnorm=f=600:g=31:m=4[m];[m][s]amix=inputs=2:normalize=0:duration=longest,atrim=0:{END},alimiter=limit=0.95[o]')
subprocess.run(cmd + ['-filter_complex', ';'.join(fc), '-map', '[o]', os.path.join(V, 'own-music.wav')], check=True)
