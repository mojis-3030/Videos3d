#!/bin/bash
# joins kit.src.txt + sets.src.txt + font.txt into world3d.ts
cd "$(dirname "$0")"; python3 - <<'P'
import re,json
w=json.load(open('words.json'))['words']
T="1.60 4.22 6.30 8.18 11.52 13.54 14.20 17.76 19.56 22.18 26.30 29.04 30.70 33.36 36.70 37.72 42.68 44.58 47.50 48.54 52.10 54.88 56.88 59.34 62.76 65.10 68.40 72.68 75.58 79.92 81.52 85.32 87.58 91.52 92.14 94.60 96.94 99.24 100.90 102.24 105.28 106.14 109.22 111.98 113.38 114.94 115.42 115.70 119.14 119.64 120.38 122.02 127.30 128.48 129.34 133.18 134.62 136.14 139.10".split()
ks=[min(range(len(w)),key=lambda i:abs(w[i]['t0']-float(t))) for t in T]
s=(open('kit.src.txt').read()+open('sets.src.txt').read()).replace('@@KEYS@@',', '.join(map(str,ks))).replace('@@FONT@@',open('font.txt').read())
open('world3d.ts','w').write(s)
P
