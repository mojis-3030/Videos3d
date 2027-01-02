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

## (Reemplazada en sus subtítulos por la regla db_curious de abajo) Regla de estilo (19-12-2026): inspirarse en su video de referencia (respuesta de Sheinbaum, 3D caricatura)
Aplícala a todos sus videos desde ahora, salvo que pida otra cosa.
- **Subtítulos arriba (karaoke):** 2–4 palabras a la altura del 15 % superior. La palabra que se dice va en blanco y negrita; las ya dichas quedan grises y transparentes. La palabra clave va dentro de un recuadro azul redondeado.
- **Subtítulos abajo:** la frase completa en letra pequeña blanca, sobre una barra oscura semitransparente cerca del 85 % inferior. Encima aparecen etiquetas de colores en mayúsculas ("6 AÑOS", "FÍSICA", "PRESIDENTA DE MÉXICO"), en rosa, azul, amarillo o rojo. Cuando hay lista, llevan un círculo con el número.
- **Citas:** tarjeta negra redondeada con el texto entre « » y una etiqueta roja pequeña con el nombre de quien habla.
- **Imagen:** 3D de caricatura low-poly, colores limpios, sets sencillos. Un corte cada 1–2 s, acercamientos lentos y objetos que aparecen (medalla que gira, globo terráqueo, urna que se llena).
- **Estructura:** conflicto desde el segundo 0 → "no se quedó callada" → "pero para entender…, primero…" → contexto → lista del 1 al 7, cada número una escena → la respuesta (cita) → moraleja en una frase → bucle: la última frase empalma con la primera.
- **Música:** el video de referencia no tiene música (en las pausas hay silencio total), pero en sus videos hay que dejar la música de fondo que ya llevan (`core/music.ts`); no la quites.

## Regla de estilo db_curious (pedida el 22-12-2026): manda sobre la anterior en todos sus videos
Análisis completo en `guiones/analisis-db-curious.md`.
- **Gancho:** empieza por el final o el dato imposible + giro en ≤ 15 palabras («…y eso lo hizo tres veces más rico»). El nombre del protagonista se dice hacia el segundo 8–10 («Se llamaba…»). La primera imagen ya se mueve (algo se rompe, cae o sube).
- **Estructura:** historia por fechas, una frase = un hecho con número o fecha; giros con «Pero…» cada 20–30 s; el final explica la paradoja y la última frase empalma con la primera (bucle). Sin saludos ni «en este video».
- **Imagen:** 3D low-poly de bloques (cabeza cuadrada, ojos de punto, colores mates, sombra suave). Paleta arena/beige + azul marino + dorado para historia y dinero; verdes para naturaleza. Cámara tres cuartos o cenital siempre en movimiento lento, plano nuevo cada 2–3 s. Los números se muestran con objetos (bloques, torres de monedas ×1→×3, mapas que se llenan de iconos, «1 icono = 20 000»). Documentos dentro de la escena (sellos «ANULADO», calendarios, pizarras). Objetos aparecen con rebote.
- **Subtítulos:** UNA línea de 2–4 palabras en el centro (≈ 57 % de alto), letra redonda muy gruesa blanca con borde oscuro, sin caja; la palabra que se dice en amarillo #FFD21F. Ya no uses el karaoke de arriba ni la barra de abajo.
- **Letreros:** nombres, fechas y cifras en MAYÚSCULAS, amarillo con borde azul marino, con rebote («1911», «16 AÑOS», «DÍA 3»).
- **Voz:** hombre, español latino neutro, documental calmado, ≈ 2,6 palabras/s. **Música:** el canal no lleva; en sus videos se mantiene la música de fondo suave salvo que pida quitarla.

## Estilo MAQUETA EN MINIATURA (elegido el 22-12-2026; ya NO es el estilo por defecto: manda «Estilo del foco», al final; usarlo solo si lo pide)
Base de código: `videos/petrov/world3d.ts` (prefijo `pt`). Cópialo con otro prefijo para cada video nuevo.
- **Personajes de plastilina:** cuerpo de piezas redondeadas, cabeza grande (≈ 40 % del alto), ojos grandes brillantes con dos reflejos, cejas, mejillas rosadas; material de plastilina (mate con brillo suave, marcas de dedos).
- **Mundo de cartón y papel:** cartón pintado con fibra, bordes cortados de kraft, tubos de cartón como columnas, planchas pegadas de suelo, nubes y estrellas de papel en palitos, humo de algodón (bolitas), mapas de cartón recortado.
- **Efecto miniatura (tilt-shift):** franja nítida en el centro y desenfoque arriba y abajo (`ptTilt`), luz cálida de estudio; búnkeres y noches con luces de color.
- **Calidad:** ratio 1.25, colores en espacio lineal (`ptHex` con potencia 2.2). Un video de 80 s tarda unas 3 h en dibujarse.
- **Textos:** los de la regla db_curious (subtítulo central blanco con la palabra en amarillo, letreros amarillos con borde azul marino, fuentes Fredoka y Lilita One instaladas en `~/.local/share/fonts`).

## Método de guion viral (pedido el 22-12-2026): úsalo en TODOS sus guiones de ElevenLabs y al animar sus audios
Completo en `guiones/metodo-shorts-virales.md`. Manda sobre cualquier regla de gancho anterior.
- **Frase 1 = una pregunta abierta:** alguien haciendo algo raro, en plena acción. Nunca un dato tipo Wikipedia, ni «hola», ni «¿sabías que…?». El contexto llega después.
- **La respuesta va al final** (último tramo). Si algo se responde antes, ya tiene que haber otra pregunta más gorda abierta. Escribe al revés: primero la última frase, luego la primera, luego el medio.
- **Algo nuevo cada 10–15 s** que complique o empeore las cosas; lo que está en juego, pronto; un falso final («¿se acabó?») y una última puerta hacia la respuesta. Si la historia no tiene 3–4 giros, no da para un minuto: elige otra.
- **Antes de entregar un guion**, pásale las 3 pruebas y anota el resultado: ① la frase 1 deja una pregunta; ② segundo en que se responde (debe estar en el último 15 %); ③ ningún tramo de más de 15 s sin algo nuevo.
- **Cuando mande un audio para animar:** pásale las mismas 3 pruebas y díselo en una línea (sin rehacer su audio salvo que lo pida). En la animación **no destripes la respuesta antes que la voz**: ni letreros, ni imágenes, ni subtítulos destacados que la adelanten. Marca cada giro con un cambio fuerte de plano o de escena.

## Voz propia (gratis), elegida el 19-12-2026
- Le gustó la voz de **Chatterbox multilingüe con voz de hombre**, suave y narrativa. Úsala cuando pida que tú hagas la voz.
- Instalación: entorno aparte con Python 3.11: `uv venv -p 3.11 tts && uv pip install chatterbox-tts kokoro soundfile "setuptools<81"`, más `apt-get install espeak-ng`.
- La muestra de voz es Kokoro `em_alex` (licencia libre): `audio_prompt_path=kokoro_em_alex.wav`, `language_id='es'`, `exaggeration=0.4`, `cfg_weight=0.3`, `temperature=0.7`. Trozos de menos de 220 caracteres, 0,3 s de silencio entre trozos y 0,35 s extra entre párrafos.
- No clones voces de otras personas.

## Cámara y "enséñalo todo" (pedido el 22-12-2026, tras el video de Petrov): manda en TODAS sus animaciones
Le gustó la calidad del video de Petrov. Lo que no le gustó fueron los **movimientos de cámara**: cada escena era un solo empuje lento de 5 a 9 s. También pidió que **todo lo que dice la voz se vea**. Su meta: enganchar a la gente.

**Cámara (nunca quieta, nunca un solo movimiento por escena):**
- Cortar o cambiar de movimiento **cada 2 a 3 s** dentro de la misma escena: plano general → medio → detalle, o al revés. Nunca dejar más de 3 s con el mismo plano.
- Variar el tipo de movimiento. No repetir el mismo en dos tomas seguidas. Hay que mezclar:
  - **órbita** de 30 a 90° alrededor del personaje u objeto;
  - **grúa**: sube y revela, o baja y entra;
  - **acercamiento rápido** (snap-zoom, en unos 0.25 s con frenado) en la palabra clave;
  - **barrido rápido** (whip pan con desenfoque) para pasar de escena;
  - **cámara que sigue** al objeto que se mueve (misil, avión, teléfono);
  - **plano holandés** (inclinado) en tensión, y **contrapicado** en el héroe.
- En cada giro de la historia, hacer un movimiento fuerte: acercamiento rápido con sacudida, un **match cut** (una forma que continúa en la siguiente escena) o un corte a negro de 0.2 s.
- Los primeros 3 s son los más movidos: al menos 2 cambios de plano.
- Revisarlo en el storyboard: cada panel de ~1 s tiene que verse distinto al anterior (otro encuadre, otro ángulo o otra distancia). Si dos paneles seguidos parecen iguales, la cámara está floja y hay que arreglarla antes de dibujar.

**Enséñalo todo (lo que dice la voz se ve en ese mismo segundo):**
- Antes de escribir `scenes.json`, recorrer el guion frase por frase y apuntar en `plan.md` qué se VE en cada frase:
  - cada sustantivo es un objeto o lugar;
  - cada verbo es una acción animada;
  - cada número son objetos contados que aparecen uno a uno;
  - cada idea abstracta lleva una metáfora visual: "nadie a quien preguntar" = el personaje solo y la cámara alejándose en una sala vacía; "15 años en secreto" = un calendario que pasa las hojas y el polvo cae.
- Un letrero solo no basta para explicar algo: el letrero acompaña a la acción, no la reemplaza.
- Tiene que entrar algo nuevo en pantalla al menos cada 2 s: un objeto, una acción o un gesto del personaje.
- Los personajes actúan: gestos, caminar, mirar, reaccionar con la cara. No se quedan parados mientras la voz habla de ellos.

## Música según el género (pedido el 22-12-2026): en TODOS sus videos
La música de fondo tiene que ir con el tipo de video. Siempre suave, debajo de la voz (unos -16 dB).
- **Misterio o crimen:** piano oscuro y lento, ambiente grave, cuerdas tensas.
- **Explicativo o curiosidades:** ritmo ligero y curioso (pizzicato, marimba, lo-fi suave).
- **Épico o de superación:** cuerdas y percusión que van subiendo.
- **Gracioso o absurdo:** algo juguetón (ukelele, silbidos).
- **Triste o emotivo:** piano suave con cuerdas.

Cómo hacerlo:
- Elegir el género en `plan.md`.
- Opción 1: buscar una pista con licencia CC0 en freesound.org (en jamendo, solo si la licencia lo permite), verificar la licencia y guardarla como `videos/<t>/own-music.wav`. Con ese archivo, `core/music.ts` se salta su propia música.
- Opción 2: si no hay una pista buena, poner los moods de `scenes.json` que correspondan al género (dark/tense en misterio).

## Personajes "stickman sin rostro" (Junior Cápsula)
Cuando pida "los personajes de Junior Cápsula", son las siluetas negras sin cara de `videos/junior-capsula/world3d.ts` (prefijo jc), con escenarios de crimen bien detallados: cárcel con lluvia, celda, estudio noir, mar de noche y calles de noche. Se reusan en el estilo 3D, con las reglas de cámara y de "enséñalo todo" de arriba.

## Historias POCO conocidas (pedido el 22-12-2026): en TODOS sus guiones
No quiere historias que muchos ya subieron, como Alcatraz, el Titanic, Dyatlov, D.B. Cooper, Chernóbil o El Chapo. Quiere contenido propio.
- Antes de proponer una historia, preguntarse si ya está en miles de videos de TikTok o YouTube en español. Si es así, descartarla.
- Buscar casos reales poco contados: de Latinoamérica, Europa o Asia, de la prensa local, o detalles raros de casos conocidos que casi nadie cuenta.
- Siempre verificar los datos, porque una historia poco contada tiene menos fuentes. Lo dudoso va con "según…".
- Su guion de Alcatraz (guiones/guion-alcatraz.md) queda descartado por ser demasiado conocido.

## Noche y luz de los personajes (pedido el 22-12-2026, tras el video de Hinds): en TODAS sus animaciones 3D
Dijo que la noche se veía mal (cielo negro vacío) y que los personajes necesitaban mejor luz (siluetas negras que se perdían).
- Código base ya probado: `videos/prueba-noche/world3d.ts` (prefijo `nc`): `NC.dome`, `NC.rimA`, `NC.rimB`, `NC.key` y el final de `ncLook`.
- **Cielo:** nunca negro. Cúpula azul noche con degradado hasta un horizonte lila, estrellas y nubes suaves; la niebla es azul (#22356e), no gris ni negra.
- **Personajes:** tres focos estrechos que siguen al personaje (`NC.focus` = su posición en cada plano): contraluz azul por detrás, contraluz naranja del otro lado y una luz cálida suave de frente. Tienen que recortarse del fondo en todos los planos, también en interiores oscuros.
- **Silueta:** azul carbón (#20263a), no negro puro, para que la luz le dé volumen. Uniformes #26375e. Los hombros van unidos (cápsulas en `hdMan`).
- **Que siga siendo noche:** luz general baja (luna 0.75, ambiente 0.5). Si se suben, parece de día. Usar focos estrechos, no luces direccionales, para no aclarar todo el suelo.
- Ventanas, faroles y puertas dan los puntos cálidos.
- `core/storyboard.ts` con 100 tiempos o más ordena mal los paneles (10, 100, 101, 11…): reordenar o usar tandas de menos de 100.

## No tocar styles/3d/project mientras se dibuja un video
- `core/review.ts` (y world/storyboard/build) reescriben `styles/3d/project`. Si se lanza la revisión de un video mientras OTRO se está dibujando, el segundo sale roto (cubos de prueba, escenas del otro video). Pasó con el lago. Durante un dibujo: solo `core/mix.ts` y `mix_sfx.py`; la revisión se hace al terminar el dibujo.
- Antes de dibujar: mirar el inicio (6 %) y el final (90 %) de CADA plano, no solo el medio (así se vio una torre flotando sobre césped y una raya en el cielo).

## Estilo VECTOR EN MUNDO 3D (referencia del teléfono, pedido el 22-12-2026)
Quiere que el próximo video se sienta del mismo universo que su referencia, sin copiarla. Análisis: `guiones/analisis-referencia-telefono.md`. Código base: `videos/prueba-vector/` (prefijo `vc`). **Muestra aprobada ("me gusta")**: usarlo en el video de los focos (`guiones/guion-foco-saboteado.md`), que se anima cuando mande el audio. Sin texturas realistas; cámara que viaja con pocos cortes secos, pero siempre con algo nuevo cada 1–2 s.

- **Voz de este estilo: etiquetas SUAVES** (pedido el 22-12-2026: «etiquetas, pero que peguen con el video»). Usar conversational, curious, warm, amused, playful, confident, matter-of-fact, deadpan, impressed. No usar whispers, mysterious, dramatic, shocked ni [pause]. Frases cortas, sin puntos suspensivos.

## ESTILO DEL FOCO: el estilo por defecto de TODAS sus animaciones (pedido el 22-12-2026; manda sobre los estilos anteriores)
Pidió: «quiero aplicar el estilo de la animación de focos en las otras animaciones, también sus ganchos y todas sus características». Código: `videos/foco/` (`kit.src.txt` + `sets.src.txt` -> `build-world.sh` -> `world3d.ts`; planos en `visuals3d.ts`; sonido en `sfx/make_sound.py`). Copiar el kit (prefijo `vc`), pero crear personajes y escenarios propios de cada historia.
- **Gancho (0-5 s):** una frase que contradice lo que uno cree («Este foco no se está fundiendo por viejo»), con el protagonista ya en movimiento desde el primer cuadro y algo que le pasa antes del segundo 2. Luego se agranda («no fue uno, fueron millones») y se promete un misterio («pero hay uno que nunca obedeció»).
- **Objeto misterioso:** se muestra tapado con una tela con «?» cerca del segundo 9 y se destapa solo en el último cuarto.
- **Personaje guía:** el objeto de la historia con ojos, brazos y piernas; reacciona a lo que dice la voz. Los demás son caricaturas originales de color plano con contorno limpio.
- **Datos como objetos:** cada número es algo que se ve (barras de horas, montaña de focos, calendario, sello, multa, letreros), nunca solo texto.
- **Cámara:** viaja y se acerca dentro del escenario; algo nuevo cada 1-2 s; golpes de cámara en los impactos.
- **Subtítulos arriba:** palabras dichas en gris, la actual en blanco, la clave subrayada en amarillo. Los letreros van debajo de los subtítulos y sin cortarse.
- **Sonido propio:** pizzicato y marimba curiosos que cambian con cada parte, silencio en los golpes y un efecto para cada cosa que aparece.
- **Final:** una pregunta al espectador y el último cuadro igual al primero (bucle), repitiendo la frase del gancho.
- **Voz:** etiquetas suaves (ver arriba). Historias reales, datos verificados, sin marcas.
- En temas con muertos o muy tristes, mismo estilo pero con humor contenido y colores más oscuros.

## Personajes ADULTOS, no infantiles (pedido el 23-12-2026)
«Quiero que cuando hagas las animaciones los personajes no parezcan que fueron dibujados para niños.» Desde ahora: proporciones reales (cuerpo de 7 cabezas), ojos de tamaño normal con párpados, nariz y mandíbula dibujadas, ropa con pliegues y sombras, luz de cine con sombra en media cara, colores más sobrios. Nada de ojos gigantes, manos de bolita ni caras o piernas en los objetos. Lo demás del estilo del foco (cámara, datos como objetos, subtítulos arriba, misterio, bucle) se mantiene.

## Cada guion se adapta al video (pedido el 23-12-2026)
«Quiero que cada vez que me mandes un guión, lo adaptes a que pegue con el video.» Antes de mandar CUALQUIER guion, revisar:
- **Tono y etiquetas** iguales al estilo visual: investigación oscura con personajes adultos -> curious, confident, matter-of-fact, deadpan, conversational; historia divertida -> también amused, playful, warm. Siempre suaves (nada de whispers, dramatic, shocked).
- **Cada frase se puede dibujar:** si no se ve en pantalla, se cambia o se quita. Algo nuevo que mostrar cada 1-2 s.
- **El gancho hablado dice justo lo que se ve** en los primeros segundos (y si cambia el gancho visual, se cambia la frase).
- **Duración** calculada con su voz (unas 2,7-2,9 palabras por segundo) y dicha con honestidad.
- Misterio, datos como objetos, final en bucle y vocabulario de su público.

## Sonido de mucha calidad y con sonidos extra (pedido el 23-12-2026)
«También quiero que en el video hagas sonidos, tenga mucha calidad y sonidos extras.» En cada video:
- **Efectos grabados de verdad** (CC0 de freesound, como en Paris y el lago) para lo que existe en la vida real; los sintetizados (`make_sound.py`) solo para golpes, transiciones y acentos. Apuntar los números de freesound en `mix_sfx.py`.
- **Tres capas a la vez:** ambiente del lugar (cuarto, lluvia, taller, oficina), efecto de cada acción visible (toques, pasos, tornillos, ropa) y acento de cámara o letrero.
- **Sonidos extra** que no se ven pero dan vida: coches lejanos, reloj, zumbido de lámpara, notificación, respiración de la sala.
- Estéreo según el lado de la pantalla, eco según el tamaño del lugar, silencio corto antes de los golpes.
- La voz siempre se entiende: comprobarlo transcribiendo la mezcla final. Mezcla a -14 LUFS.

**Personajes adultos: aprobados («Me gustan así», 23-12-2026).** Código base: `videos/telefono-estilo/adult.js` (`head`, `torso`, `arm`) y muestra `PERSONAJES_ADULTOS.png`. Usarlos en el video del teléfono (`guiones/guion-telefono-frenado.md`) cuando mande el audio, dentro del mundo 3D del estilo del foco, y en los siguientes videos.
- **Velocidad de la voz (23-12-2026):** pidió el audio «un poco más rápido, un chinchín nada más». En el video del teléfono se subió un 6 % con `rubberband` (sin cambiar el tono) y se escalaron `words.json`, `scenes.json`, las escenas y los efectos. Escuchar si le gusta y, si sí, usarlo como base.

## Escenario vectorial nítido (23-12-2026): motor de los próximos videos con personajes adultos
Pidió «que los escenarios tengan bastante nitidez y calidad». `videos/telefono/`: `kit.src.txt` (capas con profundidad `L(d, fn)`, cámara `view`), `people.src.txt`, `sets.src.txt` (sala, cuarto, taller, oficina, tienda, laboratorio, tribunal, prensa), `visuals.src.txt` -> `make.py`. Todo se redibuja en vector a 1080x1920 en cada cuadro: no se ve borroso al acercar y se dibuja en unos 20 min. Para corregir un trozo: renderizar solo esa escena en un tema aparte y empalmar con `overlay` usando `setpts=PTS-STARTPTS+T/TB` (con `-itsoffset` no funcionó); comprobar los cuadros antes de mezclar.
Los letreros por debajo de y=1700 se cortan cuando la cámara se acerca.

## Dos chats (pedido el 23-12-2026)
Los guiones se escriben en un chat aparte, «Guiones para mis videos». ESTE chat es solo para animaciones: la persona trae el audio, el guion y el gancho elegido, y aquí se anima, se pone el sonido y se entrega. Si trae solo el audio, transcribirlo y comprobar los datos dudosos.

<!-- Añadido desde el chat «Animaciones: robo de Londres» -->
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

**Aprendido con `videos/caballo/`**
- **Personajes 2D bien apoyados en el 3D:** `pie(c, k, ropa, [x, y, z], pose)` calcula tamaño y sitio con la cámara, pone sombra de contacto y sombra larga al lado contrario del sol, y tiñe ropa y piel según la hora (amanecer, mediodía, tarde, noche).
- Con la cámara a menos de 5 m los de los lados se salen del cuadro vertical: para dos personas y un objeto en medio hacen falta 8 o 9 m.
- El salto se escribe en segundos propios (`salto(u)`) y la toma decide el ritmo: sirve para cámara lenta, varios días seguidos y el bucle final.
- Un corte del suelo cuenta dos acciones a la vez (arriba saltan, abajo cavan) y deja ver lo que nadie ve.
- Bosques: con luz a contra se vuelven negros; darles algo de luz propia (`pinta_`) y que no tapen el cielo.
- Sonidos grabados de verdad (freesound, solo CC0): `s(nombre, desde, dura, momento, volumen)` en `sonidos.mjs`. Suenan mucho mejor que los inventados.
- Voz pedida: 8 % más rápida (1,08).

**Aprendido con `videos/caballo10/` (corte de 10 s) y `videos/caja/` (el hombre de la caja)**
- **Personas de frente, ya hechas:** `frente` y `busto` en `videos/caja/visuals.ts` (camisa o traje, gorra o pelo, gestos con las dos manos, pulgar arriba). Mezclarlas con las de perfil.
- **Objetos 3D que tapan a los personajes:** `draw3.solo(c, k, 'caja' | 'cinta' | 'coche')` vuelve a dibujar solo ese objeto encima. Así alguien puede estar detrás de verdad.
- **Escenarios nuevos** en `videos/caja/escenas.ts`: nave de carga con cinta (Londres, India, Perth, taller, noche), pista con avión y niebla, bodega del avión, estadio, carretera del desierto con coches y porche con puerta. Mapas del mundo y de Australia.
- **Subtítulos por frases** (`frases`), no por número de palabras: nunca dejar «y nadie» colgando.
- **Una escena por archivo** (`cortes.json`): para corregir una toma se borra su `render/p*.mp4` y solo se redibuja esa.
- Con campo de visión 42, una caja de 1,5 m entera necesita la cámara a unos 4 m; dos personas con la caja en medio, a 6 o 7 m.
- Revisar siempre el inicio y el final de cada toma antes de dibujar el video, y pasar la crítica de dos agentes (inspector y director) con esas fotos: encontraron que gritaba de pie cuando debía seguir colgado.
- Si alguien está boca abajo, sigue boca abajo hasta que la historia lo endereza.

**Aprendido con `videos/isla/` (la isla que se mueve)**
- `escenas.ts`: mar con cuatro horas de luz, islas con selva, barco que se cubre de árboles (`verde`) y se pinta (`camo`), cruceros, avión, cubierta, playa, fondo del mar con hélice y ancla, sala de máquinas y muelle.
- Si algo «se mueve», la cámara se queda fija: si lo sigue, parece quieto.
- Revisar con los agentes ANTES del dibujo final: no hay que dibujar dos veces.
- El video entregado se comprime a unos 9 Mb/s (el mar pesa mucho).

**Aprendido con `videos/fuga/` (la fuga por la sala)**
- `escenas.ts`: sala con baldosas que se rompen (`rompe`, `tiembla`), corte cárcel-calle-casa con túnel, celda, barrio, travesía de una casa a otra, plaza con multitud y mapa de Sudamérica.
- Personajes nuevos: señoras mayores con bata y moño (`mujer`, `bata`, `mono`), ropa manchada (`barro`), siluetas (`sil`), gente que sale de un hoyo (`trepa`) o gatea (`gatea`), y persona de espaldas (`espalda`) para no retratar a nadie real.
- El gancho tiene que romper antes de 0,7 s, justo cuando la voz lo dice.
- Ninguna cámara con posición fija: siempre un avance o un giro lento.
- Si cambias la ropa de un personaje, su color se guarda en memoria (`tinte`): la clave debe incluir todo lo que cambia.

**Aprendido con `videos/yipeta/` (Junior Cápsula, parte 2)**
- `escenas.ts`: parqueo con yipeta que abre las puertas (`garaje`), torre en corte, apartamento de lujo, mesa de pruebas, tribunal, escalinata, mar de noche con lancha, aeropuerto, escondite con persianas y estudio de entrevista.
- Siluetas sin cara para personas reales y vivas: ropa de color distinto y contraluz azul y naranja para reconocerlas (`SI`, `EL`, `JU`, `sent` para sentarlas de frente).
- Lo no probado se dibuja como contorno vacío y el rótulo lo dice («SEGÚN ÉL», «SI NO MIENTE»). Ningún documento inventado puede dar por buena una cifra dudosa.
- Una revelación no se adelanta con la imagen: el objeto que la delata aparece en la misma palabra.
- Para sacar fotos en paralelo, cada tanda necesita su carpeta: `FD=g0 ./prueba.sh …`.

**Aprendido con `videos/doctor/` (¿Le abres a este doctor?)**
- `escenas.ts`: garita del guardia con botón y pasillo (`control`), reja con candados que se abren solos, lavamanos con agua que se tiñe y camisa (`lavabo`), cárcel por fuera, carretera con taxi y ciudad al fondo (`ruta`), cuarto de cuidados, cable de teléfono que la cámara recorre y cristal de visitas.
- Gancho en primera persona: la mano del que mira (`dedo`) sobre un botón, y al final vuelve al mismo cuadro.
- Personas que caminan de frente hacia la cámara: `anda` mueve las piernas (`fr`).
- `draw3.solo(c, k, 'x')` vuelve a pintar encima lo marcado con `userData.pon` (rejas, mostrador, cristal): así la persona queda detrás.
- Si un truco se cuenta después, su foto sale antes solo como silueta con «?».

**Aprendido con `videos/liga/` (¿Quién le habla al árbitro?)**
- `escenas.ts`: finca disfrazada de cancha (`finca`: focos, bancas, bafles, cámara de video, patrullas, casa, cultivos), cabina de narrador, apartamento de noche, despacho del jefe con monedas, mesa con torres de billetes (`cuentas`) y mapa de Asia y Europa (`LG.mapa`, sin rayas en el norte).
- `visuals.ts`: caras de tres cuartos (`gira`), gorra (`beis`) y sombrero (`panama`), bateo y lanzamiento, vaca, radio, teléfono en la mano (`movil`), pantalla de tele (`tele`), visor que se abre (`abre`), marioneta (`hilos`).
- Lo que se revela después (la casa de la finca) se oculta por tiempo en el escenario, para que ninguna toma anterior lo enseñe.
- Cada persona en silueta debe ser solo una en la historia; las demás, a color.
- El ruido del primer segundo no puede tapar la primera palabra: transcribir la mezcla y comprobar el inicio.
- `storyboard.py` hace el storyboard numerado.

**Aprendido con `videos/closet/` (¿Quién camina por tu casa?)**
- `escenas.ts`: sala japonesa (`salaC`), cocina con nevera que se abre y se vacía (`cocinaC`), cuarto con clóset y hueco de arriba (`cuartoC`), puerta con cerrojo (`puertaC`), casa y pueblo por fuera (`fueraC`), casa en maqueta con techo que se levanta (`maquetaC`), cafetería (`cafeC`) y baño (`banoC`).
- `visuals.ts`: vista de cámara de seguridad (`vigila`), app de alarma (`alerta`), teléfono de tapa para historias de antes de 2010 (`tapaM`), linternas (`poliF`, `haz`), silueta tras una ventana (`ventSil`).
- Ningún decorado puede parecerse a la respuesta antes de tiempo (puertas correderas, huecos negros).
- Quien aparece en un descubrimiento sale opaco y de golpe con la luz, nunca con fundido.
- A personas reales en mala situación: de espaldas o en silueta, con tonos naturales y luz cálida, sin rótulos encima.
- Comparar SIEMPRE `words.json` con el guion palabra por palabra: la transcripción inventó «se lleva a la cena» y «manda en una foto».
- Los sellos y las puertas suenan después de la palabra clave, no encima.

**Aprendido con `videos/loteria/`** (millones de boletos)
- Las monedas cayendo y la persiana metálica taparon «quiebra» y «Olvídalo». Los ruidos agudos encima de la palabra clave van a un tercio de volumen. Hay que transcribir la mezcla SIEMPRE antes de entregar.
- Los contadores no pueden pasar del número que dice la voz, y una barra de avance debe seguir donde quedó en la toma anterior.
- La avalancha de boletos (miles de copias en 3D con caída calculada) sirve de gancho; repetirla al revés cierra el bucle.
- No mezclar el sonido y dibujar otro video a la vez: las dos cosas tardan el triple.

**Aprendido con `videos/ballena/`** (la dinamita de Oregón, 1970)
- El `audio.mp3` de la carpeta tiene que ser ya el acelerado con `rubberband`. Copiarlo a 1x desfasa todo el video: comprobar que dura fin/1.08 ANTES de dibujar.
- El chiste no se enseña antes que la voz: la explosión y los «golpes» van solo con arena y polvo, y el primer pedazo aparece en «está lloviendo ballena».
- Arena clara sobre cielo claro no se ve. El humo de una explosión necesita un color bastante más oscuro que el fondo.
- Si la voz dice que algo NO apareció (las gaviotas), se dibuja el hueco: postes vacíos y contornos de puntos que se borran.
- Para reutilizar: `escenas.ts` tiene la playa con mar y ola, la ballena entera y rota, la explosión, la lluvia de pedazos, el tractor, el carro que se aplasta y la carretera.

**Aprendido con `videos/albert/`** (el muñeco del campo de presos)
- **Personajes siempre en dibujo 2D sobre escenarios 3D.** Se probaron figuras 3D y la persona pidió volver al 2D. Solo va en 3D lo que hay que rodear (la espalda hueca de Albert).
- El audio puede no ser el del último aviso del chat de guiones: transcribir primero y buscar el guion por su texto.
- Si dos personajes comparten ropa, cada uno necesita un rasgo fijo (pelo, bufanda, gorra). El fugado y Albert parecían la misma persona.
- Un muñeco sin cabeza parece macabro: tiene que asomar el relleno (periódico, alambre, palo).
- Cuando una acción se repite, cada vez debe pasar algo peor (gorra ladeada, parpadeo delante del guardia).
- Para reutilizar: `esc2(escenario)` en `visuals.ts` recibe `gente: () => [[quién, {p, ry, anda, hL, hR, eye...}]]` en metros y elige sola la vista (frente, perfil o espalda) según la cámara. Los aspectos están en `AB.EL` de `escenas.ts`.

**Aprendido con `videos/noela/`** (la mujer que fue a su propio funeral)
- Personaje sentado visto de frente: las piernas llevan el color de la ropa (`F.leg`) y las manos salen de la manga; sin eso parecen óvalos sueltos.
- Manos en primer plano que sostienen algo: moverlas con `hL`/`hR` del personaje. Dibujar brazos aparte deja cuatro brazos.
- Quien está detrás de un estrado se dibuja en 2D recortado por el borde de la mesa; luego se redibuja al que está delante.
- El globo de diálogo no puede tapar la cara ni el objeto que cuenta la escena (retrato, moño): moverlo o correr la cámara.
- Una frase clave en dos golpes («nosotros no / matamos mujeres») aparece por partes, con la voz. El teléfono no muestra el nombre antes de que la voz lo diga.
- Delito real: el secuestro y la violencia se cuentan sin mostrarlos (siluetas, puerta, flores, silla), y el culpable queda sin nombre.
- Un busto de hombre termina en `y + 42·escala`: si eso no pasa de 1920 se le ve el cuerpo cortado. Con escala 1,7, `y` ≥ 1870.
- La lluvia y un silbido taparon «funeral», la palabra clave del gancho. Bajar los sonidos mientras se dice esa palabra y transcribir también los primeros 6 s del video final.

**Aprendido con `videos/escritorio/`** (cuarto realista con pantalla y teclado de colores, a partir de un video de referencia)
- Realismo: Blender como paquete de Python (`pip install bpy opencv-python-headless OpenEXR`, en un entorno aparte) con Cycles. `3d/cuarto.py` tiene mesa, pantalla curva, teclado de 104 teclas, ratón, tapete, pared, taza y una mano con esqueleto.
- Truco para que sea rápido: cada vista fija se dibuja una vez por grupo de luces (tres luces por dibujo, en rojo, verde y azul) y `montaje.py` las colorea en cada cuadro según lo que sale en la pantalla. Solo los cuadros con mano se dibujan uno a uno (unos 12 s cada uno).
- Orden: `words.json` -> `node pantalla.mjs video` -> `montaje.py medias` -> `3d/vistas.py` -> `capas.py` y `3d/fallos.py` -> repetir `pantalla.mjs video todo` -> `3d/mano.py C0|W|C1|C2|C3|M1` -> `hacer.sh`.
- Lo primero que se ve tiene que ser nítido: el arranque se dibuja a más tamaño que el resto.
- `core/mix.ts` corta la música cuando acaba la voz y tapa los efectos: aquí se usa la mezcla propia de `sonidos.py`.
- **Pidió sonidos según el movimiento.** Cada corte, acercamiento, tecla, roce del ratón, luz y cosa que entra en la pantalla lleva su propio sonido, colocado en el momento exacto. `sonidos.py` mezcla por separado voz, efectos y música: la música va muy por debajo y los efectos dejan libre la zona de la voz mientras habla.
- Voz de otro creador: no se reutiliza ni se disfraza. Se escribe guion propio y se hace voz nueva.

**Aprendido con `videos/bostezo/`** (Vas a bostezar): BASE PARA LOS EXPLICATIVOS EN 2D
- Copiar esta carpeta para el próximo explicativo: `escenas.ts` (caras de frente y de perfil, fondos, laboratorio, medidor, termómetro, cerebro, pulmones, aire), `visuals.ts` (tomas), `sonidos.py`, `hacer.sh`. En `dibuja.mjs`, cambiar `{fin:…}`. 73 s se dibujan en unos 4 minutos.
- `cabeza(c, quién, x, y, tamaño, t, {y: bostezo 0-1, e: ojos, aprieta, infla, sonrisa, ceja, encima…})`. La capa pone borde de luz azul a la izquierda y dorado a la derecha.
- El gesto que debe contagiar no puede retroceder entre dos tomas: la segunda empieza donde acabó la primera.
- Nada se adelanta a la voz: ni el cerebro, ni el oxígeno, ni el abanico antes de su palabra. Una teoría lleva su sello «ES UNA TEORÍA» mientras se cuenta.
- Letreros por encima de y = 1500 (abajo va el texto de TikTok), sin tapar barbillas ni rótulos. En los planos de boca, el subtítulo va abajo. Si el letrero dice lo mismo que el subtítulo, solo se pone uno.
- Sonidos humanos (bostezos, respiraciones) justo encima de la voz la vuelven confusa: muy bajos mientras habla, fuertes en las pausas. Transcribir la mezcla por tramos de 20 s.

**POR DEFECTO, TODO EN 2D (pedido el 29-12-2026): manda sobre las reglas anteriores de escenarios 3D**
- Ahora va a subir **videos explicativos en 2D**: personajes, escenarios, objetos, mapas y diagramas dibujados en 2D.
- El 3D es solo para **ocasiones especiales, si la escena lo necesita**: algo que hay que rodear o ver por dentro, o un mecanismo que en plano no se entiende. Pocas tomas por video; si se entiende igual en 2D, va en 2D.
- Cuando haga falta 3D, se usa el estilo de abajo.

**Estilo de lo que va en 3D: ANIMACIÓN 3D tipo película animada (pedido el 28-12-2026)**
- Primero pidió plastilina y enseguida cambió: «mejor el estilo animacion 3d». La plastilina queda descartada.
- Formas redondeadas, superficies limpias, colores vivos, luz de tarde y fondo desenfocado. Sin huellas ni aspecto de juguete viejo.
- Base: `styles/animacion3d/anima3d.py` (Blender como paquete de Python, igual que en `videos/escritorio/`). Tiene materiales, casa, pasto, hojas, luces y `Persona` (cara con mirada, párpados, cejas y cuatro bocas; brazos con codo y mano). Ejemplo: `styles/animacion3d/prueba.py`; muestra en `muestra/animacion3d.jpg`.
- **Personajes: siempre en dibujo 2D** (lo confirmó al ver la muestra con personaje 3D). El estilo animación 3D es solo para escenarios, vehículos y objetos; los personajes van dibujados encima, con sombra en el suelo y teñidos con la luz del escenario. `Persona` de `anima3d.py` no se usa.

**Por mejorar en el próximo**
- Más variedad de cuerpos (altos, bajos, anchos) y público con más forma de persona.
- Manos con más gestos.

**REGLA FIJA: LA CÁMARA VUELA (pedido el 29-12-2026, con un video de referencia de un escorpión)**
- «Quiero más movimientos, alejamientos de cámara también.» Casi sin cortes: detalle muy cerca → alejamiento que descubre algo → pausa corta → acercamiento en la palabra clave → giro alrededor → otro alejamiento. Nunca a velocidad constante.
- De un lugar a otro se pasa por algo que tapa la pantalla: entrar en una gota, un arco, una tenaza, un móvil, una chancla.
- Objetos que caen, rebotan y levantan polvo; contadores; el final termina en el mismo detalle del principio.
- Se copia la forma de mover la cámara de la referencia, no sus dibujos.
- Base: `videos/escorpion/` (`motor.ts` = cámara, volúmenes, suelos, polvo; `cosas.ts` = objetos; `visuals.ts` = lugares). La persona preguntó si el audio del mosquito seguiría esta estructura y se le dijo que sí.

**REGLA FIJA: SIN MOMENTOS ABURRIDOS (pedido el 29-12-2026: «y todo lo aburrido quítalo», «hazlo siempre»)**
- En cada frase pasa algo nuevo que se ve. Más de un segundo con todo quieto se cambia: algo cae, alguien reacciona, la cámara entra o sale.
- Revisarlo con una hoja de fotos cada 0,4 s antes del dibujo final: si tres fotos seguidas se parecen, falta algo.
- Aplica a todas las animaciones.

**REGLA FIJA: POCO SONIDO DE CÁMARA (pedido el 29-12-2026 tras el escorpión: «lo hace demasiadas veces»)**
- El soplido de aire cuando se mueve la cámara, solo en 4 o 5 momentos grandes por video (arranque, entrar en algo, regreso final), y más bajo. Los demás movimientos de cámara van en silencio.
- «Un sonido para cada movimiento» vale para lo que se mueve en la escena (caídas, golpes, pinzas, gotas), no para la cámara. En `sonidos.py`: lista `CAM`.

**SONIDOS DEL REEL DE LA MADERA (pedido el 29-12-2026 en el chat de guiones: «usas esos mismos sonidos»)**
- Aclaró después: «solo quiero que lo añadas, no dejes de usar los otros; cámbialos si es necesario o si los que te mandé quedan mejor». Se suman a los sonidos reales de siempre.
- **Campanita** fina cuando algo brilla o en la palabra clave: unas 7 en 50 s. **Soplido** corto y agudo cuando llega o aterriza el protagonista: unas 4.
- **Tics** suaves mientras sube un número; **pop** suave por cada objeto que aparece.
- En los cambios de lugar, 0,3 a 0,4 s de silencio en los efectos. Todo muy por debajo de la voz. Los golpes, caídas, gotas y telas de siempre siguen; las cantidades son una guía, no un límite.
- Se hacen por síntesis, sin copiar el audio del reel: `campanita()` y `soplido()` en `videos/oxido/sonidos.py`.

**REGLA FIJA: APRENDER EN CADA VIDEO (pedido el 29-12-2026)**
- Después de cada animación se apunta aquí qué funcionó y qué falló, pensando en que la gente se quede hasta el final. El siguiente empieza leyendo esto.

**Aprendido con el escorpión (explicativo 2D con cámara que vuela)**
- Animales y objetos hechos con bolas y tubos con volumen se ven bien desde cualquier lado: la cámara puede girar alrededor sin volver a dibujar.
- Todo el video se dibuja en unos 8 minutos: conviene dibujarlo entero, revisarlo y volver a dibujarlo.
- El protagonista ocupa al menos el 70 % del ancho al alejarse; más lejos, el tercio de abajo queda vacío.
- En la frase emotiva la cámara se ACERCA a la cara; la primera versión se alejaba y no se veía la sonrisa.
- Las comparaciones se ven mejor puestas al lado con un «=» que una detrás de otra.
- Lo que cae delante no debe tapar entero al protagonista: a un lado y más abajo.
- Un frasco transparente delante de patas amarillas parece lleno de amarillo: fondo propio.
- Personas junto a una mesa: el cuerpo llega hasta el suelo, y la mesa lleva tablero con fondo para que lo de encima no flote.
- Nada de daño a niños: se cuenta con una pelota y una sombra.
- Los efectos, unos 3 dB por debajo de la voz: más altos tapaban palabras. Comprobar pasando la mezcla a texto por tramos.

**Aprendido con el mosquito (explicativo 2D con cámara que vuela y personas)**
- Con personas, el dibujo se vuelve muy lento: cada persona se pinta una vez por cuadro y se reutiliza (`fijo` en `videos/mosquito/visuals.ts`). Cuatro veces más rápido, igual de bonito.
- Arranque que engancha: el ojo del mosquito llena la pantalla con la víctima reflejada, y al alejarse se ve a los dos. El primer manotazo llega antes de 1,5 s.
- Nada debe tapar o teñir una cara: el rastro azul pasa a la altura del pecho.
- Una proporción se entiende contando cosas: «10→5» con 10 mosquitos y 5 que salen volando, no «la mitad» escrita.
- Si se dice que algo desaparece, tiene que verse antes y verse irse (el rastro barrido por el viento).
- Paredes, zócalos y ventanas: profundidad fija detrás de las personas; si no, saltan delante al girar la cámara.
- Codos siempre hacia fuera al llevarse las manos a la cara.
- Bichos que se posan o llegan: uno detrás de otro, nunca todos a la vez de golpe.
- Contador y objetos nuevos, por debajo del subtítulo.

**Aprendido con el WD-40 (explicativo de un objeto por dentro)**
- El primer cuadro enseña el problema y el gesto a la vez: la gota sobre la cabeza oxidada del tornillo. Solo la gota no decía nada.
- Lo que se ve al principio no puede contradecir lo que la voz explica después: el líquido moja el óxido, no lo hace desaparecer.
- Objetos cortados por la mitad (bloque + tornillo entero) dejan entrar y salir con la cámara sin corte.
- Flechas grandes pegadas a lo que empuja; pequeñas y al fondo no se entienden.
- Lo que solo cuenta una empresa lleva escrito «según la compañía» en el cartel, además de la voz.
- Marcas: se dice el nombre, pero la lata es inventada, sin copiar su etiqueta.
- Lo que cambia de estado (óxido, líquido) se desvanece en 0,3 s; nunca en un solo cuadro.
- Los brazos que entran en cuadro llegan hasta el borde: una manga cortada en el aire se nota.
- Golpes de metal: el volumen final se pasaba del máximo. `hacer.sh` lleva ya un limitador; mirar siempre que el pico quede por debajo de -1.
- Al copiar `palabras.py`, el final se cambia solo en la última línea: un reemplazo general cambió la hora de otra palabra.

**Aprendido con el Vivaporú (explicativo 2D con cosas de casa y abuela)**
- El dibujo no puede contradecir la frase ni un segundo: en «cuando no puedes dormir» el hombre salía ya dormido. Primero ojos abiertos dando vueltas; se duerme en «se agradece».
- El contador llega al número justo cuando la voz lo dice (16 en «16»), no después; la palabra clave («mejor») sale solo cuando se oye.
- Una X roja encima de un objeto se lee «sin eso». Para «no te la destapa» funciona mejor un gesto: el corcho sale un poco y vuelve a entrar.
- Letreros del decorado (FARMACIA) abajo, en el mostrador: arriba chocan con los subtítulos.
- Quien usa una herramienta la agarra, y la herramienta va a un lado: nunca delante de la cara.
- Objetos en fila (sospechosos): se enciende un foco por objeto, así pasa algo cada 0,3 s.
- Lo que va apoyado en una mesa no se va cayendo: se encoge en su sitio.
- En `plano(..., { dz })` dar un `dz` fijo a mostrador, cama y mesa: si no, al girar la cámara cambian de orden y se ve a la persona a través. Si `fijo` corta una mano, agrandar su caja.
- Cambios de lugar por negro: de 2 a 3 cuadros, no medio segundo.

**Aprendido con la arena blanca (playa y arrecife en medio 3D)**
- A la persona le gusta empezar en un **escenario amplio y medio 3D** con la cámara acercándose, y que el video **busque comentarios**: adivinar antes de que se vea, algo escondido una sola vez y pregunta final de dos bandos.
- Lo escondido sale de verdad, menos de un segundo, sin sonido y sin nada parecido en otro momento. Al entregar, decir el segundo exacto.
- En ese video pidió SOLO los sonidos de la muestra (campanita, soplido, tics y pop). Regla solo para ese video.
- `videos/arena/arrecife.ts`: pez con volumen hecho de anillos (`REEF.pez`), sirve desde cualquier ángulo y para otros animales; corales, chorro de arena, montículo. `playa.ts`: playa completa.
- Cada cosa brota con SU palabra: si las tres salen juntas, se adelanta la respuesta.
- Un cartel con el nombre de la comida («PESCADO FRITO») también adelanta: sale con la palabra.
- Dato con números: quitar lo de atrás para que se lea, y que pase algo con los objetos (el pez se traga 7 de 10).
- Dibujos fijos y grandes (mesa, techo, letrero) con `quieto(...)`, que los pinta una sola vez: el puesto tardaba 5 veces más. El lienzo de `layer` mide 1080x1920: ancho x escala no puede pasar de ahí o se corta.
- Tapar un cambio de lugar con algo (la ola) exige que siga en pantalla hasta que el color lo cubra todo.

**Aprendido con el agujero negro (pueblo y espacio en medio 3D)**
- `videos/agujero/espacio.ts`: Tierra con continentes, hielo, lava y cara (`ESP.tierra`), planetas, Sol y estrellas que se doblan. `pueblo.ts`: pueblo con casas de volumen.
- Darle **cara a la Tierra** (susto, sueño, mirada) mantiene viva una explicación abstracta. La cara no puede contradecir la frase: congelada y sonriendo confundía.
- Un cartel con la respuesta («NO») sale con la palabra, no 0,3 s antes; mientras tanto, tensión: la Tierra resbala hacia el agujero.
- Pantalla negra a propósito («no verías nada»): dos ojos que buscan y un «ESTÁ AQUÍ» la hacen graciosa en vez de vacía.
- Lo escondido: pequeño, un poco del color del fondo y entrando poco a poco. Si está en zona vacía y blanco puro, es demasiado obvio.
- Datos en pantalla que se quedan quietos más de 1 s (650 años luz): una luz que recorre la línea y un acercamiento lento.
- Un dedo o brazo que entra en cuadro llega siempre hasta el borde y va por delante de todo.
- Al cerrar el bucle con tiempo negativo (`t - FIN`), los `% 1` dan números negativos: usar `((x % 1) + 1) % 1`.
- Dato fresco: comprobar en internet antes de dibujar. En diciembre de 2026, Gaia BH21 (650 años luz) es el más cercano confirmado; hay otro candidato sin confirmar, a 422.

**Aprendido con los astronautas (órbita y cuerpo humano)**
- Personas: nunca un busto cortado ni una cabeza suelta. Cuerpo hasta el borde, casco puesto, piernas con pantalón (`gemE` en `videos/astro/visuals.ts`).
- Si alguien «se va» de una escena, se le ve irse (salta al cohete); no desaparece.
- La pista de lo escondido no debe enseñar su forma: solo un «?».
- «Casi todo volvió»: el tercer visto dice CASI. Cuidar el «casi», el «unas» y el «según» de la voz.
- `fijo` ahora guarda y restaura el lienzo: sin eso, un `clip` dentro dejaba al personaje invisible.
- Fundidos a oscuro entre escenas: 2 cuadros. Más largos se sienten como corte.

**Aprendido con los icebergs (mar polar, pantalla partida por el agua)**
- `videos/hielo/hielo.ts`: `ICE.escena(c, k, t, o)` parte la pantalla por la línea del agua; `noche`, `solo` (sin iceberg), `f` (deformar o girar el iceberg), `L` (cosas encima del agua).
- La imagen dice lo mismo que la palabra exacta: en «lo de arriba» se ve la punta; la balanza no baja del lado equivocado ni un instante.
- Un dato con dos valores (cinco a diez) crece con la voz: 5 pisos y luego 10, con un número grande, no una regla de números pequeños.
- En el clímax (se voltea) acercar la cámara y dejar ver el resultado 0,3 s antes de taparlo con la ola.
- Al sacudir la cámara, ampliar un poco: si no, se ve el borde.
- Transparencias con muchas caras dejan ver las costuras: mejor mezclar el color hacia el del agua.

**Aprendido con los túneles (obra bajo el mar, corte de costa a costa)**
- `videos/tunel/obra.ts`: `OBRA.escena` (obra con túnel de anillos bajo el mar; `sin` = mar sin obra, `zanja`, `LA`/`LB` = cosas arriba y abajo del agua) y `OBRA.corte` (mar y tierra cortados como un libro, de costa a costa, con túneles que crecen).
- Un personaje que se repite (la gota que quiere entrar) une todo el video y hace graciosa una explicación seca. Grande desde el primer cuadro: pequeña no se ve en el teléfono.
- Máquinas y rocas con ojos: el gesto (mirar atrás, masticar) explica lo que dice la voz.
- Brazos doblados o manos en la cara: usar `brazoC` de `videos/tunel/visuals.ts` (codo puesto a mano y manga unida al hombro); el automático los rompe.
- Una diferencia pequeña («menos de un metro») se dibuja de cerca, con franja y flechas en el escalón.
- Pregunta final de dos bandos con «1» y «2»: contestar cuesta un solo número.
- Una pared que se rompe se hace con piedras irregulares del mismo color; en cuadrícula parece un fallo.
- Lo escondido, después de avisar: la gente sigue mirando para encontrarlo.
- **Reglas pedidas por la persona el 30-12-2026, para todos los videos:** si alguien camina, AVANZA de verdad por el suelo (el pie apoyado no patina; nada de mover las piernas en el mismo sitio); y el lugar se parece a la época de la que se habla.

**Aprendido con la tarjeta (dinero, plaza y personajes que son cosas)**
- `videos/tarjeta/plaza.ts`: `PLAZA.escena` (plaza con tienda, banco, verifón; `pant` = lo que sale en la pantalla) y gente que camina sin patinar (`anda`). `bancoP` y `peda` en `visuals.ts`: un banco con columnas por dientes y un pedacito con cara.
- Un número abstracto se vuelve objeto: 60 % = bloque que se parte en doce hojas de 5 %; interés = bola de nieve; deuda = agua dentro de un bote.
- Si el inicio pregunta «¿tú o la tienda?», más adelante un sello da la respuesta en su palabra.
- Letreros de abajo: que terminen por encima de y = 1600; más abajo los tapa la aplicación.
- La pregunta final lleva «COMENTA 1 o 2» y las dos opciones numeradas.

**Aprendido con el ejército (calzada romana)**
- `videos/legion/marcha.ts`: `VIA.escena` (vía romana con la legión que avanza; `sinFila`, `L`), `VIA.soldado` (`ph` = paso, `atras` = visto de espaldas, `orejas`). `sigue()` en `visuals.ts`: la cámara camina con alguien que avanza de verdad.
- Quien se va, se ve de espaldas; quien frena, termina el paso; quien construye, suelta el escudo y agarra el mazo.
- Lo escondido: de un color que no haya en la escena y en un hueco vacío. Entre las filas y del mismo rojo no se reconocía.

**Aprendido con las pirámides (Giza en el desierto del escorpión)**
- `videos/piramide/giza.ts`: `GIZA.escena`, `GIZA.cuadrilla` (`q` = tiran sin avanzar, `hun` = trineo hundido, `seco` = sin agua). `piraN` en `visuals.ts`: pirámide que se arma por hiladas.
- Le gusta el mundo del escorpión: desierto inmenso, cielo morado y naranja, sol grande y pocas cosas regadas.
- Época también en los objetos que explican: nada de reloj de arena en Egipto; reloj de agua de barro.

## FÓRMULA VIGENTE (31-12-2026, después de ver el chicle): la de siempre + los ganchos nuevos
La persona vio el primer video con la fórmula rápida y dijo: «siento que va muy rápido, quita la música de fondo», «mejor sigue la fórmula que estaba antes, pero no cambien los ganchos y ya», «y el inicio».
- **Inicio y ganchos (primeros 10 s): se quedan los nuevos.** Letreros gigantes palabra por palabra, zoom fuerte, cortes cortos, «comenta el segundo».
- **Del gancho en adelante, la fórmula de antes:** cámara tranquila, cambios suaves (la toma anterior se acerca y se disuelve), subtítulo arriba con la palabra clave en azul, pocos letreros (Paso 1, 2, 3 y el dato).
- **SIN MÚSICA.** Solo suena lo que se mueve en la escena, más los sonidos del reel (pop, tics, campanita, soplido). Sin soplidos de cámara fuera del gancho.
- **Voz a velocidad normal** (no al 8 % más rápida) y un respiro de 0,2 a 0,4 s entre frases.
- Siguen valiendo: pausa antes del dato, dos opciones con reloj 3-2-1, cierre para mandar, nunca «sígueme».
- Cómo se hace: `ritmo.json` traduce los tiempos de las tomas al tiempo final; en `visuals.ts`, `HK` es el segundo donde acaba el gancho.

**OPINIÓN DE LA PERSONA (31-12-2026):** «estas animaciones (chicle y cara) no me gustaron tanto como la del escorpión». El escorpión es la vara de medir:
- Una sola cámara que vuela casi sin cortes; el chicle y la cara tienen 37 tomas sueltas unidas con fundidos, y se nota.
- Un protagonista enorme dentro de un mundo abierto, no dibujos planos de frente ni fondos cerrados.
- Color de atardecer con profundidad, pocos objetos y pocos letreros; los objetos caen, rebotan y ruedan en el mismo sitio.

## Aprendido con el chicle
- Base para los siguientes: `videos/chicle/visuals.ts` (letreros gigantes `LET`, subtítulos centrados palabra por palabra, barridos `barre`, golpes `tb`/`temb`, dos bandos con reloj 3-2-1) y `sonidos.py` (un pop automático por letrero; la música quedó apagada).
- Las pausas que pide el guion se meten en el audio antes de sacar los tiempos.
- Un letrero que dice lo mismo que la voz tapa el subtítulo: nunca los dos a la vez (lista `TAPA`).
- Los sonidos fuertes encima de una palabra clave la estropean («patito», «entera»): moverlos entre palabras.
- Ningún letrero sobre los ojos; el protagonista va debajo de y 640. El subtítulo va en y 1215.

## Aprendido con el bichito de la cara
- Mundo reutilizable: `videos/cara/piel.ts` (PIEL): piel enorme con poros, pelos como troncos, día y noche; `bicho` camina apoyando cada pata; con `corta` se esconde de verdad en el poro (no se dibuja lo que queda bajo el suelo).
- Una sombra hecha de varias piezas transparentes sale como mancha: pintarla entera aparte y luego darle transparencia (`silueta`).
- La mano que frena un beso va al pecho o a la barbilla, nunca sobre la nariz.
- El 100 % arriba, para que se vean las caras; siempre «del grupo», porque el estudio tenía 19 personas.
- El letrero final entra cuando termina la voz, no encima del último subtítulo.

## Aprendido con los romanos (hecho con el escorpión como vara de medir)
- **Un solo sitio y un solo vuelo:** toda la historia pasa en una plaza (`videos/roma/roma.ts`, ROMA) y la cámara es una lista de claves (`KG` gancho con cortes, `KV` vuelo sin cortes). Nada de fondos sueltos.
- **Protagonista-objeto gigante** (la tinaja) presente casi siempre; al revelar, la cámara se ACERCA, no se aleja.
- Lo que la voz nombra cae, rebota y levanta polvo delante del protagonista (jabón, perfume, limpiador, el número cifra por cifra).
- Las personas que hay que escoger, a media pantalla cada una; saltan con cada número del reloj.
- Quitar de la ruta de la cámara a los peatones (`sin`): si no, pasan tapando la cara o el letrero.
- `ROMA.figura` = persona de pie con túnica o toga; `gente` = peatones con volumen que apoyan el pie; `pila`, `puesto`, `tela`, `chorro`, `tinaja` se reutilizan.

## REGLA FIJA (31-12-2026): «usa las características del video del escorpión en las otras animaciones»
- Todas: un protagonista enorme con volumen, mundo abierto, cámara que vuela casi sin cortes, pocas cosas que caen y rebotan, atardecer o noche de color. Referencia: `videos/escorpion`, `videos/roma`, y la segunda versión de `videos/cara`.
- **Velocidad:** «quita menos la velocidad cuando lo animes, porque los videos no son largos». Voz a 1,04–1,05 y respiros cortos (0,16 s como mucho); ni 1,08 ni normal con pausas largas.
- Las personas se ponen GIGANTES en el horizonte del mismo mundo (cortadas por el suelo), en vez de una escena aparte (`lejosC` en `cara/visuals.ts`).

## Lección: el cachalote (`videos/cachalote`, 1:03)
- `mar.ts` sirve para cualquier video de mar: cachalote con volumen, agua, fondo azul, burbujas, calamar, playa.
- Gancho: después del primer plano gigante, no alejarse de golpe; el protagonista llena el ancho hasta que se va el título.
- Cuando se dice su nombre, el protagonista va casi a ras del agua y llena la cabeza el ancho.
- Si algo se come a otra cosa, se ve ENTRAR en la boca y la boca se cierra antes de que salga lo siguiente.
- «Uno de cada cien»: se apagan los demás y se enciende solo ese.
- Lo escondido tiene que reconocerse (cara y cola de la sirena), a un lado del protagonista, nunca detrás.
- En una orden de terminal, nunca un `cat >` sin texto: se queda esperando para siempre.

## Lección: 438 días en el mar (`videos/lancha`, 2:29, primera historia larga)
- **PEDIDO (1-1-2027): «que el día no se vea naranja», que se vea «medio verde» como el mar de la lancha.** Cielos de día verde agua; nada de atardecer naranja si no lo pide. Paletas en `OCE.PAL`.
- **Velocidad en los largos:** pidió «un 7» → voz a 1,07. En los cortos sigue 1,04–1,05.
- `mundo.ts` (OCE) sirve para cualquier historia de mar: olas que tapan de verdad, tormenta, lancha con volumen, hielera, personas con ropa de hoy, barba y pelo que crecen, isla plana, barco gigante, globo terráqueo (en `v4.ts`).
- En historias largas el fallo es la lancha pequeña con media pantalla de agua: la persona mide al menos un tercio del alto y el punto lejano dura 1,5 s como mucho.
- Cada tramo cambia de sitio la cámara (cerca de la cara, desde detrás, a ras del agua), no solo el zoom. Las acciones se ven completas: cae, se hunde, se levanta.
- Lo que está sobre una isla va en la lista de la isla (`cosas`), o el mar lo tapa.
- Muerte real: cuerpo tapado, solo sonido de mar, despedida lenta y flores de espuma.
- Las escenas van en `v1…v5.ts` y los textos en `v9.ts`; `junta.sh` arma `visuals.ts`.

## VOZ LIMPIA (2-1-2027): «siento que hay algo raro en la voz»
- Causa: al subir la voz a −14 LUFS el limitador (0,66, rápido) le recortaba unos 9 dB y sonaba aplastada; además los efectos la pasaban en unos 40 medios segundos y el fondo subía y bajaba entre palabras.
- Mezcla nueva, usarla SIEMPRE: copiar el final de `videos/lancha/sonidos.py` y su `hacer.sh` (compresión suave de la voz, efectos con techo 10 dB por debajo mientras habla, bajada lenta, −15 LUFS, limitador 0,84). Velocidad con `atempo`, no con `rubberband`.
- Comprobación: la transcripción del final debe salir igual que el guion; si falla una palabra, algún efecto la está tapando.

## Lección: la ciudad bajo el hielo (`videos/hieloc`, 1:29, voz a 1,06)
- `nieve.ts` (NIV) sirve para nieve, túneles, casetas con letrero, soldados con parka, multitudes (dibujadas una vez y copiadas), reactor, avión y cine. `OCE.figura` ahora acepta `abrigo` (manga larga, guantes, bolsillos).
- El mismo personaje acompaña toda la historia (presenta, se asusta, apaga la luz): sin él, las escenas de cosas vacías aburren.
- El personaje mide casi medio alto al presentar el lugar; el plano lejano dura 1 s.
- Lo que vuela o anda mira hacia donde avanza; revisarlo siempre (el avión iba de espaldas).
- Lo que nunca existió (el tren de misiles) va dibujado como PLANO.
- Scripts sueltos: nunca nombres cortos como `h1.py` en la carpeta de trabajo; rompen otros programas.
- El volumen final se sube con `volume` + limitador suave, no con `loudnorm` (ya está en `hacer.sh`).

## Lección: encerrado en un baúl (`videos/baul`, 1:20, voz a 1,05)
- `carro.ts` (AUT) sirve para carros con volumen: baúl que se abre, vista de rayos X, luces, manija que brilla, calle, árboles y postes, de día y de noche.
- Con la tapa abierta se cambia el orden de lo que se dibuja (tapa, vidrio de atrás, personas): revisar cada toma con la tapa abierta en varios ángulos, sobre todo los muy de lado.
- Preguntas de A, B o C al principio y la respuesta después: la gente elige y se queda a ver.
- Primero sale el número solo; el nombre de la cosa, cuando la voz lo dice.
- `OCE.figura` acepta `codoAb` (codos hacia afuera) para encoger los hombros.

## REGLA FIJA (2-1-2027): «el movimiento del principio no debe ser el mismo que los otros videos; similar, pero de otras formas»
- Mismo nivel de fuerza en la cámara (rápida, con golpe), pero cada video arranca de una forma distinta. **Ya usado: NO repetir en el siguiente.**
  - Ojos en primer plano y alejarse: escorpión, cachalote, cara, 438 días. Gastado.
  - Bota que pisa y raja el hielo, subir por el cuerpo y caer por el suelo: ciudad de hielo.
  - Párpados que se abren desde adentro, oscuridad del baúl y salida por la cerradura a la calle de noche: el baúl.
- Ideas por usar: caer del cielo girando; seguir un objeto lanzado; salir de dentro de algo (boca, bolsillo, botella); correr a ras del suelo; dar la vuelta completa al protagonista; algo que rompe la pantalla.
- El final sigue volviendo al primer cuadro (bucle), así que se diseña junto con el inicio. Anotar aquí el arranque de cada video nuevo.

## Avance con porcentaje y pocos mensajes (pedido el 25-12-2026): en TODAS las animaciones
- **Pedido el 29-12-2026: no escribir cosas sin importancia, le gastan los créditos.** Al entregar: el video, las escenas y una o dos líneas con lo imprescindible (por ejemplo, el segundo de lo escondido). Sin mensajes intermedios, sin lista de arreglos.
- Mientras se dibuja, mandar solo un **cuadro con el porcentaje**, que va subiendo, con las últimas escenas dibujadas: `python3 core/avance.py videos/<tema> 25` espera hasta el 25 % y crea `rev/avance.png`. Mandarlo al 25, 50 y 75 % y, al final, el video.
- De vez en cuando, también las fotos de prueba de las tomas.
- Nada de mensajes largos ni explicaciones que no pidió: gastan su crédito.
- La revisión con agentes (inspector y director) se mantiene, antes del dibujo final.

## Subir a GitHub (confirmado por la persona el 24-12-2026 en los dos chats)
Cada animación terminada se sube a la rama `claude/determined-gates-hske7h`, sin forzar. Antes: `git fetch` y unir lo del otro chat, y revisar que no vayan claves ni datos personales. El repositorio es público. Los `.mp4` y los sonidos que se regeneran no se suben.
