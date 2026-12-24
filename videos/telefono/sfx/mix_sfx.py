# Lays the synthesised effects (sfx.wav) on top of final.mp4 -> final_sfx.mp4
import os, subprocess
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.dirname(D); out = os.path.join(V, 'final_sfx.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(V, 'final.mp4'), '-i', os.path.join(D, 'sfx.wav'), '-filter_complex', '[1:a]volume=-3dB[e];[0:a]aresample=48000[v];[v][e]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:attack=2:release=50:level=false[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], check=True); print('->', out)
