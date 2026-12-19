# El Hombre de Somerton — plan (3D documental de misterio)

- Audio: original/audio-completo.mp3 (148.85 s, ElevenLabs v4, completo) + 2 s de silencio = audio.mp3. words.json corregido: "Tamam, shoot" / "TAMAM SHUT" → "Tamam Shud"; "rubayat" → "Rubaiyat"; "Yajam" → "Jayam"; "destifró" → "descifró".
- Idea: un hombre aparece muerto en una playa sin nada que lo identifique; un papel escondido dice "el fin"; el libro de donde salió tiene un código que nadie descifró. En 2022 por fin tiene nombre, pero las preguntas siguen.
- Tono: noir documental, Adelaida 1948: amanecer frío en la playa, luz de lámpara cálida en la comisaría, papel viejo.
- Reglas: el hombre siempre de lejos, de espaldas o en penumbra, con respeto; nunca se ve su cara. La enfermera nunca aparece con cara ni nombre (solo una ventana encendida y una tarjeta "ENFERMERA"). El código del libro es de letras ilustrativas, no la copia real. "Carl Webb" va con "SEGÚN INVESTIGADORES (2022)". Documentos: recreaciones.
- Prefijo: `sm`. Versión ligera (notas): sin `p3Fur`, `MeshStandardMaterial`, sombras 1024.

## Reparto
- **smPerson** (texturizado, tela): figura articulada (cadera, rodillas, hombros, codos, cuello) de 1,78 m, traje de 1948. Variantes: **el hombre** (traje gris marrón, corbata, sin sombrero, pelo claro peinado), **paseantes** (pareja: él con sombrero, ella con vestido y abrigo), **policías** (uniforme azul oscuro con gorra), **detective** (gabardina y sombrero), **empleado de la estación** (chaleco). Poses: `walk`, `stand`, `point`, `recline` (sentado en la arena contra el muro, piernas estiradas, cabeza ladeada), `lean` (inclinado mirando), `hold` (brazos al frente).
- **Maleta** marrón de cuero con cierres, tapa con bisagra (0→1); dentro, ropa doblada con **etiquetas cortadas** (cuadraditos vacíos con bordes deshilachados).
- **Pantalón** con el bolsillo secreto (bolsillo relojero) y el **papel enrollado** que se desenrolla (0→1) y muestra "TAMÁM SHUD" impreso.
- **Libro** del Rubaiyat: tapa verde oscuro con letras doradas, se abre (0→1); la última página arrancada (borde roto); **contraportada** con 5 líneas de letras a lápiz (ilustrativas) y un número de teléfono borroso.
- **Coche** de los 40 (del mundo de la Dalia Negra) aparcado en el paseo.
- **ADN**: hélice doble luminosa que gira, tubo de muestra.
- **Tablero**: tarjetas (PLAYA, MALETA, TAMÁM SHUD, CÓDIGO, ENFERMERA) e hilos rojos hacia "?"; ficha final "CARL WEBB · 1905–1948" con silueta.

## Sets
1. **Playa** (origen): arena húmeda y seca, mar con olas en bucle (shader), muro de piedra a lo largo con escalones, paseo arriba con farolas y casas bajas; amanecer frío (`dawn`) y noche (`night`).
2. **Estación** (x 80): consigna de equipaje: mostrador de madera, estantes con maletas, lámparas colgantes, reloj, letrero "CONSIGNA · ADELAIDE STATION".
3. **Comisaría** (x 160): escritorio con lámpara verde, lupa, el pantalón, el papel, el libro, teléfono de baquelita; tablero en la pared.
4. **Laboratorio** (x 240): mesa blanca, hélice de ADN, tubos, monitor con barras; luz fría.

## Cámara
`push` lento sobre el muro; `orbit` alrededor de la maleta y del libro; `macro` sobre el papel; `board` frente al tablero; `rise` final que se aleja de la playa al amanecer.

## Lenguaje visual
Cartel de gancho en el cuadro 0: "¿QUIÉN ERA ESTE HOMBRE?" (amarillo + rojo). Fichas amarillas para datos, rojas para lo inquietante, sellos rojos para lo oficial, tarjetas de fecha con serifa, "TAMÁM SHUD" en letra impresa antigua que aparece con brillo.

## Sonido
Tempo 70, tono A. Ambiente: `wind` en la playa, `crowd` en la estación, `room` en la comisaría y el laboratorio. Curva: `dark` (gancho) → `curious` (playa, sin etiquetas) → `tense` (maleta, papel) → `wonder` (Rubaiyat) → `tense` (código) → `curious` (enfermera) → `calm` (ADN 2021) → `wonder` (nombre 2022) → `dark` (final con preguntas).
