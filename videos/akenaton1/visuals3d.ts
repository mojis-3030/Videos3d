// Scenes of "Akenatón, parte 1": each scene only poses the world (world3d.ts) and runs its camera.
const akW = (i: number) => p3Word(i);
const akR = (t: number, t0: number, len = 0.5) => p3Ramp(t, t0, t0 + len);
// the king on the throne of the terrace: where his feet go when seated
const akSeatPos = (): Vec3 => { const T = AK.TER; return [T[0], 0.95, T[2] - 3.82]; };
const akStandPos = (): Vec3 => { const T = AK.TER; return [T[0], 0.92, T[2] - 3.42]; };
const akSh = (p: Vec3, s: Vec3): Vec3 => [p[0] + s[0], p[1] + s[1], p[2] + s[2]];
const AK_SUN_FRONT: Vec3 = [-0.55, 0.3, 0.78];

const AK_SHOTS = [
  // 1. frame 0: drone over the Nile at golden hour, moving forward; the sun ahead over the hills
  { id: 'hook', fn(t: number, u: number, s: Scene) {
    akSun([-0.3, 0.16, -0.94], [40, 0, 160], 220, 2.8);
    akExt([150 - u * 40, 135 - u * 25, 430 - u * 110], [35 - u * 10, -10, 120 - u * 40], 50, 0.03 - u * 0.03);
  } },
  // 2. down toward the temple
  { id: 'reino', fn(t: number, u: number, s: Scene) {
    const k = p3Smooth(u); akSun(AK_SUN_FRONT, [0, 0, 20], 60);
    const sh = akShake(t, akK(s, 'poderoso'), 0.25);
    akExt(akSh([p3Lerp(70, 16, k), p3Lerp(80, 20, k), p3Lerp(210, 82, k)], sh), [0, p3Lerp(0, 9, k), 0], 46);
  } },
  // 3. crane up the pylon
  { id: 'templos', fn(t: number, u: number, s: Scene) {
    akSun(AK_SUN_FRONT, [0, 4, 10], 30); const sh = akShake(t, akK(s, 'templos'), 0.08);
    akExt(akSh([5 - u * 2, 2.2 + u * 9, 36 - u * 6], sh), [0, 8 + u * 9, 2], 48);
  } },
  // 4. low angle up a seated colossus to the sky
  { id: 'estatuas', fn(t: number, u: number, s: Scene) {
    akSun(AK_SUN_FRONT, [-9.5, 5, 7], 12);
    akExt([-4.6 - u * 0.6, 1.5, 18.5], [-9.4, p3Lerp(5.0, 9.0, p3Smooth(u)), 6.8], 50, -0.04);
  } },
  // 5. dolly along the avenue of the gods
  { id: 'dioses', fn(t: number, u: number, s: Scene) {
    akSun(AK_SUN_FRONT, [-5, 2, 32], 18);
    akExt([-2.4, 2.1, 48 - u * 14], [-6.4, 2.6, 37 - u * 14], 42);
  } },
  // 6. an old pharaoh bows before the stone Amun
  { id: 'siglos', fn(t: number, u: number, s: Scene) {
    akSun(AK_SUN_FRONT, [-5.4, 1, 20], 6); const kb = akR(t, akK(s, 'inclino') - 0.3, 0.7);
    akPut(AK.oldKing, [-4.15, 0, 20], -Math.PI / 2, { t, pose: 'deepbow', from: 'stand', k: kb });
    akExt([-1.3 + u * 0.3, 1.9, 24.8 - u * 0.5], [-4.6, 1.8, 20], 42);
  } },
  // 7. the dark hall of Amun: dolly between the columns to the golden god; the lamps flare on 'Amón'
  { id: 'amon', fn(t: number, u: number, s: Scene) {
    const ka = akK(s, 'amon'), f = p3Clamp((t - ka + 0.2) / 0.5);
    for (const l of AK.lamps) l.tick(t, 0.35 + 0.65 * f + akPulse(t, ka, 0.8) * 0.6);
    AK.amunSpot.intensity = 8 + 70 * f; AK.shaftM.opacity = 0.2;
    akDust(AK.idust, t, [-2.4, 7, -20], [5, 14, 44], 400);
    const k = p3Smooth(u), sh = akShake(t, ka, 0.06);
    akInt(akSh([0.6, 2.0 + k * 0.4, p3Lerp(4, -33, k)], sh), [0, 3.4, -49], p3Lerp(46, 36, k));
  } },
  // 8. priests with censers come to the altar; the offerings pop in: fields, cattle, gold
  { id: 'sacerdotes', fn(t: number, u: number, s: Scene) {
    AK.amunSpot.intensity = 70;
    const P = AK.priestsI.slice(0, 4);
    P.forEach((p: AkBody, i: number) => { const z = p3Lerp(-29, -36.5, p3Clamp(u * 1.15)) - Math.floor(i / 2) * 2.2; akPut(p, [(i % 2 ? 0.9 : -0.9), 0, z], Math.PI, { t, pose: 'hold', phase: u < 0.85 ? t * 4.6 + i * 1.7 : undefined }); });
    akSmoke(AK.smokeI, t, akCupPts(P), 30); akDust(AK.idust, t, [-2.4, 7, -30], [5, 14, 30], 300);
    const at = [akK(s, 'campos'), akK(s, 'ganado'), akW(67)];
    ['wheat', 'bull', 'gold'].forEach((n, i) => { const o = AK.offerI[n]; o.position.set(-0.72 + i * 0.72, 0.9, -41.1); o.rotation.y = n === 'bull' ? 2.2 : 0.3; akPop(o, t, at[i], n === 'bull' ? 0.75 : n === 'gold' ? 1.1 : 0.9); });
    akInt([2.3 - u * 0.3, 1.55, -44.2 + u * 0.4], [-0.1, 1.25, -37.5], 40);
  } },
  // 9. the old king on his throne and the high priest standing over him (low angle)
  { id: 'rivalizar', fn(t: number, u: number, s: Scene) {
    const T = AK.TER; akSun([0.6, 0.24, 0.76], [T[0], 1, T[2] - 3], 6, 2.6);
    akPut(AK.oldKing, akSeatPos(), 0, { t, pose: 'sit' });
    akPut(AK.priestsE[0], [T[0] + 1.05, 0.6, T[2] - 2.3], -0.35, { t, pose: 'stand', look: 0.4 });
    akPut(AK.priestsE[1], [T[0] - 2.4, 0.6, T[2] - 1.2], 0.5, { t, pose: 'bow' }); akPut(AK.priestsE[2], [T[0] + 2.6, 0.6, T[2] - 0.6], -0.6, { t, pose: 'bow' });
    akExt([T[0] + 0.7 - u * 0.4, 1.05, T[2] + 3.3 - u * 1.1], [T[0] + 0.35, 2.05, T[2] - 3], 40, 0.02);
  } },
  // 10. young Amenhotep IV walks in, steps up and takes the throne on 'trono'
  { id: 'joven', fn(t: number, u: number, s: Scene) {
    const T = AK.TER, kt = akK(s, 'trono'), t0 = s.t0; akSun([-0.5, 0.32, 0.8], [T[0], 1, T[2] - 3], 6);
    const tw = kt - 0.85, a = AK.akh;
    if (t < tw) { const k = p3Clamp((t - t0) / (tw - t0)); akPut(a, [T[0] + p3Lerp(2.0, 0.15, k), 0.6, T[2] - 2.2], -Math.PI / 2, { t, pose: 'stand', phase: t * 5.2 }); }
    else if (t < kt) { const k = p3Smooth(p3Clamp((t - tw) / 0.75)); const p = akMix([T[0] + 0.15, 0.6, T[2] - 2.2], akStandPos(), k); p[1] = p3Lerp(0.6, 0.92, k) + Math.sin(k * Math.PI) * 0.06; akPut(a, p, p3Lerp(-Math.PI / 2, 0, k), { t, pose: 'stand' }); }
    else { const k = akR(t, kt, 0.5); akPut(a, akMix(akStandPos(), akSeatPos(), p3Smooth(k)), 0, { t, pose: 'sit', from: 'stand', k }); }
    akPut(AK.priestsE[1], [T[0] - 2.5, 0.6, T[2] - 1.6], 0.5, { t, pose: 'stand' }); akPut(AK.priestsE[2], [T[0] + 2.7, 0.6, T[2] - 1.2], -0.6, { t, pose: 'stand' });
    akExt([T[0] + 0.6, 1.85, T[2] + 2.9 - u * 0.9], [T[0] + 0.1, 1.75, T[2] - 3], 40);
  } },
  // 11. wide: the king seated, the court bows — all seems normal
  { id: 'normal', fn(t: number, u: number, s: Scene) {
    const T = AK.TER; akSun([-0.5, 0.32, 0.8], [T[0], 1, T[2] - 1], 9);
    akPut(AK.akh, akSeatPos(), 0, { t, pose: 'sit' });
    [[-2.2, -0.4, 0.4], [2.2, -0.4, -0.4], [-1.2, 1.2, 0.1], [1.2, 1.2, -0.1]].forEach(([x, z, y], i) => akPut(AK.priestsE[i + 1], [T[0] + x, 0.6, T[2] + z], Math.PI + y, { t, pose: 'bow', from: 'stand', k: akR(t, s.t0 + 0.1 + i * 0.12, 0.6) }));
    akExt([T[0] + 4.6 - u * 1.2, 3.0, T[2] + 8.5 - u * 1.2], [T[0], 1.6, T[2] - 2], 40);
  } },
  // 12. the open court of the Aten: the disc rises behind it, its rays open on 'Atón'
  { id: 'aton', fn(t: number, u: number, s: Scene) {
    const C = AK.ATEN, ka = akK(s, 'aton'), k = p3Smooth(u); akSun([0, 0.34, -0.94], [C[0], 0, C[2]], 26);
    const A = AK.skyAten; A.visible = true; A.position.set(C[0], p3Lerp(10, 26, k), C[2] - 75); A.scale.setScalar(6); A.pose(akR(t, ka - 0.2, 1.2), t, 16);
    akSmoke(AK.smokeE, t, AK.altars.slice(0, 6).map((p: Vec3) => [p[0], 1.1, p[2]] as Vec3), 20);
    akExt([C[0] + 4, 3.5 + k * 1.5, C[2] + 30 - k * 5], [C[0], 5 + k * 6, C[2] - 20], 48);
  } },
  // 13. one day... the sky darkens, the king rises from the throne on 'impensable'
  { id: 'impensable', fn(t: number, u: number, s: Scene) {
    const T = AK.TER, ki = akK(s, 'impensable'), dk = p3Smooth(u); akSun([0.5, 0.22, 0.83], [T[0], 1, T[2] - 3], 5, 3.0 - dk * 1.6);
    AK.skyU.uDark.value = dk * 0.65; AK.hemi.intensity = 0.6 - dk * 0.4; (AK.st.scene as any).environmentIntensity = 0.32 - dk * 0.2;
    const k = akR(t, ki - 0.25, 0.6);
    akPut(AK.akh, akMix(akSeatPos(), akStandPos(), p3Smooth(k)), 0, { t, pose: 'announce', from: 'sit', k });
    const sh = akShake(t, ki, 0.05);
    akExt(akSh([T[0] + 0.35, 1.75 + k * 0.25, T[2] + 1.4 - u * 1.3], sh), [T[0], 1.95 + k * 0.4, T[2] - 3.6], 36, 0.03 * dk);
  } },
  // 14. the cartouche: the old name is chiselled away, the new golden name glows on 'Akenatón'
  { id: 'nombre', fn(t: number, u: number, s: Scene) {
    akSun(AK_SUN_FRONT, [-6.2, 3, 3], 4);
    const kp = akK(s, 'padre'), kn = akK(s, 'akenaton');
    const state = t < kp ? 0 : t < kn - 0.1 ? p3Clamp((t - kp) / 0.45) : 1.5 + p3Clamp((t - kn + 0.1) / 0.5) * 0.5;
    AK.cart.set(state, t, kp); const sh = akShake(t, kp, 0.03), sh2 = akShake(t, kn, 0.04);
    akExt(akSh(akSh([-5.5, 3.1, 9.2 - u * 1.4], sh), sh2), [-6.2, 3.2, 3.06], 38);
  } },
  // 15. the Aten in the sky: no face, only light (slow orbit)
  { id: 'rostro', fn(t: number, u: number, s: Scene) {
    const C = AK.ATEN; akSun([0, 0.45, -0.9], [C[0], 0, C[2]], 26);
    const A = AK.skyAten; A.visible = true; A.position.set(C[0], 26, C[2] - 75); A.scale.setScalar(6); A.pose(1, t, 16);
    const a = -0.25 + u * 0.5;
    akExt([C[0] + Math.sin(a) * 22, 16, C[2] - 75 + Math.cos(a) * 46], [C[0], 22, C[2] - 75], 34);
  } },
  // 16. the rays reach down to the royal family; the ankh hands reach their faces on 'vida'
  { id: 'manos', fn(t: number, u: number, s: Scene) {
    const kv = akK(s, 'vida'), k = p3Clamp((t - s.t0) / (kv - s.t0));
    const F = akFamily(t, k);
    akExt([F[0] + 0.9 - u * 0.5, 2.45, F[2] + 6.4 - u * 1.8], [F[0], 2.75, F[2]], 42);
  } },
  // 17. only he knew his god: Akhenaten alone in the light, priests bowing in the shade
  { id: 'himnos', fn(t: number, u: number, s: Scene) {
    const C = AK.ATEN, F: Vec3 = [C[0], 0, C[2] + 13]; akSun([0.15, 0.3, -0.94], [F[0], 1, F[2]], 8);
    akPut(AK.akh, F, 0, { t, pose: 'raise', look: 0 });
    [[-2.4, -2.5], [2.4, -2.5], [-3.6, -0.6], [3.6, -0.6]].forEach(([x, z], i) => akPut(AK.priestsE[i + 1], [F[0] + x, 0, F[2] + z], (x > 0 ? -1 : 1) * 0.9, { t, pose: 'deepbow' }));
    const A = AK.skyAten; A.visible = true; A.position.set(F[0] + 10, 32, F[2] - 120); A.scale.setScalar(7); A.pose(1, t, 18);
    akDust(AK.dust, t, [F[0], 2, F[2]], [5, 4, 4], 200);
    akExt([F[0] + 0.6, 1.35, F[2] + 7.0 - u * 1.0], [F[0], 1.85, F[2] - 1], 44);
  } },
  // 18. the priests of Amun: their world trembles (dust and stones fall, the camera shakes)
  { id: 'temblar', fn(t: number, u: number, s: Scene) {
    const kt = akK(s, 'temblar'), q = p3Clamp((t - kt + 0.3) / 0.4);
    AK.amunSpot.intensity = 30; for (const l of AK.lamps) l.tick(t, 0.7 + 0.3 * Math.sin(t * 23) * q);
    AK.shaftM.opacity = 0.14; AK.ihemi.intensity = 0.06;
    AK.priestsI.slice(0, 4).forEach((p: AkBody, i: number) => akPut(p, [(i % 2 ? 1.1 : -1.1) + (i > 1 ? 0.4 : 0), 0, -29.5 - Math.floor(i / 2) * 1.8], (i % 2 ? -1 : 1) * 0.35, { t, pose: 'fear', from: 'look', k: q }));
    akDust(AK.idust, t, [0, 7, -30], [8, 14, 12], 400);
    if (t > kt - 0.3) { AK.fall.visible = true; const r = p3Rnd(41); for (let i = 0; i < 160; i++) { const dt = t - kt + 0.3 - r() * 1.5, x = (r() - 0.5) * 9, z = -26 - r() * 9; if (dt < 0) AK.fall.hide(i); else AK.fall.put(i, x, Math.max(0.05, 17 - 4.9 * dt * dt * 1.4), z, 0.5 + r() * 2.5, 0.5 + r() * 2, 0.5 + r() * 2, dt * 4, dt * 3, 0); } AK.fall.done(); }
    const sh = akShake(t, kt, 0.12), sh2: Vec3 = t > kt ? [Math.sin(t * 61) * 0.02, Math.sin(t * 47) * 0.02, 0] : [0, 0, 0];
    akInt(akSh(akSh([1.4, 1.5, -22.5 - u * 1.5], sh), sh2), [0, 2.6, -31], 40, 0.02);
  } },
  // 19. one man against tradition: Akhenaten on the avenue, arms raised to the sun; the camera pulls back and rises
  { id: 'cierre', fn(t: number, u: number, s: Scene) {
    const k = p3Smooth(u), d: Vec3 = [0.05, 0.2, -0.98]; akSun(d, [0, 3, 20], 24, 3.2);
    akPut(AK.akh, [0, 0, 30], Math.PI, { t, pose: 'raise', from: 'stand', k: akR(t, s.t0 + 0.2, 0.8) });
    const A = AK.skyAten; A.visible = true; A.position.set(0 + d[0] * 300, 3 + d[1] * 300, 30 + d[2] * 300); A.scale.setScalar(14); A.pose(1, t, 18);
    akDust(AK.dust, t, [0, 2, 31], [5, 4, 4], 220);
    akExt([0.9, 1.5 + k * 2.8, 33.6 + k * 12], [0, 2.3 + k * 2.4, 20 - k * 20], 48);
  } },
];
p3Shots(AK_SHOTS, akInit, (t, u, shot, s) => { akRest(t); AK.Tshot = s.t0; shot.fn(t, u, s); });
