# Mi abuela vendió la Luna — plan (2.5D cartoon, noche con neón)

**Idea:** una historia absurda contada como chisme: la abuela vende la Luna por internet, el comprador la devuelve y ahora la Luna llora en su armario. El objetivo es enganchar, hacer reír y que la gente comente si la vuelve a vender o la cuelga en el cielo.

**Look:** de noche, con luz de luna fría (`night`, una luz nueva del estilo), colores muy saturados y piezas de neón que brillan (rosa, cian, verde aurora). Siempre hay algo que se mueve.

## Reparto
- **Abuela** (`alGranny`): bajita y robusta (build `stout`), pelo blanco, chaqueta de punto magenta y vestido turquesa. Estados: `type` (sentada tecleando, sonrisa pícara), `laugh` (se ríe), `proud` (de pie, sonrisa), `open` (de pie abriendo el armario, susto), `sad` (preocupada, de noche).
- **Señor noruego** (`alNorse`): personaje original, alto, con bigote rubio, gorro blanco de lana y jersey rojo. Estados: `happy` (sonríe con la Luna) y `pajamas` (pijama azul, gorro de dormir y cara de sueño `dazed`).
- **Lobos** (`alWolf`, dibujo propio): tres lobos grises sentados de perfil; cuerpo, pecho claro, orejas en punta, hocico y cola. Estados: `sit` (mira a un lado), `confused` (cabeza ladeada), `howl` (hocico arriba, ojos cerrados, boca abierta).
- **La Luna** (`alMoon`): esfera amarilla brillante con cráteres y una cara dibujada encima. Estados de cara: `happy`, `ugly` (lado feo: tirita y ceño fruncido), `smug`, `sleep`, `cry` (lágrimas). Puede tener cualquier tamaño: enorme en el cielo y pequeña en el armario.
- **Accesorios:** portátil con pantalla cian brillante; ventana del anuncio (tarjeta con dibujo de la Luna, estrellas y una etiqueta de precio con «?»); cupones que caen; lágrimas; etiqueta de venta; reloj de neón a las 2.

## Sets (un solo mundo)
1. **Cuarto de la abuela** (origen, abierto por delante como una casa de muñecas): paredes moradas, suelo de tablas, ventana con estrellas, letrero de neón rosa con forma de luna, guirnalda de luces de colores, escritorio con portátil y taburete, armario de madera con dos puertas que se abren (dentro: abrigos y la Luna).
2. **Colina de los lobos** (x −40): pasto de noche, farola de neón cian y magenta que parpadea, tres lobos y unos árboles.
3. **Noruega** (x +40): suelo nevado, cabaña, pinos y una aurora boreal verde y rosa que ondula en el cielo.
4. **Cielo:** estrellas que titilan; la Luna gigante solo al principio. Después el cielo queda vacío.

## Cámara
- `crane`: de la Luna gigante baja hasta la abuela en su cuarto (gancho).
- `push`: acercamiento lento a la cara o la pantalla (siempre se mueve un poco).
- `snap`: zoom rápido con temblor en el remate («Pero eso no es lo raro»).
- `orbit`: giro lento alrededor de los lobos.
- `reveal`: retroceso desde un detalle.
- Cortes solo en saltos de lugar (cuarto, Noruega, colina) o en un remate.

## Lenguaje visual
- **Pop:** las tarjetas aparecen creciendo con rebote (0,3 s) y suena `pop`.
- **Brillo:** cuando la Luna «brilla demasiado» sube su brillo con un destello y suena `shimmer`.
- **Movimiento:** cambio de lugar rápido con `whoosh`.
- **Remate:** zoom de golpe con temblor de 7 cuadros y `scratch`.

## Sonido
- Música a 104 bpm en Re. Curva: `playful` (gancho y anuncio) → `playful` (cupones) → `curious` (cielo vacío) → `playful` (lobos) → `tense` (lo raro) → `playful` (lo devolvió) → `curious` (el armario) → `sad` (llorar) → `curious` (la pregunta) → `triumphant` (otro anuncio).
- Ambiente: `room` en el cuarto y `wind` en la colina y en Noruega.
