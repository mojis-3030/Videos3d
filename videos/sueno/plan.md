# Sueño: qué le pasa a tu cerebro cuando dejas de dormir (3d, texturas nítidas, todo en movimiento)

Idea: sin dormir, el cerebro se degrada hora por hora: se acumula adenosina (sueño), a las 17 h reaccionas como con unas
copas, a las 24 h la amígdala se dispara (+60 %), sin dormir no se lava la basura tóxica, partes se apagan (microsueños),
al segundo día alucinas. Récord 11 días. Mensaje: duerme.

Hook (frame 0): close-up del cerebro mareado con ojeras, estrellas girando, reloj rojo "24:00" detrás, flash rojo y
sacudida; en "borracho" se tambalea con ojos en espiral. Cartel "¿BORRACHO SIN BEBER?" (amarillo + rojo) los primeros
3 s, encima con ffmpeg, en la franja baja (y ~1250–1500) para no tapar la cara.

## Reparto (todos los nombres empiezan con `sn`)
- **Neuro, el cerebro** (original, TEXTURADO, héroe): ~1 m de ancho, rosa (#f29fb5) húmedo, circunvoluciones por shader
  (surcos oscuros con relieve) y surco central. Ojos grandes al frente (blanco + iris azul + pupila + brillo), párpados
  superiores (abierto → cerrado), ojeras moradas, cejas (normal / enojadas / cansadas), boca (sonrisa, mueca, bostezo
  abierto). Tronco cerebral corto abajo. Brazos cortos con esqueleto: hombro, codo, muñeca, mano de mitón con pulgar.
  Estados de superficie: `tired` (gris apagado), `angry` (rojo + brillo), `dirty` (manchas verdes-marrón), `off`
  (parches que se apagan a negro, celdas), `wash` (banda azul que lo recorre), `glow` (brillo rosa). Poses de brazos:
  `rest`, `head` (manos a la cabeza, mareo), `fists` (puños arriba, rabia), `thumb` (pulgar arriba), `stretch` (bostezo).
  Pupilas `spiral` (mareo). Flota con un vaivén suave; `wobble` lo tambalea.
- **Reloj digital** (mesa de noche): pantalla con números nítidos (canvas 512): "24:00", "17:00", "36:00", "48:00".
- **Reloj de pared** analógico: manecillas que giran rápido ("hora por hora").
- **Reloj de arena** (textura de vidrio + arena morada): `level` 0..1 pasa arriba → abajo.
- **Medidor de reacción** (velocímetro): aguja de RÁPIDO (verde) a LENTO (rojo).
- **Dos copas** (vidrio + líquido ámbar) que caen con resorte.
- **Estrellas de mareo** (5 estrellas amarillas girando sobre la cabeza).
- **Vapor** (bolas blancas que salen y se desvanecen), **signo !**, **cheque ✔**, **corazón**, **Z** flotantes.
- **Calendario** de hojas: pasa hojas hasta "11".
- **Señal de peligro** (triángulo amarillo con !).
- **Sombra alucinación** (original): mancha negra con dos ojos brillantes, ondulante.
- INTERIOR: **neuronas** (soma con textura + dendritas en tubo), **axones** con pulsos de luz, **adenosina** (orbes
  morados que se acumulan), **amígdala** (almendra roja texturada que late), **basura tóxica** (grumos verde-marrón),
  **líquido** (orbes y cinta azul translúcida que barre de izquierda a derecha).

## Sets
- **Cuarto** (st.scene): noche azul, piso de madera texturado, pared con papel tapiz de rayas, ventana con luna y
  estrellas (cielo → amanecer naranja con `dawn`), cama con cobija de tela, mesa de noche con reloj digital y lámpara
  cálida, reloj de pared. Luz: luna fría + lámpara cálida.
- **Interior** (view 2): espacio morado-azul oscuro con niebla, red de neuronas, motas flotando.

## Cámara (siempre moviéndose)
Órbita lenta, punch-in (empuje rápido + giro), grúa, dolly entre neuronas, sacudida en golpes, tilt holandés.

## Lenguaje visual
Morado = adenosina/sueño, rojo = alarma/amígdala/rabia, azul = limpieza, verde-marrón = basura, amarillo = datos.

## Sonido
100 BPM en D. curious (gancho) → calm (adenosina) → tense (17h/24h) → epic (60 %) → tense → wonder (se lava) → dark
(apagones, alucinaciones) → epic (récord) → triumphant (duerme). sfx: impact = golpes grandes, tick = reloj,
pop = aparece algo, shimmer = limpieza, thump = basura/latido, scratch = giro, riser = alucinación.
