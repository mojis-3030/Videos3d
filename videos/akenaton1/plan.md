# Akenatón, parte 1: el faraón que desafió a los dioses (3D, 80 s)

Idea: hace 3.300 años, Egipto adoraba a cientos de dioses y los sacerdotes de Amón eran casi tan poderosos como el faraón; un joven rey, Amenhotep IV, se cambió el nombre a Akenatón y puso en el centro a Atón, el disco del sol: un hombre contra miles de años de tradición.

Tono: documental histórico, cinematográfico. Luz dorada, sombras profundas, polvo en el aire, cámara lenta y suave. Todo en vertical 9:16. Nada moderno, nada de fantasía: arquitectura, ropa y objetos del Imperio Nuevo (dinastía XVIII). Prefijo de nombres en el código: `ak`.

## Reparto (todas las personas comparten un mismo esqueleto: `akPerson`)
Esqueleto: raíz en los pies · cadera (pelvis) · cintura (el torso se dobla para la reverencia) · cuello · cabeza · hombros, codos, muñecas · caderas, rodillas, tobillos. Torso más ancho en los hombros que en la cintura, brazos y piernas que se afinan, manos con pulgar, pies con forma. Altura adulta 1,78 m; niñas 0,55 de eso.
Poses (`pose`): `stand`, `walk` (ciclo por fase), `sit` (trono), `bow` (reverencia: cintura 35-60°, brazos al frente), `raise` (brazos alzados hacia el sol, palmas arriba, la pose de Amarna), `announce` (brazo derecho alzado al frente, el otro al pecho), `offer` (brazos al frente con un objeto), `hold` (una mano baja, de la mano de alguien). Transición entre poses con `k` (0..1), 0,5 s.
Cara: ojos almendrados con kohl negro, cejas, nariz, labios, orejas; párpados que parpadean solos (desde t, por semilla).

- **Akenatón** (héroe, con textura): piel morena rojiza; rostro alargado, mentón largo, labios gruesos, ojos rasgados (estilo de Amarna, no caricatura). Corona azul *jepresh* con discos dorados y cobra *ureo* en la frente; barba postiza fina; collar ancho *usej* (oro, lapislázuli, cornalina, turquesa); faldellín de lino plisado blanco con delantal; brazaletes de oro. Joven (unos 20 años). EXACTAMENTE igual en las 3 partes.
- **Nefertiti** (para el disco de Atón y para las partes 2 y 3): piel algo más clara; corona azul de copa plana con banda dorada y ureo; collar ancho; vestido largo de lino plisado casi transparente con faja roja. Cuello largo, rostro sereno.
- **Hijas** (2 pequeñas): cráneo alargado rapado con mechón lateral de la juventud, vestido de lino.
- **Faraón antiguo** (los reyes de antes): corona *nemes* a rayas azul y oro, barba postiza, faldellín. Solo para "cada faraón se inclinó".
- **Sacerdotes de Amón** (6): cabeza rapada, falda larga de lino blanco; el sumo sacerdote con piel de leopardo sobre el hombro. Llevan incensario de brazo (mango con mano de bronce y copa con humo).
- **Estatuas de dioses** (piedra arenisca pintada, gastada): Amón (humano, corona plana con dos plumas altas), Horus (cabeza de halcón con disco solar), Anubis (cabeza de chacal), Thot (cabeza de ibis), Hathor (cuernos con disco). Hechas con el mismo esqueleto y material de piedra.
- **Colosos sentados**: el mismo cuerpo en pose `sit`, piedra, 9 m de alto, a los lados de la entrada del templo.
- **Amón dorado del santuario**: estatua de oro de Amón (1,4 m) sobre pedestal, en la oscuridad del santuario.
- **Atón**: disco solar dorado que brilla, con rayos largos que bajan y terminan en manitas; algunas manos sostienen el *anj* (signo de vida) frente a la cara del rey y la reina. Estado `k` 0..1: los rayos crecen desde el disco.
- **Ofrendas**: haces de trigo (campos), un toro de cuernos largos en estatuilla (ganado), lingotes y vasos de oro (oro). Aparecen con un golpe.
- **Cartucho**: óvalo con jeroglíficos tallados en un muro; estado `old` (nombre antiguo, piedra), `crack` (se cincela y se cae), `new` (nuevo nombre, dorado con el sol).
- **Trono**: silla dorada con patas de león, sobre una tarima con escalones.

## Escenarios (un escenario compartido, dos vistas)
- **Exterior (valle del Nilo, `AK.ext`)**: desierto con dunas, el Nilo que serpentea con brillo de sol, franjas verdes de cultivo y palmeras a sus orillas, montañas de Tebas al fondo, pirámides en el horizonte lejano. En el centro el templo: avenida, dos obeliscos, dos colosos sentados, el pilono (puerta monumental) con mástiles y banderas, muros con relieves pintados. A un lado, el patio abierto de Atón (sin techo, filas de altares). Al otro, la terraza del palacio con el trono bajo un toldo de lino y columnas. Luz: sol bajo dorado, sombras largas, cielo azul profundo a naranja en el horizonte, niebla cálida. Movimiento: agua que brilla, banderas al viento, polvo que flota, humo de altares.
- **Interior (templo de Amón, `AK.int`)**: sala hipóstila de columnas gigantes con capitel de papiro y relieves pintados, techo con ventanas altas de donde bajan rayos de luz con polvo, suelo de piedra, al fondo el santuario oscuro con la estatua dorada de Amón y lámparas de aceite. Luz: casi oscuro, rayos dorados y fuego. Movimiento: polvo en los rayos, llamas, humo de incienso.

## Cámara (tomas con nombre)
- `aerial`: dron alto sobre el Nilo, avanza lento y baja hacia el templo.
- `crane`: grúa que sube por el pilono o los colosos (contrapicado, se ven gigantes).
- `dolly`: avance lento hacia un personaje (empuja 0,2-0,3 % por cuadro).
- `orbit`: giro lento alrededor del personaje o del disco.
- `low`: plano bajo, contrapicado, para el poder (sumo sacerdote, el rey alzando los brazos).
- `insert`: plano detalle (oro, cartucho, manos de Atón).
Todo lo importante dentro de x 80-1000, y 160-1600.

## Lenguaje visual
- Rayos de luz dorada = lo divino / Atón. Sombra fría azulada = Amón, el poder viejo.
- Revelación: destello suave (0,5 máx.) y golpe de cámara pequeño.
- Temblor: polvo que cae del techo + sacudida de cámara.

## Sonido
- Tempo 72, tonalidad D (re). Curva: maravilla (Egipto) → misterio/tenso (Amón, sacerdotes) → curioso (el joven rey) → tenso (lo impensable) → épico (Akenatón) → maravilla (el disco) → oscuro (tiemblan) → épico (final).
- Ambiente: `wind` en el exterior, `room` en el templo.
- Efectos: `impact` = revelación grande, `shimmer` = luz de Atón, `pop` = aparece una ofrenda, `thump` = golpe de piedra, `riser` = tensión que crece, `whoosh` = cambio de lugar.

## Final: puente a la parte 2 (pedido por la persona)
Tras "…miles de años de tradición" el video sigue ~3,5 s: la imagen se oscurece despacio sobre Akenatón bajo el sol, y aparece de golpe el cartel "¿POR QUÉ LEVANTÓ UNA CIUDAD ENTERA EN MEDIO DEL DESIERTO?" + "👉 PARTE 2" (amarillo y rojo, como el gancho), con un golpe grave. Se añade con ffmpeg tras el render (cuadro final congelado y oscurecido + texto), sin inventar historia: la parte 2 trata de Ajetatón.
Gancho del inicio (cuadro 0): "¿UN FARAÓN CONTRA LOS DIOSES?".
