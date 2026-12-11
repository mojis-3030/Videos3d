# Piscina de PVC en el patio (3d)

Idea: con tubos de PVC, conectores y una lona gruesa se arma una piscina baja (2 × 1 m, 40 cm de alto, 30 cm de agua)
en el patio, paso a paso; segunda entrega de la serie "tubos de agua". Siempre con un adulto vigilando.

Hook: primer cuadro con movimiento (un termómetro gigante que sube al rojo bajo un sol que deslumbra) y el cartel
"¿UNA PISCINA / CON TUBOS?" (amarillo + rojo) ya visible; a los 2,3 s la piscina terminada, con agua brillante, una
pelota y un pato flotando, cámara girando. Retención: "PASO 1/5…5/5" grande arriba, medidas como etiquetas amarillas en
la palabra exacta, cada pieza cae y encaja con un clic, el agua sube con una manguera, un aviso de seguridad.

## Cast (all names start with `pc`)
Units: metres, real size. The frame: long side along z (2 m), short along x (1 m), so it fits the vertical frame.
Bottom rectangle y 0.03, top y 0.43; corners at (±0.5, y, ±1); T's in the middle of the long sides (±0.5, y, 0).
- **PVC tube** (textured hero, same shader as the shelf video): white, hollow, print line. Lengths: 0.9 (1 m pieces
  between connectors), 0.34 (40 cm posts). States: pile, fall/click, placed.
- **Connectors** (light grey): 3-way corner (x, z, ±y) and T (±z, ±y).
- **Tarp liner** (textured): thick blue tarp with a woven grid and soft creases; floor + 4 walls just inside the frame,
  walls bulge a little; 4 flaps above the rim. States: `out` (hidden), `drop` (falls in with a squash, 0.45 s),
  `flaps-up` (standing above the rim), `folded` (flaps turned over the top tubes, hanging outside, 0.5 s each).
- **Clips** ×10 (simple): red/yellow spring clips on the rim; pop in one after another.
- **Blanket** (simple, grey-green felt): unrolls along z under the frame (the frame lifts 25 cm meanwhile), roll shrinks.
- **Water** (textured): turquoise surface with moving caustic lines and ripple bump (video time), translucent;
  `level(h)` 0 → 0.30 m; a green garden hose with a falling stream while it fills.
- **Float toys** (simple): yellow rubber duck, striped beach ball; bob on the water.
- **Thermometer** (hook, simple): 1 m tall glass tube on a white board, red liquid rising to the top, red bulb.
- **Labels / glow rings / check** (effects, same as the shelf): yellow pills, pulsing yellow rings at joints.

## Set: a sunny back yard (`pcInit`)
Short lawn (shader: two greens, mowing stripes, fine noise, bump), wooden fence behind (vertical planks, wood shader),
a terracotta patio strip, bright sky colour, strong warm sun with soft shadows (1024), a glare sprite for the sun.

## Camera shots
`hook-up`: low on the lawn looking up at the thermometer and the sun. `orbit-reveal`: fast orbit easing around the full
pool. `rows-top`: high over the tube rows. `build-orbit`: front-3/4 orbit (r ≈ 4.2 m, h 2.4). `crane`: high and slow
over the tarp/water. `close-rim`: close on the rim for the folding and the clips. `top-down`: final crane above the pool.

## Visual language and sound
Same as the shelf video (fall + tick, labels, flash at milestones, glow = joints). Water: shimmer. Hose: whoosh.
music 116 bpm, key D. Curve: playful-hot hook → triumphant reveal → playful steps → energetic at the frame done →
wonder for the water → tense-warm safety → triumphant close. Ambience: wind (open air).
