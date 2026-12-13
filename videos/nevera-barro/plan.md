# Nevera de barro sin electricidad (3d)

Idea: con dos macetas de barro sin pintar, arena, agua y un trapo de algodón se hace una nevera que enfría sin luz
(el agua se evapora por el barro y se lleva el calor, como el sudor). Tutorial en 5 pasos.

Hook: desde el cuadro 0, la nevera terminada (trapo encima) soltando vapor, con un termómetro al lado que baja de rojo a
azul, y el cartel "¿NEVERA / SIN LUZ?" (amarillo + rojo) ya visible y grande. "¡Sí existe!" = destello y la cámara gira.
Retención: "PASO 1/5…5/5" grande arriba, etiquetas amarillas en la palabra exacta, cada pieza cae con un golpe,
la arena cae en cascada, el barro se oscurece al mojarse, un corte por la mitad para ver por dentro cómo sale el calor.

## Cast (all names start with `nb`)
Units: metres, real size. Pots stand on a wooden table top (y 0).
- **Big pot** (textured hero): unglazed terracotta (orange-brown, pores, wheel rings, speckles); darker and blotchy when
  wet (`uWet`). Lathe profile with wall thickness, rim lip, a hole in the bottom. H 0.36, top r 0.23.
  Built as two halves (front z>0, back z<0) + two cut faces, so it can be shown cut in half (`cut`).
- **Small pot**: same, H 0.27, top r 0.155. Sits on the sand layer so both rims are at the same height.
- **Sand**: layer disc inside the big pot, then the ring between the pots rising to the top (sand shader: grains,
  darker when wet, `uWetS`); the cut face of the sand in the cut view. A cascade of grains (p3Swarm) from a scoop.
- **Sand bag** (burlap sack, open, sand on top), **watering can** (green, spout, stream + drops), **cotton cloth**
  (cream with blue stripes; folded, or draped over the rim: CPU-deformed grid), **corks** (cork texture), a lump of clay.
- **Painted pot** (glossy blue) for "sin pintar", crossed out with a red ✗ label.
- **Fruits and vegetables**: tomatoes, carrots, a lemon, a green pepper.
- **Thermometers**: glass tube on a white board, liquid colour from red (hot) to blue (cold).
- **Effects**: vapor puffs (soft white sprites rising), heat particles (orange glows leaving the inner pot),
  water droplets (blue) crossing the sand and the clay, wind streaks, labels (yellow pills), glow rings.
- **Awning** (striped canopy) that slides in to make shade.

## Set: a sunny patio corner (`nbInit`)
Wooden table top (plank shader), a whitewashed stucco wall behind (plaster shader) with a terracotta tile skirting,
a potted green plant, warm low sun with soft shadows, warm sky.

## Camera shots
`hero-push`: low 3/4 push-in on the finished fridge. `orbit`: orbit around the pots. `table-top`: high over the
materials. `bottom-up`: pots upside-down seen from above (holes). `cut-front`: straight on the cut-in-half pots
(the science view). `close-rim`: close on the rim (sand, water, cloth). `wide-shade`: wider, awning comes in.

## Visual language and sound
Pieces fall + thump/pop; labels pop with tick; flash (≤0.55) at milestones; sand = scratch; water = shimmer/whoosh;
heat leaving = riser. Music 104 bpm, key F. Curve: curious hook → playful materials/steps → wonder for the science →
triumphant result → triumphant close. Ambience: wind (open patio).
