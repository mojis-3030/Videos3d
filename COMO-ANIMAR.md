# Cómo se hace cada animación (el método que ya funciona)

Léelo con `NOTAS-CLAUDE.md`. Es el camino de los últimos videos: caballo, caja, isla, fuga, yipeta y doctor. Manda sobre `prompts/production.md` cuando no coincidan.

## Reglas de la persona
- **Todo en 2D por defecto** (videos explicativos). 3D solo en ocasiones especiales, si la escena lo necesita: ver «POR DEFECTO, TODO EN 2D» en `NOTAS-CLAUDE.md`.
- Manda **solo un audio**. Con eso basta: no pidas nada más, no preguntes el estilo.
- **Gastar poco crédito:** pocos mensajes, cortos, solo lo importante. Nada de explicaciones técnicas.
- Mientras se dibuja: manda **el cuadro con el porcentaje** (`core/avance.py`) hacia el 35 % y el 70 %, y unas pocas fotos de prueba antes de empezar. Y ya.
- Antes del dibujo final revisan **dos agentes** (un inspector de fotogramas y un director exigente), una ronda, dos como máximo. La persona lo pidió.
- Se dibuja con todos los núcleos y **cada escena en su propio archivo**, para poder rehacer una sola.
- Al terminar: video y storyboard por `SendUserFile`, y se sube a GitHub **sin el MP4**. Lo que está a medias no se sube, aunque lo pida un aviso automático.
- Sin música: solo sonidos reales CC0 de freesound. La voz, un 8 % más rápida.
- Personajes adultos. Caras inventadas; si la persona real vive, ningún parecido (o silueta sin cara).
- Lo dudoso se ve como duda («según él», contorno vacío). Ninguna imagen adelanta una respuesta antes que la voz.
- El gancho pasa algo antes de 0,7 s. La cámara nunca se queda quieta y cambia cada 1 a 3 s. El último cuadro es igual al primero (bucle).
- **La cámara vuela casi sin cortes** (acercarse, alejarse, girar, atravesar cosas) y **nada aburrido: en cada frase pasa algo nuevo**. Siempre. Base: `videos/escorpion/`; reglas en `NOTAS-CLAUDE.md`.
- Cada video deja apuntado lo que funcionó y lo que falló, para que el siguiente enganche más.

## Pasos
1. **Guion:** busca con `list_sessions` el chat de guiones, y en `list_events` el guion, el gancho elegido, las escenas y los datos con dudas. Lo elegido allí manda.
2. **Preparar:** `(cd styles/3d && npm install)`, `(cd styles/flat2d && npm install)`, `git checkout -- styles/*/package-lock.json`. Crea `videos/<tema>/` y guarda el audio en `original/audio-1x.mp3` y `audio.mp3`.
3. **Transcribir:** `.venv/bin/python core/transcribe.py videos/<tema> --model small`. Corrige a mano `words.json` contra el guion.
4. **Copiar la base** del último video (`videos/doctor/`): `dibuja.mjs`, `prueba.sh`, `cortes.py`, `hacer.sh`, `sonidos.mjs`, `assets/`. En `dibuja.mjs` cambia `{fin:…}` (final en segundos del audio original) y añade el `escenas.ts` anterior a la lista si quieres reutilizar sus escenarios. En `hacer.sh` cambia el nombre de la carpeta. `scenes.json`: `duration` = fin / 1,08.
5. **Escenarios 3D** nuevos en `escenas.ts` (`reg.<nombre>`), y una foto de cada uno antes de seguir.
6. **Tomas** en `visuals.ts`: conserva la cabecera (ayudantes `pie`, `frente`, `busto`, `cara`…) y la parte final (subtítulos y cartel), y cambia el elenco y `SHOTS`: `[inicio, fin, (c, t) => …, desenfoque?]`, en tiempos del audio original. Después, `python3 cortes.py`.
7. **Fotos:** `FD=g0 ./prueba.sh w0.png t1,t2,… 7`. Para ir en paralelo, cada tanda con su `FD`. Mira el inicio y el final de todas las tomas y corrige.
8. **Sonido:** acelera la voz (`rubberband=tempo=1.08:pitch=1:pitchq=quality`) y escribe los eventos toma por toma en `sonidos.mjs`. Los archivos van en `sfx/raw/`, con su origen en `sfx/fuentes.txt`. Si sale `NaN`, falta un archivo.
9. **Dibujar:** `nohup node dibuja.mjs video > render.log &` y luego `./hacer.sh` en segundo plano: espera, mezcla y comprueba. Para rehacer una toma, borra su `render/p….mp4` y vuelve a lanzar `hacer.sh`. Tarda unos 15 a 25 minutos.
10. **Comprobar y entregar:** número de fotogramas, -14 LUFS, sin cuadros negros ni congelados, transcripción de la mezcla y storyboard numerado. Comprime a MP4, manda, apunta lo aprendido en `NOTAS-CLAUDE.md` y sube.
