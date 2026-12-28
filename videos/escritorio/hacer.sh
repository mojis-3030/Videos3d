#!/bin/bash
# junta todo: montaje en 4 partes a la vez, sonido, mezcla y comprobaciones.  PY = python con bpy/opencv/OpenEXR
set -e; cd "$(dirname "$0")"; PY=${PY:-python3}; $PY sonidos.py; mkdir -p render/partes; N=$(ls render/pan/*.jpg | wc -l); K=60; $PY montaje.py medias; echo > render/lista.txt; L=""
for ((i=0;i<N;i+=K)); do e=$((i+K<N?i+K:N)); f=$(printf 'render/partes/p%05d_%05d.mp4' $i $e); echo "file '${f#render/}'" >> render/lista.txt; [ -f $f ] || L="$L$i $e $f\n"; done
printf "$L" | xargs -P 4 -L 1 $PY montaje.py parte
ffmpeg -y -v error -f concat -safe 0 -i render/lista.txt -c copy render/mudo.mp4
[ -f original/voz.wav ] && ffmpeg -y -v error -i original/voz.wav -af "apad=whole_dur=$($PY -c 'from comun import DUR;print(DUR)')" audio.wav
(cd ../..; node core/mix.ts videos/escritorio videos/escritorio/render/mudo.mp4 --music -2)
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv final.mp4; ffmpeg -hide_banner -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
ffmpeg -hide_banner -i final.mp4 -vf "blackdetect=d=0.05:pix_th=0.03,freezedetect=n=0.0003:d=0.7" -an -f null - 2>&1 | grep -E "black_start|freeze_start" || echo "sin cuadros negros ni congelados"
mkdir -p rev; ffmpeg -y -v error -i final.mp4 -vf "fps=2,scale=190:-1,tile=10x6:padding=3" rev/h%d.png
