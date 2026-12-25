#!/usr/bin/env python3
"""Cuadro de avance de un video: porcentaje, barra y las 3 últimas escenas dibujadas.
   uso: python3 core/avance.py videos/<tema> [porcentaje]   (con porcentaje, espera hasta llegar a él)
   escribe videos/<tema>/rev/avance.png y muestra el porcentaje"""
import glob, json, math, os, re, subprocess, sys, time
d = sys.argv[1]; meta = float(sys.argv[2]) if len(sys.argv) > 2 else 0
e = json.load(open(f'{d}/scenes.json')); total = round(e['duration'] * e['fps'])
def lee():
    p = [(f, *map(int, re.findall(r'p(\d+)_(\d+)\.mp4$', f)[0])) for f in glob.glob(f'{d}/render/p*_*.mp4') if re.search(r'p\d+_\d+\.mp4$', f)]
    return p, 100 * sum(b - a for _, a, b in p) / total
p, k = lee(); t0 = time.time()
while k < meta and time.time() - t0 < 7000: time.sleep(5); p, k = lee()
k = min(100, math.floor(k)); u = sorted(sorted(p, key=lambda x: os.path.getmtime(x[0]))[-3:], key=lambda x: x[1]); os.makedirs(f'{d}/rev', exist_ok=True)
ent, fil = [], ''
for i, (f, a, b) in enumerate(u):
    ent += ['-ss', f'{(b - a) / 2 / e["fps"]:.2f}', '-i', f]; fil += f'[{i}:v]trim=end_frame=1,scale=340:-1,setpts=0[s{i}];'
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; n = len(u)
fil += f"color=0x14181f:s=1080x860:d=1:r=1[b0];" + ''.join(f'[b{i}][s{i}]overlay={15 + i * 355}:240[b{i + 1}];' for i in range(n))
fil += f"[b{n}]drawtext=fontfile={B}:expansion=none:text='{k} %':x=30:y=30:fontsize=110:fontcolor=0xffd23a,drawbox=30:165:1020:44:0x39414d:fill" + (f",drawbox=30:165:{max(8, int(10.2 * k))}:44:0xffd23a:fill" if k else '')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *ent, '-filter_complex', fil, '-frames:v', '1', f'{d}/rev/avance.png'], check=True); print(k)
