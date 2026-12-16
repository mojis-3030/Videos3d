# 1MDB: el fondo que se perdió (3D documental de investigación)

Idea: un fondo creado para hacer crecer Malasia terminó, según las investigaciones, en un rastro de dinero por medio mundo: lujo, Hollywood, un superyate y condenas. Tono: thriller documental, noche, luz dura de lámpara, oro y verde dinero.

Personas reales (Jho Low, Najib Razak, Riza Aziz, DiCaprio, Roger Ng, Tim Leissner): **nunca se copia su cara**. Se representan con figuras 3D en traje, de espaldas, a contraluz o en silueta, con su nombre en los títulos y en las fichas del tablero. Sin logotipos de empresas reales (Goldman Sachs, el estudio de cine): solo el nombre en el título. Todo lo dicho es lo que dice la narración; los títulos usan "según EE. UU." donde la narración lo dice.

## Reparto (todo con prefijo `md`)
- **mdPerson** (textured): esqueleto de 14 articulaciones (igual al de Akenatón: pelvis, columna, cuello, hombros, codos, muñecas, caderas, rodillas, tobillos), proporciones de adulto 1,78 m. Traje: chaqueta con solapas (tela con trama), pantalón, camisa blanca, corbata, zapatos de cuero brillante. Cabeza lisa sin rasgos reconocibles (figura de maniquí, piel oscura mate); cabello como casquete. Variantes: `suit` (gris carbón, azul marino, negro), `dress` (vestido de fiesta largo, dorado o rojo). Estados: stand, walk (fase), point, hands-in-pocket (`pocket`), raise-glass (`toast`), sit, bowhead.
- **Documentos** (textured): hojas de papel envejecido 21×29,7 cm con texto impreso (canvas 1024), sellos rojos, tablas de cifras; `mdDoc` se despliega (doblez que se abre 0→1). Carpetas manila con pestaña y etiqueta (`mdFolder`, tapa con bisagra 0→1).
- **Billetes**: fajos verdes genéricos "100" (no copia de un billete real), con banda de papel; monedas de oro; lluvia de billetes (swarm).
- **Joyas**: collar de diamantes (esferas brillantes), reloj de oro, cajas de cristal vacías = "empresas pantalla" (`mdShell`, cubos de vidrio con etiqueta, vacíos).
- **Sellos**: sello de goma que golpea y deja "INCAUTADO", "VENDIDO", "CONDENADO", "CULPABLE" (rojo, 0,5 s).
- **Mapa** (textured): mesa-mapa del mundo con continentes en relieve (polígonos simplificados, extruidos), océano oscuro con retícula; ciudades con pin de luz; rutas en arco (tubos) con pulsos de luz que viajan (`mdRoute.grow(k)`). Mini bancos (columnas + frontón) y cubos de empresa que aparecen en las rutas.
- **Ciudad (Kuala Lumpur)**: torres con ventanas (shader), dos torres gemelas genéricas, edificio de gobierno con cúpula, bandera de Malasia, grúas; torre del fondo con letras "1MDB" luminosas (texto plano, sin logo).
- **Fiesta de lujo**: suelo de mármol, columnas doradas, lámpara de araña, torre de copas de champán, bokeh, ventanal a la ciudad.
- **Set de cine**: cámara de cine en trípode con dolly, focos, claqueta (texto genérico), rollos de película, sillas de director.
- **Mar**: océano al atardecer (shader de olas), superyate genérico blanco de 90 m con 4 cubiertas y ventanas oscuras, estela.
- **Tribunal**: columnas de mármol, estrado de madera, martillo de juez, expedientes, urna de votos.
- **Tablero de investigación**: corcho con fotos (siluetas), fichas con nombres, hilo rojo que conecta y converge al centro.

## Sets (vistas de un mismo escenario, `st.view`)
1. `desk`: despacho oscuro, escritorio de nogal, lámpara de banquero verde (luz cálida dura), tablero de corcho detrás, polvo en la luz.
2. `map`: sala oscura, mapa-mesa iluminado desde arriba, rutas cian/doradas.
3. `city`: Kuala Lumpur al atardecer/noche, cielo degradado, ventanas encendidas.
4. `lux`: ático de fiesta, dorado y mármol, luces cálidas, bokeh.
5. `film`: plató negro con focos, humo.
6. `sea`: océano al atardecer.
7. `court`: sala de tribunal de mármol y madera, luz fría de ventanales.

## Cámara
Tomas lentas con empuje (dolly in), grúa, órbita, y entradas rápidas (whip) en los golpes. Profundidad: primer plano desenfocado por niebla/oscuridad. Sujetos entre y 600 y 1500.

## Lenguaje visual
- Dinero = verde + oro. Rastro = línea de luz cian que viaja. Golpe judicial = sello rojo o martillo + sacudida + tinte rojo.
- Cifras clave como tarjeta de estadística (4.500 millones; 2009; 2018; 2022).

## Sonido
- 70 BPM, re menor (D). Curva: tense (gancho) → curious (el fondo) → tense (la red) → playful-oscuro (lujo, Hollywood) → dark (caída, tribunal) → epic (cierre).
- Ambiente: room en despacho/tribunal, crowd en la fiesta, wind en el mar y la ciudad.
- SFX: billetes = whoosh; sello y martillo = hit/impact; ruta que se enciende = zip; revelación = riser/shimmer.

## Final
Gancho inicial con cartel "¿DÓNDE TERMINARON 4.500 MILLONES?" (amarillo/rojo, desde el cuadro 0).
