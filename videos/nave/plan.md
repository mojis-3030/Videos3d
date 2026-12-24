# La nave a un día de luz (Voyager 1): plan
Guion, gancho e imágenes: del chat «Guiones para mis videos». Gancho elegido: «el mensaje que llega mañana».
- 0 a 3 s: un teléfono envía «hola». 3 a 6 s: el rayo cruza los planetas con un reloj de 24 h. 6 a 9 s: llega a la nave.
- El rayo de luz une las escenas. Final: el teléfono vuelve a quedar vacío, como en el primer cuadro.
- Cuidado con los datos: nunca «desapareció» (mantuvo una señal vacía); los planetas no están a escala (se avisa en pantalla); la nota de 1981 es una representación.
- La persona pidió la voz un poco más rápida: `audio.mp3` va a 1,08; `audio-original.mp3` es el que mandó. Las tomas y los sonidos están escritos en el tiempo original (VEL = 1.08).
- La persona pidió planetas y escenarios más reales: `real.ts`.
Sin música, solo sonidos. Orden: `node dibuja.mjs video`, `node sonidos.mjs`, `node core/mix.ts videos/nave videos/nave/render/silent.mp4 --music -10`.
