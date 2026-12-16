// Scenes of "¿Qué le pasa a tu cerebro si dejas de dormir?": each one only assembles the world (world3d.ts). Every shot moves.
const SN_B: Vec3 = [0, 1.45, 0.55];   // where Neuro floats
const SN_SHOTS = [
  // frame 0: close-up of dizzy Neuro with a red flash; pull out to the room (red 24:00 clock); punch-in on "borracho"
  { id: 'hook', fn(t: number, u: number, s: Scene) {
    const bo = snK(s, 'borracho'), out = p3Ramp(t, s.t0 + 0.8, s.t0 + 2.2), pin = p3Ramp(t, bo - 0.15, bo + 0.35);
    const close: Vec3 = [0.35 - (t - s.t0) * 0.1, 1.5, 1.95], wide: Vec3 = [p3Lerp(1.1, 0.6, out), 1.75, 4.3], punch: Vec3 = [0.15, 1.52, 2.35];
    const pos = t < bo - 0.15 ? snMix(close, wide, out) : snMix(wide, punch, pin);
    const tgt = t < bo - 0.15 ? snMix([0, 1.43, 0.55], [0.22, 1.45, 0.1], out) : snMix([0.22, 1.45, 0.1], [0, 1.43, 0.55], pin);
    const roll = t < bo - 0.15 ? p3Lerp(0.12, 0.02, out) : pin * -0.16;
    SN.st.look(snAdd(snAdd(pos, snShake(t, s.t0, 0.04)), snShake(t, bo, 0.07)), tgt, t < bo - 0.15 ? p3Lerp(36, 44, out) : p3Lerp(44, 38, pin), roll);
    const wob = t > bo ? 1.3 : 0.55;
    SN.brain.pose({ t, eyes: 0.55, bags: 1, brow: -1, mouth: -0.5, spiral: t > bo - 0.05 ? 1 : 0, wobble: wob, arms: 'head', armK: t > bo ? 1 : 0.55, tired: 0.3 });
    snStars(t, [0, 1.98, 0.55], 0.8, 0.6);
    SN.clock.show('24:00', '#ff3b3b', 0.65 + 0.35 * (Math.sin(t * 8) > 0 ? 1 : 0));
    snRed(Math.max(snPulse(t, s.t0, 0.8) * 0.9, snPulse(t, bo, 0.9) * 0.9));
  } },
  // Neuro nods, a check pops on "exageración"; crane up to the wall clock spinning on "hora"
  { id: 'horas', fn(t: number, u: number, s: Scene) {
    const ex = snK(s, 'exageracion'), ho = snK(s, 'hora'), up = p3Ramp(t, ho - 1.0, ho + 0.1);
    const pos = snMix([-0.5 + u * 0.5, 1.6, 4.0], [0.3, 2.3, 2.4], up), tgt = snMix([0.2, 1.55, 0.4], [0.95, 2.5, -2.18], up);
    SN.st.look(snAdd(pos, snShake(t, ho, 0.03)), tgt, p3Lerp(44, 40, up), p3Lerp(-0.04, 0.05, up));
    SN.brain.pose({ t, eyes: 0.85, bags: 0.4, mouth: 0.4, arms: 'wave', armK: p3Ramp(t, ex - 0.2, ex + 0.2) * (1 - up) });
    SN.brain.rotation.x = t > ex ? Math.sin((t - ex) * 9) * 0.12 * Math.max(0, 1 - (t - ex) / 1.2) : 0;
    snPop(SN.check, t, ex, [0.75, 2.0, 0.75], 0.75); SN.check.rotation.y = Math.sin(t * 2) * 0.3; SN.check.visible = SN.check.visible && up < 0.6;
    SN.wallClock.set(t * 0.02 + (t > ho - 0.5 ? (t - ho + 0.5) ** 2 * 3 : 0));
  } },
  // inside: neurons sparkle, purple adenosine piles up
  { id: 'adenosina', fn(t: number, u: number, s: Scene) {
    const cu = snK(s, 'acumula'), ad = snK(s, 'adenosina'), dive = p3Ramp(t, s.t0, s.t0 + 1.1), a = 0.6 - u * 1.0;
    const orbit: Vec3 = [Math.sin(a) * 5.4, 0.9 - u * 0.4, Math.cos(a) * 5.4];
    snInside(snMix([0.2, 0.3, 14], orbit, dive), [0, 0, 0], 44, p3Lerp(0.12, 0, dive));
    snAden(t, 0.04 + p3Ramp(t, cu, ad + 0.6) * 0.96);
    SN.neurons.forEach((n: any, i: number) => { n.U.uFire.value = 0.35 + 0.35 * Math.sin(t * 3 + i) + snPulse(t, ad, 0.7) * 0.8; });
  } },
  // the hourglass pops and fills; Neuro's eyelids drop; he yawns on "sueño"
  { id: 'reloj', fn(t: number, u: number, s: Scene) {
    const re = snK(s, 'reloj'), ll = snK(s, 'llena'), su = snK(s, 'sueno');
    SN.st.look(snAdd([p3Lerp(-0.6, -0.2, u), 1.6, p3Lerp(4.4, 3.9, p3Smooth(u))], snShake(t, su, 0.03)), [-0.1, 1.5, 0.5], 44, p3Lerp(0.04, -0.03, u));
    SN.brain.position.x = 0.3;
    const lvl = p3Ramp(t, s.t0 + 0.2, ll + 0.6);
    SN.brain.pose({ t, eyes: 1 - lvl * 0.6, bags: lvl * 0.7, mouth: 0.2, yawn: p3Ramp(t, su - 0.2, su + 0.1), arms: 'stretch', armK: p3Ramp(t, su - 0.3, su + 0.2), tired: lvl * 0.3 });
    snPop(SN.hg, t, Math.min(re, s.t0 + 0.25), [-0.58, 0.95, 0.8], 0.9); SN.hg.rotation.y = t * 0.4; SN.hg.pose(lvl, t);
  } },
  // 17:00: the reflex gauge falls to LENTO; two glasses drop in on "copas"
  { id: 'copas', fn(t: number, u: number, s: Scene) {
    const h = snK(s, 'h17'), le = snK(s, 'lento'), co = snK(s, 'copas');
    SN.st.look(snAdd([p3Lerp(-0.3, 0.3, u), 1.6, 4.3], snShake(t, le, 0.03)), [0.15, 1.55, 0.5], 44, Math.sin(t * 1.4) * 0.04);
    SN.brain.position.x = -0.35;
    SN.brain.pose({ t, eyes: 0.6, bags: 0.7, brow: -1, mouth: -0.3, wobble: 0.6, tired: 0.25 });
    SN.clock.show('17:00', '#ff3b3b', 1);
    snPop(SN.gauge, t, Math.min(h, s.t0 + 0.3), [0.45, 2.0, 0.75], 0.55);
    SN.gauge.pose(0.12 + p3Ramp(t, le - 0.1, le + 0.6) * 0.85, t);
    SN.wines.forEach((w: THREE.Object3D, i: number) => { const t0 = co + i * 0.12, k = p3Spring(t, t0, 220, 13); w.visible = t > t0; w.position.set(0.45 + i * 0.38, 0.85 + (1 - k) * 1.2, 0.95); w.scale.setScalar(1.6); w.rotation.z = Math.sin(t * 3 + i) * 0.08; });
  } },
  // inside: dolly to the red amygdala; it beats on "miedo" and flares on "rabia"
  { id: 'amigdala', fn(t: number, u: number, s: Scene) {
    const am = snK(s, 'amigdala'), mi = snK(s, 'miedo'), ra = snK(s, 'rabia');
    snInside(snAdd([p3Lerp(3.2, 0.9, p3Smooth(u)), p3Lerp(1.6, 0.5, u), p3Lerp(7.5, 3.6, p3Smooth(u))], snShake(t, ra, 0.04)), [0, 0.1, 1.0], 36, p3Lerp(-0.08, 0.04, u));
    snPop(SN.amyg, t, Math.min(am, s.t0 + 0.4), [0, 0.1, 1.0], 0.75); SN.amyg.rotation.y = t * 0.5;
    SN.amyg.pose(p3Ramp(t, mi, mi + 0.5) * 0.45 + p3Ramp(t, ra, ra + 0.3) * 0.4 + 0.1, t);
    snRed(snPulse(t, ra, 0.6) * 0.5);
  } },
  // the amygdala goes red-hot: +60 %
  { id: 'sesenta', fn(t: number, u: number, s: Scene) {
    const se = snK(s, 'sesenta'), a = 0.4 - u * 0.9;
    snInside(snAdd([Math.sin(a) * 3.4, 0.5 + u * 0.3, 1.0 + Math.cos(a) * 3.4], snShake(t, se, 0.07)), [0, 0.15, 1.0], 42, Math.sin(u * 4) * 0.05);
    SN.amyg.visible = true; SN.amyg.position.set(0, 0.15, 1.0); SN.amyg.rotation.y = t * 0.5;
    SN.amyg.pose(0.85 + 0.15 * Math.sin(t * 9), t); SN.amyg.scale.multiplyScalar(0.75 * (1 + 0.3 * p3Ramp(t, se, se + 0.3)));
    SN.neurons.forEach((n: any, i: number) => { n.U.uFire.value = t > se ? 0.8 + 0.6 * Math.sin(t * 14 + i * 2) : 0.5; });
    snRed(snPulse(t, se, 0.9) * 0.9 + (t > se ? 0.25 : 0));
  } },
  // Neuro turns red with rage: fists, steam, bolts over the phone and clock
  { id: 'molesta', fn(t: number, u: number, s: Scene) {
    const to = snK(s, 'todo'), mo = snK(s, 'molesta'), k = p3Ramp(t, s.t0, to + 0.2);
    SN.st.look(snAdd([0.3 - u * 0.4, 1.6, p3Lerp(4.2, 3.4, p3Smooth(u))], snShake(t, to, 0.05)), [0.25, 1.5, 0.3], 44, p3Lerp(0, -0.06, u));
    SN.brain.pose({ t, eyes: 0.8, bags: 0.8, brow: 1, mouth: -1, angry: k, arms: 'fists', armK: k, wobble: 0.25 });
    SN.brain.position.x = SN_B[0] + Math.sin(t * 40) * 0.01 * k;
    snSteam(t, [0, 1.85, 0.55], k);
    SN.clock.show('24:00', '#ff3b3b', Math.sin(t * 14) > 0 ? 1 : 0.3);
    SN.bolts.forEach((b: THREE.Mesh, i: number) => { const t0 = mo - 0.3 + i * 0.1; snPop(b, t, t0, [1.3 + (i % 2) * 0.35, 1.05 + Math.floor(i / 2) * 0.3 + Math.sin(t * 9 + i) * 0.03, -0.6], 1.2); b.rotation.z = Math.sin(t * 12 + i) * 0.3; });
    snRed(k * 0.3);
  } },
  // record scratch on "peor"; Neuro sleeps and a blue band of light washes him on "lava"
  { id: 'lava', fn(t: number, u: number, s: Scene) {
    const pe = snK(s, 'peor'), du = snK(s, 'duermes'), la = snK(s, 'lava');
    SN.st.look(snAdd([p3Lerp(1.3, 0.25, p3Smooth(u)), p3Lerp(1.9, 2.25, u), p3Lerp(1.3, 0.75, u)], snShake(t, pe, 0.05)), [0.15, 1.05, -1.6], 44, p3Lerp(0.06, 0, u));
    SN.brain.visible = false; SN.lamp.intensity = 3;
    const w = t > la - 0.3 ? ((t - la + 0.3) * 0.75) % 1 : -1;
    snSleep(SN.sleepBrain, t, t < du ? 0.4 : 0, 0.5);
    SN.sleepBrain.pose({ t, eyes: t < du ? 0.4 : 0, mouth: 0.5, float: 0.2, wash: p3Lerp(-0.9, 0.9, w), washOn: w >= 0 ? 1 : 0, glow: t > la ? 0.25 : 0 });
    snZs(t, du, [0.4, 1.4, -1.5]);
    snGray(snPulse(t, pe, 0.5) * 0.8);
  } },
  // inside: a blue fluid sweeps away the toxic trash
  { id: 'liquido', fn(t: number, u: number, s: Scene) {
    const li = snK(s, 'liquido'), front = p3Ramp(t, li - 0.5, li + 2.0) * 1.15;
    snInside([p3Lerp(-1.6, 1.2, p3Smooth(u)), 0.5, 6.0], [p3Lerp(-1.2, 0.8, p3Smooth(u)), 0, 0], 44, p3Lerp(-0.04, 0.04, u));
    snFluid(t, front); snTrash(t, 1, Math.max(0, front - 0.18));
    SN.neurons.forEach((n: any, i: number) => { n.U.uFire.value = 0.4 + 0.3 * Math.sin(t * 2 + i); });
  } },
  // awake Neuro gets stained; the stain thumps in on "queda"
  { id: 'queda', fn(t: number, u: number, s: Scene) {
    const nd = snK(s, 'nodormir'), qu = snK(s, 'queda'), a = -0.35 + u * 0.6;
    SN.st.look(snAdd([Math.sin(a) * 3.6, 1.6, 0.55 + Math.cos(a) * 3.6], snShake(t, qu, 0.04)), [0, 1.48, 0.55], 42);
    const d = p3Ramp(t, nd, qu) * 0.6 + p3Ramp(t, qu, qu + 0.25) * 0.4;
    SN.brain.pose({ t, eyes: 0.5, bags: 1, brow: -1, mouth: -0.6, dirty: d, tired: 0.3 + d * 0.3 });
    SN.brain.scale.setScalar(1 + snPulse(t, qu, 0.4) * 0.06);
    snGray(d * 0.25);
  } },
  // time-lapse: moon sets, sun rises, the clocks race; Neuro is still awake
  { id: 'noche', fn(t: number, u: number, s: Scene) {
    const no = snK(s, 'noche'), d = p3Ramp(t, s.t0 + 0.2, s.t1 - 0.4);
    SN.st.look([p3Lerp(-0.2, -0.7, u), 1.85, 4.3], [-0.65, 1.8, -0.4], 46, p3Lerp(0.03, -0.03, u));
    snSky(d); SN.wallClock.set(t * 0.02 + d * 8);
    SN.brain.position.set(-0.45, 1.35, 0.6);
    SN.brain.pose({ t, eyes: 0.5 - 0.1 * Math.sin(t * 3), bags: 1, brow: -1, mouth: -0.4, tired: 0.5, look: -0.6 });
    SN.lamp.intensity = 7 - d * 3;
    SN.clock.show(['23:00', '01:00', '03:00', '05:00', '07:00'][Math.min(4, Math.floor(d * 5))]);
    void no;
  } },
  // close on Neuro, wide-open eyes: patches of his brain blink off; the lamp flickers
  { id: 'apagan', fn(t: number, u: number, s: Scene) {
    const ap = snK(s, 'apagan'), oj = snK(s, 'ojos'), pin = p3Ramp(t, oj - 0.2, oj + 0.3);
    SN.st.look(snAdd(snMix([0.5 - u * 0.4, 1.55, 3.0], [0.05, 1.42, 1.85], pin), snShake(t, ap, 0.04)), snMix([0, 1.45, 0.55], [0, 1.4, 0.75], pin), 40, p3Lerp(0.04, -0.02, u));
    snSky(1);
    const base = p3Ramp(t, ap - 0.2, ap + 0.3) * 0.25 + p3Ramp(t, ap, s.t1) * 0.25, fl = Math.sin(t * 6.3) > 0.2 ? 1 : 0.35;
    SN.brain.pose({ t, eyes: 1, bags: 1, mouth: -0.2, off: base * fl, tired: 0.3, float: 0.4 });
    SN.lamp.intensity = Math.sin(t * 17) > 0.3 ? 1 : 5;
    snGray(base * 0.4);
  } },
  // 48 h: shadow creatures rise in the dark room; spiral eyes; dutch tilt
  { id: 'alucina', fn(t: number, u: number, s: Scene) {
    const d2 = snK(s, 'dia2'), co = snK(s, 'cosas');
    SN.st.look(snAdd([p3Lerp(0.4, -0.3, u), 1.7, p3Lerp(4.6, 4.0, u)], snShake(t, co, 0.05)), [0, 1.55, 0.2], 46, p3Lerp(0.1, 0.16, u));
    (SN.st.scene as any).environmentIntensity = p3Lerp(0.45, 0.05, p3Ramp(t, s.t0, s.t0 + 0.8)); SN.lamp.intensity = 0.3; SN.rim.intensity = 6; SN.hemi.intensity = 0.15; SN.moonL.intensity = 0.35; SN.keyL.intensity = 0.45; snSky(0);
    SN.brain.pose({ t, eyes: 0.9, bags: 1, mouth: -0.7, spiral: t > co ? 1 : 0, wobble: 0.5, arms: 'head', armK: p3Ramp(t, co - 0.2, co + 0.2), tired: 0.4 });
    SN.clock.show('48:00', '#ff3b3b', 1);
    SN.shadows.forEach((sh: any, i: number) => { const k = p3Ramp(t, d2 + i * 0.5, d2 + 1.2 + i * 0.5); sh.visible = k > 0.01; sh.position.set(i ? 0.95 : -0.95, -0.4 + k * 1.75 + Math.sin(t * 1.5 + i) * 0.05, i ? -0.2 : -0.6); sh.scale.setScalar(i ? 1.05 : 1.25); sh.pose(t + i, Math.max(k, 0.01)); sh.rotation.y = i ? -0.3 : 0.3; });
    snGray(0.45); snRed(snPulse(t, co, 0.6) * 0.4);
  } },
  // the calendar flips to 11; a warning sign smashes in on "nadie"
  { id: 'record', fn(t: number, u: number, s: Scene) {
    const on = snK(s, 'once'), na = snK(s, 'nadie');
    SN.st.look(snAdd([p3Lerp(-0.4, 0.3, u), 1.7, 4.3], snShake(t, na, 0.06)), [0, 1.6, 0.5], 44, Math.sin(u * 3) * 0.04);
    SN.brain.position.set(0.45, 1.25, 0.6);
    SN.brain.pose({ t, eyes: 1, bags: 0.6, brow: -1, mouth: -1, tired: 0.2, arms: t > na ? 'head' : 'rest', armK: p3Ramp(t, na, na + 0.3) });
    snPop(SN.cal, t, s.t0 + 0.15, [-0.45, 1.95, 0.75], 0.85); SN.cal.rotation.y = 0.25;
    SN.cal.show(1 + p3Clamp((t - s.t0 - 0.3) / (on - s.t0 - 0.3)) ** 0.8 * 10);
    snPop(SN.warn, t, na, [0.5, 2.15, 0.85], 0.62); SN.warn.rotation.z = snPulse(t, na, 0.5) * 0.3;
    snRed(snPulse(t, na, 0.7) * 0.6);
  } },
  // Neuro tucks in, Zzz; then opens an eye, smiles, thumbs up, a heart pops
  { id: 'cierre', fn(t: number, u: number, s: Scene) {
    const du = snK(s, 'duerme'), ag = snK(s, 'agradecer'), th = p3Word(174);
    SN.st.look([p3Lerp(-0.4, 0.15, p3Smooth(u)), p3Lerp(2.4, 2.0, u), p3Lerp(1.8, 0.95, p3Smooth(u))], [0.15, 1.15, -1.6], 44, p3Lerp(-0.05, 0, u));
    SN.brain.visible = false; SN.lamp.intensity = p3Lerp(7, 2.5, p3Ramp(t, du - 0.4, du + 0.4));
    snSleep(SN.sleepBrain, t, 0);
    SN.sleepBrain.pose({ t, eyes: t > th ? 0.9 : 0, mouth: 0.6 + (t > th ? 0.4 : 0), float: 0.2, glow: 0.2, arms: 'thumb', armK: p3Ramp(t, th, th + 0.35) });
    snZs(t, s.t0, [0.45, 1.45, -1.5]); SN.zs.forEach((z: THREE.Sprite) => { z.visible = t < th; });
    snPop(SN.heart, t, Math.min(ag, th + 0.4), [-0.35, 1.75, -1.4], 0.45); SN.heart.rotation.y = Math.sin(t * 3) * 0.4;
  } },
];
p3Shots(SN_SHOTS, snInit, (t, u, shot, s) => { snRest(t); shot.fn(t, u, s); });
