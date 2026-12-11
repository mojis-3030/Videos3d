# Estante de PVC para zapatos (3d)

Idea: con tubos de agua de PVC y conectores se arma en una hora un estante de tres pisos para zapatos; paso a paso, fácil
y satisfactorio de ver (cada pieza cae y encaja con un clic), y al final, pintado, nadie diría que son tubos de agua.

Hook: el primer cuadro ya tiene zapatos cayendo y rebotando en el piso, cartel grande "¿TUBOS DE AGUA?" (amarillo + rojo,
abajo, entra de golpe) los primeros 3 s; a los 2,2 s el resultado final (pintado, con zapatos) girando con un destello.
Retención: etiqueta "PASO 1/5…5/5" arriba (label de cada escena), medidas como etiquetas amarillas sobre los tubos en la
palabra exacta, cambio de plano cada 2–4 s, cámara siempre en movimiento. Cierre "GUÁRDALO" con ícono de guardar.

## Cast (all names start with `ep`)
Units: metres, real size. The rack: 3 levels of 60 × 30 cm (connector centres), level heights y 0.03 / 0.32 / 0.61.
- **PVC tube** (textured hero): white 1" pipe (outer r 1.7 cm, inner r 1.4 cm, hollow: LatheGeometry ring, so the cut end
  shows the wall). Shader: off-white, faint lengthwise extrusion streaks, a grey printed line with dashes along one side,
  slightly rough cut ring at both ends, satin sheen. Three lengths: 55 cm (the 60 cm sides minus sockets), 25 cm (sides),
  24 cm (legs). States: `pile` (lying on the floor in a row), `fall`/`click` (drops 25 cm, lands and bounces 2 mm,
  0.22 s + 0.25 s), `placed`, `painted` (coral, sweep along x).
- **Connectors** (simple, light grey #b9bfc8, sockets a bit wider than the tube r 2.3 cm, hub sphere): 3-way corner
  (x, z, ±y), 4-way (x, z, +y, −y). Same states as the tubes. Bottom corners have +y, top corners −y (facing down).
- **Shoes** ×3 pairs (simple, bright): sneaker 27 × 9 × 10 cm, rounded extruded upper (red #ff3b4e, yellow #ffc21a,
  blue #2f7bff), white sole, dark collar, white laces. Original generic design, no brand marks. States: `mess` (scattered on
  the floor, some on their side), `fall` (the hook rain), `fly` (arc into the rack, 0.4 s), `on-rack` (one pair per level,
  lying across the front and back tubes).
- **Hacksaw** (simple): red C-frame, grey blade with teeth, black handle. States: `drop`, `saw` (back and forth).
- **Tape measure** (simple): yellow case, tape with black ticks; `extend(L)`.
- **Glue can** (simple): blue can + label + brush. **Spray can** (simple): coral can, white cap; `spray` mist (swarm).
- **Labels** (effect): yellow rounded pill with black bold text ("60 cm", "×8"), sprite always facing camera, pops
  with a spring (0.3 s). **Check** (green circle ✓). **Joint glow** (yellow ring pulsing on each joint = glue).

## Set: one room (`epInit`)
Warm-beige wall (#f1d3ae) with a white window (pale sky glass, soft glow), white baseboard; light oak floor with a plank
shader (12 cm planks, tone per plank, grain, dark seams, bump). Light: warm sun from the window side (shadows 1024),
hemisphere fill, room env reflections. Nothing loops on its own except the slow camera drift.

## Camera shots (`st.look`, fov 35–42, every shot moves)
- `mess-push`: low over the floor, pushing in on the shoes.  `orbit-fast`: whip orbit around the finished rack, easing.
- `pile-slide`: low 3/4 along the tube pile.  `top-push`: from above, pushing in on the connector rows.
- `cut-track`: close on the saw, pulling back to the row of tubes.  `rows-high`: high 3/4 over the tube rows.
- `build-orbit`: 3/4 orbit around the rack under construction (close, 1.9 m).  `kick`: same with a jump (fov punch).
- `joint-close`: close-up on a corner joint, pulling back.  `paint-track`: following the spray can.  `turntable`: rack spins 360°.

## Visual language
Fall + click (tick sfx) = a piece is placed. Yellow label = a measure or count. Flash (HTML white, 0.25 s) = a milestone.
Green check = it fits. Yellow glow ring = glue. Coral = paint.

## Sound
music 112 bpm, key C. Curve: curious hook → triumphant reveal → playful steps (constant rhythm) → energetic at "segundo
piso" → calm tip → energetic paint → triumphant close. Ambience `room`. sfx: thump (shoes land), impact (reveal), pop
(counts, check), tick (clicks), whoosh (fly/spray), shimmer (glue, final).
