# Huerto: jitomate, flor de muerto y albahaca (3d, textured hero)

Idea: planting the trio together has real science behind it (marigolds repel whitefly and reduce nematodes, basil adds
"associative resistance"), but the famous belief that basil improves the tomato's flavor has no consistent evidence.

## Cast (one shared stage, p3Stage, all prefixed `hu`)
- **Tomato plant** (textured, hero): ~1.45 m, a curving green stem (tube), 7 side branches with compound leaves
  (serrated ovals with a lighter midrib and noise, one instanced draw) and 3 trusses of glossy tomatoes (r 6–8 cm,
  a little flattened, green calyx). States: `grow` 0→1 (pops up with a spring), `ripe` 0→1 (green → red), `glow` (warm emissive pulse).
- **Marigold / flor de muerto** (textured): ~0.55 m bush, dark feathery leaves and 5 orange pom-pom heads
  (ruffled blobs, deep orange center to golden edges, ~18 cm). States: `grow`, `glow` (orange pulse), always sways.
- **Basil** (textured): ~0.45 m bush, ~70 glossy cupped leaves in pairs up 4 stems. States: `grow`, `glow` (green pulse).
- **Whitefly swarm** (simple): 24 tiny white moths (body + head + 2 wings, scaled up ×30 so they read: ~8 cm span).
  States per shot: `count` (how many), center and radius of the orbit, a time warp `clock` (slowed = clock runs at 0.3),
  `push` (flee away from a point), `zig` (confused zigzag). Wings always flap.
- **Aroma** (simple): orange particles = limonene (marigold), green particles = basil. They rise in spirals from a point;
  `amount` 0..1, `wide` turns them into a ring around the tomato (the "shield").
- **Nematodes** (simple): 7 pale pink worms, 12 segments each, wriggling in the soil cross-section. `count`, `advance` towards the tomato roots.
- **Roots**: tan tomato roots (right), orange-tinted marigold roots (left) that can glow.
- **Orange half**: dimpled peel, pale segmented face. Pops in.
- **Crates** (textured wood): two, each filled with up to 40 tomatoes (`fill` 0..1).
- **Balance scale** (textured wood): beam that tilts, two pans with a tomato each (`tilt`).
- **Freshener**: an orange drop hanging from the greenhouse roof on a string; `show`, `swing`.
- **Question mark** (yellow, glossy) and **red cross** (myth busted): pop with a spring.
- **Sun**: crosses the sky for "days passing"; the sky dims at its low points.

## Sets (all on one stage, far apart)
- **Garden** (0, 0, 0): textured wooden raised bed 3.6 × 1.4 m with textured soil; marigold x −1.2, tomato x 0, basil x 1.2;
  a textured grass patch around it, simple ground, cone trees far behind, two clouds. Day light.
- **Cutaway** (30, 0, 0): a 6 × 2.5 m slab of soil seen from the front (x-ray style), grass strip on top, stem stubs of
  marigold (left) and tomato (right) above, their roots drawn on the front face, worms between.
- **Harvest** (−30, 0, 0): two crates on the grass; the balance scale at (−22, 0, 0).
- **Field** (60, 0, 0): rows of marigolds in brown ridges (a California cover crop).
- **Greenhouse** (−60, 0, 0): an arched tunnel of white ribs and clear panels, two rows of small tomato plants.

## Camera shots
`wide` (three-quarter on the bed), `trio` (slow arc), `close-marigold`, `close-basil`, `close-tomato`, `cutaway`,
`crates`, `scale`, `field-glide` (low, sliding along the rows), `greenhouse`, `pull-back` (rising over the garden).
Subjects aimed between y 600 and 1500; titles take the top third.

## Visual language
- Orange particles always = limonene / marigold; green = basil.
- Yellow ? = a question; red cross = a myth with no evidence.
- Glow pulse = "this one is doing it".
- Flies slow down (time warp) = "ralentiza"; they fly off = "repele".

## Sound
96 BPM in D. Curve: wonder (hook) → playful/tense (myth) → curious (belief) → wonder (limonene) → playful (repels)
→ tense (nematodes) → curious (dato duro) → calm → epic (48 días) → calm → epic (50 %) → curious (the turn)
→ calm (flavor) → wonder (associative resistance) → playful (confused flies) → calm → playful (no magic) → wonder
(freshener) → triumphant (close). Ambience: forest in the garden, wind in the field, room in the greenhouse.
SFX: pop (plants appear), scratch (myth), whoosh (flies flee), shimmer (glow / limonene), hit (dato duro), impact (stats), fail (no es magia).
