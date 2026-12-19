# El dólar — plan del mundo (flat2d, prefijo `dr`)

**Idea:** el dólar sirve en casi todo el mundo no por ser el billete de un país, sino porque desde 1944 el mundo aprendió a usarlo (Bretton Woods, oro hasta 1971, mercados, bonos, comercio, reservas: 56,7 % según el FMI, 2T 2026).

**Look:** documental animado 2D cinematográfico. Fondos noche azul profundo / ámbar dorado, luz dramática con haces de luz y halos, sombras planas en tono oscuro del mismo color, viñeta. Paleta: verde billete, oro, azul noche, rojo de sellos, blanco papel.

## Reparto
- **Billete de dólar** (`drBill`): papel verde claro 600×260, marco verde oscuro, sello central con "$", "1" en las esquinas, "DÓLAR". Estados: quieto, volando (rota/oscila), brillando (halo), gigante sobre la Tierra.
- **La Tierra** (`drEarth`): océano azul, continentes verdes que giran (bucle), puntos de países que se encienden (`-d0..`), atmósfera.
- **El viajero** (`drPerson` con mochila, chaqueta naranja, gorra): personaje que se repite (gancho, mercado, final). Articulaciones: hombros (brazos `-aL`/`-aR`), cabeza `-hd`, piernas.
- **Vendedor** (delantal) con puesto de mercado (toldo rayado, fruta).
- **Delegados** (`drPerson` traje gris/azul, distintos tonos de piel) en la mesa de conferencias de Bretton Woods.
- **Presidente Nixon** (`drPresident`): hombre de traje oscuro, pelo oscuro, en un escritorio con micrófonos, bandera detrás, dentro de un televisor antiguo (1971). Sin caricatura.
- **Oro**: lingotes (`drGold`), balanza (`drScale`: brazo que se inclina), cadena dólar–oro que se rompe (`drChain`).
- **Ciudad** que crece (`drCity`, edificios que suben), **bolsa** con columnas y cinta de cotizaciones (`drExchange`), **gráfico** que sube (`drChart`), **bono** (`drBond`).
- **Comercio**: barco portacontenedores (`drShip`) sobre mar en bucle, avión de carga (`drCargo`), mapa del mundo con rutas (`drMap`).
- **Bancos centrales**: edificio (`drBank`), bóveda (`drVault`, puerta que gira y se abre), tarta de reservas (`drPie`, 56,7 %).
- **Petróleo**: barriles (`drBarrel`) y el iceberg (`drIceberg`): punta "PETRÓLEO", parte sumergida enorme "MERCADOS · BONOS · RESERVAS · CONFIANZA".
- **Monedas rivales** (`drCoin` €, ¥, £, ₹) alrededor del pedestal del dólar (`drPodium`).
- **Guerra**: ciudad en ruinas con humo (`drRuins`) y grúas que reconstruyen (`drCrane`).

## Escenarios
espacio (estrellas), mercado de día cálido, ciudad en ruinas (gris-ámbar), hotel de Bretton Woods entre montañas (amanecer), sala de conferencias (luz cálida de lámparas), bóveda de oro (dorado), estudio de TV 1971 (gris azulado), Wall Street (noche con luces), océano (atardecer), sala del banco central (azul frío), estudio final (noche con haz de luz).

## Cámara (2D)
Cada escena tiene un movimiento continuo (zoom lento con `#zw`, paneo o travelling de capas a distinta velocidad = parallax) y uno o dos cambios en sus palabras clave cada 2–4 s (aparece un elemento, empujón de zoom, destello de luz). Transiciones por objeto: el billete y la Tierra conectan gancho → mundo; el oro conecta bóveda → balanza → cadena; la bolsa conecta con los bonos.

## Lenguaje visual
- Etiqueta (`drTag`): píldora amarilla/roja que entra con rebote (0,26 s).
- Sello (`drStamp`): dos líneas grandes, golpe con escala 1,6→1 (0,25 s) — para **1944 — BRETTON WOODS**, **1971 — EL FIN DE LA CONVERTIBILIDAD EN ORO**, **56,7 % — RESERVAS MUNDIALES EN DÓLARES**.
- Contador (`drCounter`): números que suben.
- Destello (`drFlash`), haces de luz giratorios (`drRays`), polvo dorado flotando.

## Sonido
Tempo 84, tonalidad D. Curva: curious (gancho/pregunta) → wonder (la historia) → sad/dark (guerra) → calm/epic (Bretton Woods, oro) → tense (1971, Nixon) → curious (¿por qué?) → energetic (mercados, comercio) → epic (56,7 %) → curious (petróleo/secreto) → triumphant (final). Ambiente: crowd (mercado, bolsa), wind (guerra, océano), room (conferencia, TV, banco). Efectos: hit en fechas, impact en sellos, pop en etiquetas, whoosh en billetes que vuelan, scratch en la ruptura de 1971, shimmer en el oro.
