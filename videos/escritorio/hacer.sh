#!/bin/bash
# junta todo: montaje en 4 partes a la vez, sonido, mezcla y comprobaciones.  PY = python con bpy/opencv/OpenEXR
set -e; cd "$(dirname "$0")"; PY=${PY:-python3}; $PY sonidos.py; mkdir -p render/partes; N=$(ls render/pan/*.jpg | wc -l); K=60; $PY montaje.py medias; echo > render/lista.txt; L=""
for ((i=0;i<N;i+=K)); do e=$((i+K<N?i+K:N)); f=$(printf 'render/partes/p%05d_%05d.mp4' $i $e); echo "file '${f#render/}'" >> render/lista.txt; [ -f $f ] || L="$L$i $e $f\n"; done
printf "%b" "$L" | xargs -r -P 4 -L 1 $PY montaje.py parte
ffmpeg -y -v error -f concat -safe 0 -i render/lista.txt -c copy render/mudo.mp4
# mezcla propia (voz + efectos + música) a -14 LUFS en dos pasadas
M=$(ffmpeg -hide_banner -i mezcla.wav -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | tail -12); g(){ echo "$M" | grep "\"$1\"" | cut -d'"' -f4; }
ffmpeg -y -v error -i render/mudo.mp4 -i mezcla.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" -c:a aac -b:a 256k -shortest -movflags +faststart final.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv final.mp4; ffmpeg -hide_banner -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
ffmpeg -hide_banner -i final.mp4 -vf "blackdetect=d=0.05:pix_th=0.03,freezedetect=n=0.0003:d=0.7" -an -f null - 2>&1 | grep -E "black_start|freeze_start" || echo "sin cuadros negros ni congelados"
mkdir -p rev; ffmpeg -y -v error -i final.mp4 -vf "fps=2,scale=190:-1,tile=10x6:padding=3" rev/h%d.png
