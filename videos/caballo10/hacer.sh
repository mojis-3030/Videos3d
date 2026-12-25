#!/bin/bash
# dibuja lo que falte, mezcla y comprueba
set -e; cd "$(dirname "$0")"; python3 cambia.py; node dibuja.mjs video; node sonidos.mjs; (cd ../.. && node core/mix.ts videos/caballo10 videos/caballo10/render/silent.mp4 --music -5)
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,nb_read_frames,duration -of csv final.mp4
ffmpeg -hide_banner -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
mkdir -p rev; ffmpeg -y -v error -i final.mp4 -vf "fps=3,scale=380:-1,tile=6x5:padding=4" -frames:v 1 rev/hoja.png
for t in 0 0.5 1.9 3.2 3.8 4.8 5.2 7.3 9.2 9.7; do ffmpeg -y -v error -ss $t -i final.mp4 -frames:v 1 rev/f_$t.png & done; wait
