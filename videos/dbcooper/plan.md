# D. B. Cooper — plan del mundo (2.5D cartoon)

Idea: el único secuestro aéreo sin resolver de EE. UU.: un hombre tranquilo cobra 200 mil dólares, salta de un avión en una tormenta y desaparece para siempre.

Estilo: 2.5d_cartoon, con un modo de luz **night** añadido al estilo (luna fría, sombras azules) para la tormenta y el FBI.
Prefijo de nombres: `db`.

## Reparto (personajes dibujados)
- **Cooper** (`DB_COOPER`): adulto, traje y pantalón casi negros (#22252e), pelo oscuro, piel clara. Lentes oscuros: tarjeta propia pegada a la cara. Expresiones: neutral (tranquilo), stern (amenaza), smile_closed (se sale con la suya).
- **Azafata** (`DB_ATT`): uniforme azul (#2d6fb8) con falda, pelo castaño. Expresiones: smile, nervous, shock.
- **Agentes del FBI** (`dbAgent(i)`): traje gris, 3 variantes de piel. stern / nervous.
- **Pasajeros** (`dbPax(i)`): ropa de los 70, colores apagados, solo de fondo.
- **Niño de 1980** (`CT.KID`): smile → shock → laugh.
- **Periodista** (`dbReporter`): camisa clara, nervous.

## Objetos (3D salvo que diga tarjeta)
- **Avión** (`dbPlane`): trirreactor blanco con franja turquesa, cola en T turquesa, 3 motores atrás, ventanillas que brillan, **escalera trasera** bajo la cola que baja (estado `stair` 0..1), luces de navegación (roja/verde) y estroboscópica. ~40 m de largo.
- **Cabina** (interior): pasillo, filas de asientos, ventanillas con cielo, techo con luces; asiento del fondo con la corbata.
- **Maletín**: se abre (tapa 0..1), dentro cilindros rojos y cables.
- **Dinero**: fajos verdes (bolsa), billetes como tarjetas que vuelan; billetes podridos en la arena.
- **Paracaídas**: mochila (3D) y cúpula (tarjeta dibujada) que se abre (0..1).
- **Boleto**: tarjeta con "$18.52".
- **Nota**: tarjeta de papel doblado.
- **Corbata**: tarjeta plana sobre el asiento.
- **Expediente** con sello CERRADO; tablero de pistas con fotos "?" e hilos rojos.
- **Periódico**: tarjeta con "D. B. COOPER" y "D. B." tachado.

## Sets (todos en una sola escena, separados)
1. **Aeropuerto** (x 0): pista y plataforma, terminal con ventanales iluminados, torre de control, letreros de neón, el avión en la puerta. Luz golden (Portland) o night con lluvia (Seattle).
2. **Mostrador** dentro de la terminal (x 0, z 40): mostrador, reloj neón, ventanal con atardecer.
3. **Cabina** (x 300): interior del avión. Luz golden por las ventanillas o night con luces de techo.
4. **Cielo y bosque** (x −400): suelo de bosque con cientos de árboles en cono, río, el avión volando a y 70 entre nubes con lluvia y relámpagos.
5. **Río Columbia** (dentro del set 4, orilla de arena): golden en 1980.
6. **Oficina del FBI** (x 700): escritorio, lámpara, tablero de pistas, ventana con neón rojo/azul. Night.

## Cámara
Grúa que baja sobre el aeropuerto; seguimiento lateral de Cooper; push-in a su cara; snap zoom en "bomba"; vuelo junto al avión en la tormenta; seguimiento de la caída (mira un poco adelante); pull-back en el bosque; órbita en la oficina.

## Lenguaje visual
- Carteles HTML grandes que entran de golpe en la palabra exacta (amarillo/rojo/blanco).
- **Re-ganchos** cada 10–15 s: "¿UNA BOMBA?", "Y SALTÓ", "NUNCA LO ENCONTRARON", "9 AÑOS DESPUÉS", "¿MURIÓ?", "CASO CERRADO".
- Relámpago: destello blanco 0,5 + rayo dibujado + temblor de cámara.
- Neón: tubos de color con halo aditivo.

## Sonido
Tempo 88, tono Re menor. Curva: misterio (curious) → tensión (tense) en la bomba → épico (epic) en el salto → oscuro (dark) en la búsqueda → wonder en el río → curious en las preguntas → dark en el FBI → closing.
Ambiente: room (terminal, cabina, oficina), wind (cielo, bosque), forest (búsqueda y río).
