#!/bin/bash
# una foto por momento, mostrando errores.  prueba.sh salida.png t1,t2 columnas
node dibuja.mjs foto "$@" 2>&1 | cut -c1-260 | grep -E "Error|fotos|anonymous>:[0-9]+:[0-9]+\)" | head -12
