// Scenes of "jitomate, flor de muerto y albahaca": each one only assembles the world (world3d.ts) on the shared stage.
const HU_WIDE: [Vec3, Vec3] = [[4.4, 2.2, 5.8], [0, 0.7, 0]];
const huGlow = (t: number, t0: number) => (t > t0 ? 0.5 + 0.5 * Math.sin((t - t0) * 6) : 0);
const HU_SHOTS = [
  // the trio pops up as it is named; slow arc
  { id: 'hook', fn(t: number, u: number, s: Scene) {
    const a = 0.82 - u * 0.36; HU.st.look([Math.sin(a) * 7.3, 2.2, Math.cos(a) * 7.3], [0, 0.7, 0]);
    HU.tomato.pose(p3Spring(t, huK(s, 'jit'), 180, 13)); HU.marigold.pose(t, p3Spring(t, huK(s, 'flor'), 180, 13)); HU.marigold2.pose(t, p3Spring(t, huK(s, 'flor') + 0.12, 180, 13));
    HU.basil.pose(t, p3Spring(t, huK(s, 'alb'), 180, 13));
  } },
  // a belief with no evidence: ? over the basil, then a red cross
  { id: 'myth', fn(t: number, u: number, s: Scene) {
    HU.st.look([p3Lerp(0.9, 0.75, u), 1.4, p3Lerp(4.6, 4.3, u)], [0.58, 0.78, 0], 38);
    const cre = huK(s, 'cre'), no = huK(s, 'no');
    if (t < no) { huPop(HU.q, t, cre, [1.15, 1.25, 0.15], 0.55); HU.q.rotation.y = Math.sin(t * 2) * 0.4; }
    huPop(HU.cross, t, no, [0.6, 1.0, 0.45], 0.42);
  } },
  // the popular belief: flies flee from the marigold, then the basil "improves the flavor"
  { id: 'belief', fn(t: number, u: number, s: Scene) {
    HU.st.look([3.6, 2.0, 5.8], [0, 0.78, 0]);
    const es = huK(s, 'espanta'), me = huK(s, 'mejora'), push = p3Ramp(t, es, es + 0.5);
    HU.marigold.pose(t, 1, huGlow(t, es)); HU.marigold2.pose(t, 1, huGlow(t, es));
    HU.flies.pose({ clock: t, count: 18, c: [-0.6, 0.9, 0], r: 0.8, push: [2.6 * push, 1.4 * push, -1.5 * push] });
    HU.basil.pose(t, 1, huGlow(t, me)); HU.tomato.pose(1, 1, huGlow(t, me) * 0.6);
    HU.aromaG.pose(t, [1.15, 0.55, 0.05], me, 1, { spread: 0.25, rise: 1.0 });
  } },
  // close-up: limonene rises, the orange pops in
  { id: 'limonene', fn(t: number, u: number, s: Scene) {
    HU.st.look([p3Lerp(-0.45, -0.6, u), 0.95, p3Lerp(1.7, 1.5, u)], [-1.1, 0.72, 0.05], 36);
    const su = huK(s, 'suelt'), ca = huK(s, 'cascara');
    HU.marigold.pose(t, 1, huGlow(t, su) * 0.7); HU.aromaO.pose(t, [-1.15, 0.72, 0.05], su, 1, { spread: 0.3, rise: 1.0 });
    huPop(HU.orange, t, ca, [-0.85, 1.12, 0.45], 0.85); HU.orange.rotation.set(0.7, (t - ca) * 0.7, 0.1);
  } },
  // the flies get pushed away from the marigold side, then slow down
  { id: 'repel', fn(t: number, u: number, s: Scene) {
    HU.st.look([-0.3, 1.4, 4.7], [-0.55, 0.85, 0], 40);
    const re = huK(s, 'repele'), ra = huK(s, 'ralent'), push = p3Ramp(t, re, re + 0.5);
    HU.marigold.pose(t, 1, 0.4); HU.aromaO.pose(t, [-1.15, 0.72, 0.05], s.t0 - 2, 1, { spread: 0.45, rise: 1.3 });
    HU.flies.pose({ clock: huClock(t, ra, 0.25), count: 20, c: [-0.2, 1.0, 0], r: 0.7, push: [1.1 * push, 0.3 * push, 0], size: 1.8 });
  } },
  // underground: worms come for the tomato roots, the marigold roots glow and most of them go
  { id: 'roots', fn(t: number, u: number, s: Scene) {
    HU.st.look([HU_CUT[0], p3Lerp(2.2, 1.9, u), p3Lerp(6.6, 6.0, u)], [HU_CUT[0], 1.8, 0], 40);
    const ne = huK(s, 'nema'), at = huK(s, 'atacan'), re = huK(s, 'reduce');
    HU.worms.pose(t, HU_CUT, p3Ramp(t, ne, ne + 0.5) * 7 - p3Ramp(t, re, re + 0.5) * 5, p3Ramp(t, ne, at + 0.6) * 0.9);
    HU.rootM.emissiveIntensity = t > re ? 0.6 + 0.4 * Math.sin((t - re) * 6) : 0;
  } },
  // "¿el dato duro?"
  { id: 'dato', fn(t: number, u: number, s: Scene) {
    HU.st.look([3.6, 2.1, 5.4], [0, 0.95, 0]);
    huPop(HU.q, t, s.t0 + 0.1, [0.15, 1.62, 0.35], 0.75); HU.q.rotation.y = Math.sin(t * 2.2) * 0.5;
    HU.flies.pose({ clock: t, count: 14, c: [0, 1.0, 0], r: 0.75 });
  } },
  // Newcastle: slow push in on the trio, flies and limonene
  { id: 'newcastle', fn(t: number, u: number, s: Scene) {
    HU.st.look([p3Lerp(4.6, 4.0, u), p3Lerp(2.1, 1.8, u), p3Lerp(6.2, 5.4, u)], [0, 0.82, 0]);
    HU.flies.pose({ clock: t, count: 20, c: [0, 1.0, 0], r: 0.75 });
    HU.aromaO.pose(t, [-1.2, 0.7, -0.1], s.t0 - 2, 0.8, { spread: 0.4, rise: 1.2 });
  } },
  // 48 days: the sun crosses the sky again and again; the flies slow down
  { id: 'days', fn(t: number, u: number, s: Scene) {
    HU.st.look([1.3, 1.4, 4.8], [0, 1.4, -2], 46);
    const day = ((t - s.t0) * 0.75) % 1, a = Math.PI * day, low = Math.sin(a);
    HU.sun.visible = true; HU.sun.position.set(-7 * Math.cos(a), 2 + 8 * low, -26);
    HU.st.scene.background.lerpColors(new THREE.Color('#e9a46a'), new THREE.Color(HU_SKY), p3Clamp(low * 1.6));
    HU.flies.pose({ clock: huClock(t, huK(s, 'ralent'), 0.3), count: 12, c: [0, 1.0, 0], r: 0.7, size: 2 });
    HU.aromaO.pose(t, [-1.2, 0.7, -0.1], s.t0 - 2, 0.6, { spread: 0.4, rise: 1.2 });
  } },
  // California: low glide along the marigold rows
  { id: 'california', fn(t: number, u: number) { HU.st.look([HU_FIELD[0] - 6 + u * 3, 1.6, 5], [HU_FIELD[0] - 3 + u * 3, 0.6, -1], 40); } },
  // the harvest: the crate after marigolds gets about half more
  { id: 'yield', fn(t: number, u: number, s: Scene) {
    HU.st.look([HU_HARVEST[0], p3Lerp(3.0, 2.7, u), p3Lerp(6.0, 5.6, u)], [HU_HARVEST[0], 0.3, 0], 40);
    const ri = huK(s, 'rindio'), p5 = huK(s, 'p50');
    HU.crateA.pose(0.45); HU.crateB.pose(0.45 + 0.1 * p3Ramp(t, ri, ri + 0.5) + 0.13 * p3Ramp(t, p5, p5 + 0.5));
  } },
  // the turn: ? over the basil
  { id: 'turn', fn(t: number, u: number, s: Scene) {
    HU.st.look([p3Lerp(2.1, 1.9, u), 1.05, p3Lerp(2.1, 1.85, u)], [1.15, 0.62, 0.05], 36);
    huPop(HU.q, t, huK(s, 'q'), [1.15, 1.2, 0.1], 0.6); HU.q.rotation.y = Math.sin(t * 2) * 0.4;
  } },
  // the flavor did not change: the scale rocks and settles level
  { id: 'flavor', fn(t: number, u: number, s: Scene) {
    HU.st.look([HU_HARVEST[0] + 8.2, 1.25, 5.3], [HU_HARVEST[0] + 8, 0.85, 0], 40);
    const no = huK(s, 'no'), d = Math.max(0, t - no);
    HU.scale.pose(0.22 * Math.sin((t - s.t0) * 2.4) * (t < no ? 1 : Math.exp(-d * 2.2)));
  } },
  // associative resistance: a ring of mixed aromas around the tomato
  { id: 'assoc', fn(t: number, u: number, s: Scene) {
    HU.st.look([p3Lerp(2.9, 2.5, u), 1.6, p3Lerp(3.9, 3.5, u)], [0, 0.85, 0], 40);
    const re = huK(s, 'res');
    HU.aromaO.pose(t, [0, 0.4, 0], re, 1, { wide: 0.75, rise: 1.6, speed: 0.25 }); HU.aromaG.pose(t, [0, 0.4, 0], re + 0.2, 1, { wide: 0.6, rise: 1.6, speed: 0.3 });
    HU.tomato.pose(1, 1, huGlow(t, re) * 0.4);
    HU.flies.pose({ clock: t, count: 10, c: [0, 1.2, 0], r: 1.7 });
  } },
  // mixed aromas: the flies zigzag, lost
  { id: 'mixed', fn(t: number, u: number, s: Scene) {
    HU.st.look([2.3, 1.5, 3.2], [0, 0.9, 0], 40);
    HU.aromaO.pose(t, [0, 0.4, 0], s.t0 - 3, 1, { wide: 0.75, rise: 1.6, speed: 0.25 }); HU.aromaG.pose(t, [0, 0.4, 0], s.t0 - 3, 1, { wide: 0.6, rise: 1.6, speed: 0.3 });
    HU.flies.pose({ clock: t, count: 14, c: [0, 1.2, 0], r: 1.4, zig: p3Ramp(t, huK(s, 'compl'), huK(s, 'compl') + 0.5) * 1.2, size: 1.9 });
  } },
  // basil helped too: it glows, the flies fly off
  { id: 'basil', fn(t: number, u: number, s: Scene) {
    HU.st.look([1.5, 1.4, 3.9], [0.6, 0.85, 0], 40);
    const al = huK(s, 'alb'), ay = huK(s, 'ayudo'), push = p3Ramp(t, ay, ay + 0.5);
    HU.basil.pose(t, 1, huGlow(t, al)); HU.aromaG.pose(t, [1.15, 0.55, 0.05], al, 1, { spread: 0.35, rise: 1.2 });
    HU.flies.pose({ clock: t, count: 18, c: [0.2, 1.0, 0], r: 0.7, push: [-1.2 * push, 1.6 * push, -1.6 * push] });
  } },
  // not magic, a partial effect: a cross, then only a few flies stay
  { id: 'partial', fn(t: number, u: number, s: Scene) {
    HU.st.look(HU_WIDE[0], HU_WIDE[1]);
    const ma = huK(s, 'magia'), pa = huK(s, 'parcial');
    if (t < pa) huPop(HU.cross, t, ma, [0, 1.75, 0.5], 0.4);
    HU.flies.pose({ clock: t, count: Math.round(20 - 14 * p3Ramp(t, pa, pa + 0.5)), c: [0, 1.0, 0], r: 0.75 });
    HU.aromaO.pose(t, [-1.2, 0.7, -0.1], s.t0 - 2, 0.6, { spread: 0.4, rise: 1.2 }); HU.aromaG.pose(t, [1.15, 0.55, 0.05], s.t0 - 2, 0.6, { spread: 0.3, rise: 1.0 });
  } },
  // the greenhouse freshener: drops in, swings, limonene spreads, the flies leave
  { id: 'fresh', fn(t: number, u: number, s: Scene) {
    HU.st.look([HU_HOUSE[0] + 0.6, 1.4, p3Lerp(5.0, 4.4, u)], [HU_HOUSE[0], 1.45, 0.4], 42);
    const am = huK(s, 'amb'), co = huK(s, 'colg'), push = p3Ramp(t, co + 0.3, co + 0.8);
    HU.fresh.pose(p3Spring(t, am, 200, 14), t > co ? Math.sin((t - co) * 2.4) * 0.22 : 0);
    HU.aromaO.pose(t, [HU_HOUSE[0], 1.5, 0.6], co, 1, { spread: 0.55, rise: 0.9 });
    HU.flies.pose({ clock: t, count: 16, c: [HU_HOUSE[0], 1.4, 1.2], r: 1.0, push: [0, 0.4 * push, 5 * push] });
  } },
  // close: the camera rises and pulls back; the three plants glow
  { id: 'close', fn(t: number, u: number, s: Scene) {
    const k = p3Smooth(u); HU.st.look([p3Lerp(3.2, 6.2, k), p3Lerp(1.8, 4.8, k), p3Lerp(4.4, 8.8, k)], [0, p3Lerp(0.8, 0.5, k), 0]);
    const g = huGlow(t, huK(s, 'tri')) * 0.7;
    HU.tomato.pose(1, 1, g); HU.marigold.pose(t, 1, g); HU.marigold2.pose(t, 1, g); HU.basil.pose(t, 1, g);
    HU.aromaO.pose(t, [-1.2, 0.7, -0.1], s.t0 - 2, 0.6, { spread: 0.4, rise: 1.2 }); HU.aromaG.pose(t, [1.15, 0.55, 0.05], s.t0 - 2, 0.6, { spread: 0.3, rise: 1.0 });
  } },
];
p3Shots(HU_SHOTS, huInit, (t, u, shot, s) => { huRest(t); shot.fn(t, u, s); });
