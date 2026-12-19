# El Paso Dyatlov — plan (3D documental de misterio)

- Audio: original/audio-completo.mp3 (157.07 s, ElevenLabs v4, completo y sin cortes) + 2 s de silencio = audio.mp3. words.json corregido: "Paso de Adloff" → "Paso Dyatlov"; "Mayo" → "mayo"; "Rusa" → "rusa".
- Idea: nueve jóvenes expertos cortan su tienda desde dentro y huyen en la nieve; la versión oficial de 2020 dice que fue una avalancha de placa, pero muchos no lo aceptan. Tono: thriller documental, frío, noche azul, linterna cálida.
- Reglas: nunca se muestran cuerpos ni heridas (solo lugares, marcas y documentos). Las nueve personas se ven de lejos o de espaldas, con respeto, y sin copiar caras reales. Las teorías llevan la etiqueta "TEORÍA"; la avalancha, "CONCLUSIÓN OFICIAL 2020". Los documentos son recreaciones ilustrativas.
- Prefijo de nombres: `dy`. Versión ligera (notas): sin pasto `p3Fur`, `MeshStandardMaterial`, sombras de 1024, árboles simples (conos).

## Reparto
- **dyPerson** (texturizado, tela con trama): esqueleto de cadera, rodillas, hombros, codos, cuello (como en Dalia Negra), proporciones de adulto de 1,75 m, pero con ropa de invierno: anorak acolchado más ancho que el pecho, capucha o gorro de lana con pompón, mochila con saco enrollado, mitones. Partes que se ponen y se quitan (`gear`): `coat` (sin anorak queda un suéter de lana más delgado), `boots` (botas de fieltro / calcetines de lana gris), `skis` (dos esquís de madera bajo los pies), `poles` (bastones), `pack`. Poses: `walk` (paso pesado en nieve), `ski` (desliza, brazos con bastones), `run` (huye), `wave` (brazo arriba), `hug` (brazos cruzados de frío), `sit`, `probe` (busca con pértiga).
  - **Los 10 excursionistas**: anoraks de colores apagados distintos (rojo ladrillo, azul, verde musgo, gris, marrón, mostaza…). **Igor** (el primero, anorak rojo) y **Yuri Yudin** (anorak azul claro, el que regresa).
  - **Rescatistas** (4): abrigos gris oscuro, gorro de piel con orejeras, pértigas largas.
- **dyTent** (texturizado, lona): tienda larga de cumbrera (4 m × 1,8 m × 1,1 m de alto) con bastones de esquí de soporte en los extremos, vientos. Estados: `lit` 0→1 (linterna dentro, la lona brilla cálida), `snow` 0→1 (medio enterrada: la cumbrera se hunde y un montículo de nieve cubre el lado de arriba), `cut` 0→1 (tres cortes verticales aparecen uno tras otro en el lado de abajo; por ellos sale luz si está encendida; las solapas tiemblan con el viento). Una copia pequeña sirve de maqueta.
- **Dentro de la tienda**: fila de botas de fieltro, mochilas, abrigos doblados, una olla con comida (estado `items` 0→1, aparecen uno tras otro).
- **Huellas** (`dyTracks`): pares de pisadas pequeñas de calcetín, hundidas en la nieve, que bajan la ladera en fila desde la tienda; aparecen progresivamente (0→1). Una huella gigante genérica (teoría de "criaturas").
- **Placa de nieve** (`dySlab`): bloque de nieve de 8 × 0,5 × 5 m sobre la pendiente, arriba de la tienda; grieta que brilla (estado `crack`) y luego se desliza sobre la tienda (0→1) con polvo de nieve.
- **Cedro**: tronco grueso con corteza (texturizado), copa ancha de conos oscuros con nieve. **Fogata apagada**: troncos cruzados, piedras, brasas que laten.
- **Banderitas rojas**: estacas con bandera en la línea entre el cedro y la tienda.
- **Teorías**: estela de cohete en el cielo (línea brillante naranja), tres luces/orbes sobre la cresta, huella gigante.
- **Documentos** (recreaciones): expediente 1959 con estado de página `nombre|estado|sello`, informe forense (solo texto rayado, "HERIDAS GRAVES" / "SIN MARCAS EXTERNAS"), carpeta 2020 de la fiscalía, mapa de la ruta con la tienda, el cedro y el barranco.
- **Tablero**: 9 tarjetas con silueta (sin caras) y el apellido de cada uno; tarjetas de teoría (MILITARES, PRUEBAS SECRETAS, LUCES, CRIATURAS) con hilo rojo; signos de interrogación.

## Sets (un solo escenario, lugares lejos entre sí)
1. **Ladera** (origen): nieve con ondas de viento y brillo, pendiente que baja hacia +z; la tienda en (0,0); montañas redondeadas y picos al fondo; cielo con estrellas y luna; nieve que vuela con el viento (siempre en bucle). Luz: `night` (luna azul), `day` (gris de búsqueda), `dusk` (rosa frío del atardecer para la marcha).
2. **Bosque** (x 80): nieve llana, 6 abetos simples, el cedro grande, la fogata. Luz `night` o `day`.
3. **Barranco** (x 160): dos taludes nevados con rocas, arroyo oscuro, nieve que se derrite (mayo), abedules sin hojas, rescatistas en el borde con una bandera. Luz `may` (gris claro).
4. **Oficina** (x 240): despacho soviético: escritorio, lámpara verde, expediente, mapa en la pared, tablero, ventana con nieve. Luz `in`.
5. **Maqueta** (x 320): fondo oscuro con un bloque de ladera en capas (corte), maqueta de la tienda y la placa que se desliza (estudio de 2021).

## Cámara
- `push`: se acerca lento a la tienda. `crane`: sube desde el suelo y abre la ladera. `track`: sigue a la fila de esquiadores de lado (tres cuartos). `low`: a ras de nieve, sobre las huellas. `desk`: sobre el expediente. `board`: frente al tablero. Siempre con un pequeño movimiento de mano; todo dentro de la zona segura.

## Lenguaje visual
- Cartel de gancho en el cuadro 0: "¿QUÉ LOS HIZO HUIR?" (amarillo + rojo), se encoge de golpe.
- Etiqueta arriba en dorado (`.label`), subtítulos grandes palabra a palabra con números y palabras clave en amarillo.
- Fichas (`dyTag`) amarillas para datos, rojas para lo inquietante; sellos rojos (`dyStamp`) para lo oficial; tarjetas de fecha grandes con serifa (`dyCard`); termómetro "-30 °C"; contador de personas (10 → 9). "TEORÍA" en morado; "CONCLUSIÓN OFICIAL" en verde.

## Sonido
- Tempo 72, tono D. Ambiente `wind` en la montaña, `room` en la oficina.
- Curva: abre `dark` (gancho) → `curious` (contexto, el grupo) → `sad` (Yudin, los nueve) → `tense`/`dark` (búsqueda, tienda cortada, cedro, barranco) → `curious` (teorías) → `calm` (la ciencia, 2020/2021) → `dark` (final abierto).
- Efectos: `hit` en sellos, `thump` en golpes graves, `whoosh` en tarjetas de fecha, `riser` antes de cada re-gancho, `pop` en fichas, `impact` en "cortada desde dentro" y en la avalancha, `tick` en cada objeto de la tienda.
