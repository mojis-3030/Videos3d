#!/bin/bash
# dibuja lo que falte, mezcla y comprueba el resultado
set -e; cd "$(dirname "$0")"; while pgrep -f "^node dibuja.mjs video" >/dev/null; do sleep 3; done
node dibuja.mjs video | tail -1; node sonidos.mjs; (cd ../.. && node core/mix.ts videos/loteria videos/loteria/render/silent.mp4 --music -4)
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,nb_read_frames,duration -of csv final.mp4
ffmpeg -hide_banner -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
mkdir -p rev; ffmpeg -y -v error -i final.mp4 -vf "fps=2,scale=230:-1,tile=11x7:padding=3" rev/h%d.png; ffmpeg -hide_banner -i final.mp4 -vf "blackdetect=d=0.03:pix_th=0.05,freezedetect=n=0.0005:d=0.7" -an -f null - 2>&1 | grep -E "black_start|freeze_start" || echo "sin cuadros negros ni congelados"
