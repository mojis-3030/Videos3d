#!/bin/bash
# espera el dibujo, completa lo que falte, mezcla (voz + efectos + música propia) a -14 LUFS y comprueba.  PY = python con numpy
set -e; cd "$(dirname "$0")"; while pgrep -f "^node dibuja.mjs video" >/dev/null; do sleep 2; done
node dibuja.mjs video | tail -1; ${PY:-python3} sonidos.py
M=$(ffmpeg -hide_banner -i mezcla.wav -af loudnorm=I=-15:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | tail -12); g(){ echo "$M" | grep "\"$1\"" | cut -d'"' -f4; }
ffmpeg -y -v error -i render/silent.mp4 -i mezcla.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-15:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.84:attack=5:release=120:level=disabled,aresample=48000" -c:a aac -b:a 256k -shortest -movflags +faststart final.mp4
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,nb_read_frames,duration -of csv final.mp4; ffmpeg -hide_banner -i final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
ffmpeg -hide_banner -i final.mp4 -vf "blackdetect=d=0.03:pix_th=0.05,freezedetect=n=0.0005:d=0.7" -an -f null - 2>&1 | grep -E "black_start|freeze_start" || echo "sin cuadros negros ni congelados"
