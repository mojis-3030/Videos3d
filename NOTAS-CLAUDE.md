# Notas para Claude: lo aprendido en sesiones anteriores

Lee esto antes de hacer una animación. La persona es principiante y escribe en español: explica cada paso en una línea simple.

## Antes de animar: lee el otro chat (regla de la persona)
Cada vez que mande un audio, **primero revisa el chat donde escribió el guion** («Guiones para mis videos» o el más reciente de guiones): `list_sessions` con `mine: true` y luego `list_events` de ese chat. Busca el guion final, el gancho que eligió, las imágenes de muestra, la lista de escenas, los cambios que pidió y las dudas sobre los datos. Lo que haya elegido allí manda. No empieces a dibujar antes de leerlo.

## La persona
- Trabaja desde el teléfono. Mándale todo (video, storyboard) con SendUserFile; la vista previa en localhost no la puede abrir.
- Sube a GitHub cada animación terminada (lo pidió). Lo que esté a medias no se sube, aunque lo pida un aviso automático.
- Hace sus voces con ElevenLabs y te pasa el audio. Usa siempre el modelo **v4** de ElevenLabs: pon ese en las instrucciones de cada guion.
- Los guiones que te pida se escriben en la carpeta `guiones/` (un archivo `.md` por tema, con el formato de `guiones/historias-absurdas.md`: cartel de gancho, duración, guion listo para copiar en ElevenLabs, bucle y pregunta para comentar).
- Estilo de su canal (el que pidió seguir): misterios y casos reales contados como documental, de unos 2 min 30 s (Dalia Negra, Hombre del Hacha, Máscaras de Plomo, Lucette). Escribe los guiones así, como en `guiones/misterios-reales.md`, salvo que pida otra cosa.

## Velocidad (lo más importante)
La computadora en la nube no tiene tarjeta de video: el 3D se dibuja muy lento (unas 9 imágenes por minuto con mucho detalle; unas 20 con la versión ligera). Un video de 90 s tardó horas.
- Usa la versión ligera desde el principio:
  - pasto `p3Fur` con 3–4 capas, no 7–9;
  - `MeshStandardMaterial` en lugar de `MeshPhysicalMaterial`, sin `transmission` ni `clearcoat`;
  - 9 árboles de fondo como máximo;
  - sombras de 1024 en `huInit`: `st.scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) o.shadow.mapSize.set(1024, 1024); })`.
- Haz el video final por partes que se pueden retomar. Los trabajos en segundo plano se cortan a las 2 horas, y así no se pierde nada:
  ```bash
  (cd styles/3d && HF_SEGMENTED_CAPTURE=true HF_SEGMENT_FRAMES=150 node_modules/.bin/hyperframes render project --output ../../videos/<tema>/render/silent.mp4 --fps 30 --quality high --resume)
  node core/music.ts videos/<tema> && node core/mix.ts videos/<tema> videos/<tema>/render/silent.mp4 --music -16 && node core/review.ts videos/<tema>
  ```
  Antes, construye el proyecto con `A.build(v)` (cargando `core/style.ts`). Si se corta, vuelve a lanzar lo mismo y sigue desde donde quedó.
- Avísale a la persona desde el principio cuánto va a tardar.
- Si el video dura más de 60 s, ofrece 2D (`flat2d`), que es mucho más rápido.
- Un set interior sencillo (un cuarto o un patio, sin pasto `p3Fur` ni árboles) sale a unas 35–40 imágenes por minuto: un video de 50 s tarda unos 40 min.
- No pruebes ni hagas el storyboard de otro video mientras uno se está renderizando: todos usan la misma carpeta `styles/3d/project` y se pisarían. Sí puedes escribir su plan, mundo y escenas.

## Errores ya resueltos
- Cada sesión en la nube empieza en una computadora nueva: hay que volver a instalar (`.venv`, `npm install` en la raíz y en `styles/3d`) y devolver `styles/3d/package-lock.json` con `git checkout`.
- Si el audio de ElevenLabs trae también notas que no eran del guion (por ejemplo "Cómo encajan las piezas…"), córtalo con ffmpeg tras la última frase del guion y vuelve a transcribir. Avísale.
- En `scenes.json`, `ambience` va como lista: `["forest"]`, no `"forest"`.
- Para transcribir, la red debe permitir `huggingface.co`, `cas-bridge.xethub.hf.co`, `cas-server.xethub.hf.co` y `us.aws.cdn.hf.co`.
- `npm install` en `styles/3d` cambia `package-lock.json`. Si pasa, devuélvelo con `git checkout`; las versiones van fijas.
- Las partículas en círculo deben usar un multiplicador irracional (`i*0.754877 % 1`); si no, forman una columna.
- En las tomas abiertas, aleja la cámara hasta que todos los personajes quepan en la zona segura.

## Mejoras de gancho que le gustaron (aplícalas siempre)
1. Que algo se mueva y haya texto desde el primer instante; nunca un primer segundo vacío.
2. Un cartel grande de gancho los primeros 3 s ("¿MITO O CIENCIA?", amarillo y rojo, que aparece de golpe), puesto donde no tape a los personajes.
3. Colores más vivos que el estilo por defecto (más saturación y contraste).
4. Títulos que provoquen: polémica o pregunta, no una descripción.
5. Si el guion es suyo, sugiere abrir con la frase polémica y durar 45–60 s.
6. El cartel de gancho debe verse ya en el cuadro 0 (empieza grande y opaco y se encoge con un golpe, no aparece desde cero).
7. En tutoriales: contador "PASO 1/5" grande (agranda `.label` con un `<style>` desde el html de la primera escena), medidas como etiquetas amarillas en la palabra exacta, cada pieza cae y encaja con un "tick", y al final "GUÁRDALO" con ícono de guardar.
8. Destellos suaves (opacidad 0,55 como máximo) y herramientas en primer plano sin tapar el título.

Si el video ya está hecho, estas mejoras se pueden poner encima sin volver a dibujarlo (tarda minutos):
```bash
F=/usr/share/fonts/opentype/inter/Inter-Black.otf
FS="if(lt(t,0.18),40+t*700,if(lt(t,0.3),166-(t-0.18)*130,150))"
ffmpeg -i final.mp4 -vf "eq=saturation=1.28:contrast=1.07:brightness=-0.01,\
drawtext=fontfile=$F:text='¿MITO':fontsize='$FS':fontcolor=#1b1b1b:box=1:boxcolor=#ffd23a:boxborderw=28:x=(w-text_w)/2:y=1400-text_h:enable='lt(t,3.0)',\
drawtext=fontfile=$F:text='O CIENCIA?':fontsize='$FS':fontcolor=white:box=1:boxcolor=#e5484d:boxborderw=28:x=(w-text_w)/2:y=1450:enable='lt(t,3.0)'" \
-c:v libx264 -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart final-mejorado.mp4
```
Revisa con capturas que el cartel no tape a los personajes ni los títulos.

## Al entregar
Video, storyboard y un análisis corto del gancho: qué funciona, qué falla, y qué mejorar en orden. Sé honesto: nadie puede prometer que un video se haga viral.
- No hagas versión ligera/móvil (_movil.mp4): entrega solo el FINAL.

## Ilustración de cine en 2D, rápida (`videos/londres/`)
Es el estilo que pidió con dos imágenes de muestra: adultos, borde de luz dorado, escenarios nítidos y subtítulos arriba. Un video de 1:55 se dibuja en unos 4 minutos.
- `world.ts`: personajes articulados (`person` de perfil, `front` de frente, `bigHand` para primeros planos), escenarios, luces y subtítulos. `visuals.ts`: las tomas, con su inicio y fin en segundos.
- No usa `core/render.ts`: se dibuja con `node dibuja.mjs video` (o `node dibuja.mjs foto salida.png 1.5,3` para probar momentos). Después, `core/music.ts`, `core/mix.ts` y `core/review.ts`.
- Para otro video, copia `world.ts` y `dibuja.mjs` y escribe tomas nuevas en `visuals.ts`.
- Desde el 23 de diciembre de 2026 pidió subir a GitHub cada animación terminada. El MP4 no se sube (`.gitignore`): se entrega en el chat.

## 2D con escenarios 3D (`videos/billetes/`)
Pidió 3D donde quede bien: lugares, máquinas, montones, barcos. Los personajes siguen en 2D, delante del escenario. Un video de 1:53 (casi la mitad en 3D) tarda unos 7 minutos en dibujarse.
- `mundo3d.ts` tiene los escenarios 3D; `dibuja.mjs` junta 2D y 3D y retoma las partes que falten (borra `render/p*.mp4` si cambias escenas).
- En este video pidió **sin música de fondo, solo sonidos** de cada acción: `sonidos.mjs`. Pregúntale si lo quiere así también en los siguientes.

## Estatuas, museo y taller en 3D (`videos/princesa/`)
`estatuas.ts` añade estatua antigua rota, sala de museo con vitrina, taller, jardín con cobertizo, calle inglesa, Egipto, estante y piedras talladas. Reutiliza `../billetes/mundo3d.ts` y `../londres/world.ts`: no borres ni cambies nombres allí. Tardó unos 13 minutos en dibujarse (casi todo es 3D). También va sin música.

## Cuaderno para animar cada vez mejor (lo pidió la persona)
Antes de cada video: mira el anterior con ojo crítico, elige 3 o 4 mejoras concretas y díselas en una línea. Al terminar, anota aquí qué funcionó y qué falta.

**Aprendido con `videos/nave/`**
- **3D realista, no de cartón.** Dijo que los planetas parecían de cartón. Para objetos reales usa mapas de verdad (`assets/`) con luz por píxel, atmósfera y relieve; para lo demás, `REAL.grano` (manchas, grano y desgaste). Los colores lisos en 3D no le gustan. Todo está en `videos/nave/real.ts`.
- Humo con nubes de imagen (`REAL.humo`), nunca bolas blancas. Fondo con `REAL.fondo` y pocas estrellas, pequeñas y desiguales.
- Desenfoque de movimiento: cuarto dato de la toma en `visuals.ts` (1, o el segundo en que empieza). Solo en lo rápido.
- Brillo de cine: `brilla(c)` después del 3D.
- Un elemento que guía (el rayo de luz) une las escenas mejor que los cortes secos.
- Personajes: tomar impulso antes de saltar y amortiguar al caer (`salto`).
- Prueba siempre una foto de cerca de cada escenario 3D antes de dibujar el video: el blanco quemado y las manchas solo se ven así.
- Pidió la voz «un poco rápida, no muy»: 1,08.

**Por mejorar en el próximo**
- Más gestos de cara y manos en los personajes, y que miren a lo que pasa.
- Sombras de contacto y luz del escenario 3D sobre los personajes 2D, para que no parezcan pegados.
