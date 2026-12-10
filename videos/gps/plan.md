# GPS: ¿Cómo sabe Google Maps dónde estamos? (3d)

Idea: your phone doesn't send anything to space; it *listens* to ~30 satellites that shout "I'm me and this is the exact
time", measures how late each shout arrives, and three distances (spheres) cross at one point: you. A fourth fixes the
phone's clock, and Einstein's relativity has to be corrected (+38 µs/day) or the map would drift ~10 km a day.

Hook: big "¿TE ESTÁN ESPIANDO?" card the first 3 s (yellow + red), the camera already flying from a satellite to Earth.

## Cast (all names start with `gp`)
- **Satellite** (textured hero): body cube 0.6 m-ish (scene units) wrapped in crinkled gold foil (metallic, cell bump),
  two long solar wings on ±X (dark blue cells in a silver grid, ~2.4× the body each), a white dish on the +Z face (points at
  Earth via lookAt), a short antenna mast, a beacon that glows (`glow` 0..1). States: `idle`, `shout` (beacon pulses +
  shells), `scale` per shot so it reads in wide shots.
- **Earth** (textured): sphere R 6, oceans deep→shallow blue, continents green/ochre by 3D noise with relief, ice caps;
  a separate cloud shell that turns slowly; a fresnel atmosphere glow. Stays still (the pin is fixed on it).
- **Pin / blue dot** (simple): blue sphere head on a white cone + a pulsing halo ring on the ground; `pop` with a spring.
- **Signal shells** (effect): expanding cyan spheres from a satellite, fading out, looping every 1.2 s ("the shout").
- **Beam** (effect): glowing dots travelling from A to B along a faint line (a signal on its way).
- **Trilateration spheres** (effect): three fresnel bubbles (yellow, pink, cyan) that grow to their distance, plus the
  circle where each one cuts Earth (a glowing ring); the three rings cross at the pin.
- **Clock** (simple): white face, coloured rim, 12 ticks, minute + second hands. States: `run(speed)`, `snap` (jumps to
  the right time with a bounce), `glow`.
- **Atom** (effect): nucleus of red/grey balls, three cyan orbit rings with electrons running round; `show` 0..1.
- **Phone** (textured hero): graphite body 1.0 × 2.0 × 0.1, rounded, a map on the screen (canvas: blocks, white streets,
  a park, a river), the movable blue dot on top, a red tint overlay for the error. States: `dot(x, y)`, `trail`, `alarm`.
- **Arrow + cross** (effect): yellow arrow up from the phone, red cross pops (nothing is sent); then 3 arrows down from the
  sky ("al revés").
- **House cutaway**, **Wi‑Fi router** (arcs that expand), **cell tower** (lattice, red beacon, rings).

## Sets
- **Space** (`GP.space`): deep navy-black, ~1400 stars, Earth at the origin, 30 satellites on 6 orbital planes (55°,
  R 16) turning slowly, faint orbit rings; sun light from the right.
- **City** (`GP.city`, a second scene, `st.view` switches): sunny saturated sky, plaza with grey streets, ~30 boxy
  buildings with window texture, 9 trees, the giant floating phone at the centre (bobbing), 4 satellites high in the sky.
  House cutaway at x 40 with router; tower at x 52.

## Camera shots (every shot moves)
`fly-down` (from a satellite to Earth, fast dolly), `phone-orbit` (around the phone, low), `crane-up` (from phone up to the
sky), `constellation` (slow orbit around Earth, far), `sat-close` (push-in on one satellite), `beam-follow` (pan along the
beam), `tri-wide` (slow arc over the three bubbles), `atom-push`, `relativity` (tilt from Earth clock up to orbit clock),
`screen-push` (into the phone screen), `house-dolly` (side dolly through the cutaway), `pull-out` (from the dot to space).

## Visual language
Cyan = signal (shells, beams). Yellow = attention arrow. Red = wrong/error (cross, trail, tint). Blue dot = you.
Pops: spring 0.4 s. Shells: 1.2 s loop.

## Sound
100 BPM in E. Curve: curious hook → tense twist ("es al revés") → wonder (constellation) → calm explanation → epic
stats (milésima, 38 µs) → tense (10 km error) → calm (indoor) → wonder → triumphant close.
Ambience: city scenes `wind`, house `room`. sfx: pop = something appears, tick = clocks, shimmer = signals/atoms,
scratch = the twist, fail = the error, impact = "ahí estás tú".
