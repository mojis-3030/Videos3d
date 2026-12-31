# storyboard numerado: un cuadro por toma (a mitad de la toma)
import json,subprocess,os,shutil
from concurrent.futures import ThreadPoolExecutor
c=json.load(open('cortes.json'));d=json.load(open('scenes.json'))['duration'];import numpy as np;R=json.load(open('ritmo.json'));c=[float(np.interp(x,[k[0] for k in R],[k[1] for k in R])) for x in c]+[d];os.makedirs('rev/sb',exist_ok=True)
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def f(i): t=c[i]+(c[i+1]-c[i])*.62; subprocess.run(['ffmpeg','-y','-v','error','-ss',f'{t:.2f}','-i','final.mp4','-frames:v','1','-vf',f"scale=216:-1,drawtext=fontfile={F}:text='{i+1}':x=8:y=8:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.8:boxborderw=7",f'rev/sb/{i:03d}.png'],check=True)
list(ThreadPoolExecutor(4).map(f,range(len(c)-1)));n=len(c)-1
subprocess.run(['ffmpeg','-y','-v','error','-i','rev/sb/%03d.png','-vf',f'tile=9x{-(-n//9)}:padding=5','-frames:v','1','storyboard.png'],check=True);shutil.rmtree('rev/sb');print(n)
