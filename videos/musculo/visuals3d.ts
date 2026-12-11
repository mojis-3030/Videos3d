// Scenes of "Entrenar rompe tus músculos": each one only assembles the world (world3d.ts). Every shot moves the camera.
const muShake = (t: number, t0: number, amp = 0.06): Vec3 => { if (t < t0) return [0, 0, 0]; const k = amp * Math.exp(-(t - t0) * 6); return [Math.sin(t * 53) * k, Math.sin(t * 41 + 1) * k, Math.sin(t * 37) * k * 0.5]; };
const muAdd = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const muRed = (v: number) => { if (MU.st.grade) MU.st.grade.uniforms.uRed.value = Math.max(MU.st.grade.uniforms.uRed.value, v); };
const muPulse = (t: number, t0: number, len = 0.6) => (t < t0 ? 0 : Math.max(0, 1 - (t - t0) / len));
const MU_BIC: Vec3 = [-0.27, 1.32, 0.06];
const MU_D = new THREE.Object3D();
const muConfetti = (t: number, t0: number) => {
  const c = MU.confetti; c.visible = t > t0; if (!c.visible) return;
  for (let i = 0; i < 90; i++) {
    const h = (i * 0.754877) % 1, h2 = (i * 0.569840) % 1, h3 = (i * 0.438579) % 1, k = t - t0;
    const burst = Math.min(1, k * 3);
    MU_D.position.set((h - 0.5) * 3.6 * burst + Math.sin(t * 2 + i) * 0.1, 1.6 + burst * (1.8 + h2 * 1.2) - k * k * 0.5 * (0.5 + h3), (h3 - 0.3) * 1.6);
    MU_D.rotation.set(t * (3 + h * 4), t * (2 + h2 * 3), i); MU_D.scale.setScalar(1.6); MU_D.updateMatrix(); c.setMatrixAt(i, MU_D.matrix);
  }
  c.instanceMatrix.needsUpdate = true;
};
const MU_SHOTS = [
  // whip around the athlete curling; on "rompiendo" the biceps cracks with a punch-in and roll
  { id: 'hook', fn(t: number, u: number, s: Scene) {
    // frame 0: already a close-up of the cracked biceps (red flash + shake); pull out to the athlete, punch back in on "rompiendo"
    const ro = muK(s, 'rompe'), k0 = t - s.t0, out = p3Smooth(p3Ramp(t, s.t0 + 0.85, s.t0 + 1.3)), k = p3Ramp(t, ro - 0.15, ro + 0.35);
    const kA = p3Clamp(k0 / 0.9), openA: Vec3 = [-1.08 + 0.22 * kA, 1.04 + 0.1 * kA, 0.66 + 0.12 * kA];
    const a = p3Lerp(1.25, 0.35, p3Smooth(p3Ramp(t, s.t0 + 0.85, ro))), wide: Vec3 = [Math.sin(a) * 3.5, 1.45, Math.cos(a) * 3.5];
    const close: Vec3 = [-0.95 - (t - ro) * 0.04, 1.12, 0.78 - (t - ro) * 0.03];
    const pos = t < ro - 0.15 ? muMix(openA, wide, out) : muMix(wide, close, k), tgt = t < ro - 0.15 ? muMix(MU_BIC, [0, 1.15, 0], out) : muMix([0, 1.15, 0], MU_BIC, k);
    const fov = t < ro - 0.15 ? p3Lerp(p3Lerp(31, 34, kA), 40, out) : p3Lerp(40, 34, k), roll = t < ro - 0.15 ? p3Lerp(0.14 - 0.06 * kA, 0, out) : k * 0.14;
    MU.st.look(muAdd(muAdd(pos, muShake(t, s.t0, 0.035)), muShake(t, ro, 0.05)), tgt, fov, roll);
    const curl = p3Lerp(2.05 + 0.08 * Math.sin(t * 5), muCurl(t, s.t0 - 0.6, 3.0), p3Ramp(t, s.t0 + 0.85, s.t0 + 1.2));
    const crack = t < ro ? 0.42 * (1 - out * 0.5) + 0.06 * Math.sin(t * 9) : 0.21 + p3Ramp(t, ro, ro + 0.6) * 0.41;
    MU.ath.pose({ t, curlR: curl, dumbbell: true, eyes: t > ro || out < 0.5 ? 0.35 : 0.8, crack, burn: t < ro ? 0.55 * (1 - out * 0.6) : 0.22 + p3Ramp(t, ro, ro + 1) * 0.38 });
    muRed(Math.max(muPulse(t, s.t0, 0.7) * 0.8, muPulse(t, ro, 0.8) * 0.9));
  } },
  // crane up over the gym: he grabs the dumbbell and lifts on "pesado"
  { id: 'inicio', fn(t: number, u: number, s: Scene) {
    const pe = muK(s, 'pesado'), lv = muK(s, 'levantas');
    MU.st.look(muAdd([p3Lerp(1.8, 0.7, u), p3Lerp(0.55, 2.0, p3Smooth(u)), p3Lerp(3.0, 3.8, u)], muShake(t, pe, 0.04)), [0, p3Lerp(1.0, 1.15, u), 0], 40, p3Lerp(-0.06, 0.04, u));
    MU.ath.pose({ t, curlR: t < lv ? 0.15 : muCurl(t, lv, 1.9) * p3Ramp(t, lv, lv + 0.3) + 0.15, dumbbell: true, eyes: t > pe ? 0.5 : 1, lean: t > pe ? 0.05 : 0 });
  } },
  // dive into the muscle: brain glows, a cyan signal runs down the nerve, the fibers contract together
  { id: 'senal', fn(t: number, u: number, s: Scene) {
    const ce = muK(s, 'cerebro'), se = muK(s, 'senal'), co = muK(s, 'contraen'), fi = muK(s, 'fibras');
    const dive = p3Smooth(p3Clamp((t - s.t0) / 0.9)), toF = p3Ramp(t, fi - 0.4, fi + 0.6);
    const pos = muMix([9, 8, 15], [3.6 + u * 0.8, 3.4, 7.2], dive), pos2: Vec3 = [4.2 - u, 2.3, 6.2];
    MU.st.view = MU.micro; MU.st.look(muAdd(muMix(pos, pos2, toF), muShake(t, co, 0.05)), muMix([-0.3, 2.6, 0], [0, 0.9, 0], toF), 44, p3Lerp(0.1, -0.05, u));
    MU.brain.visible = MU.nerve.visible = true; MU.brain.pose(muGlowAt(t, ce) * 0.5 + (t > ce ? 0.5 : 0));
    const su = p3Clamp((t - se) / 1.1); MU.signal.visible = t > se && su < 1; MU.signal.position.copy(MU.nervePath.getPoint(su)); MU.signal.scale.setScalar(1 + 0.3 * Math.sin(t * 30));
    const arrive = se + 1.1, cont = t > co ? 0.6 + 0.4 * Math.sin((t - co) * 9) : t > arrive ? 0.25 + 0.25 * Math.sin((t - arrive) * 9) : 0;
    MU.fibers.forEach((f: any, i: number) => f.pose(cont, 0, Math.max(muPulse(t, arrive + i * 0.04, 0.5), muPulse(t, co, 0.7))));
  } },
  // battery rises full; on "dos" it drains to red with a dutch tilt
  { id: 'energia', fn(t: number, u: number, s: Scene) {
    const ba = muK(s, 'bateria'), dr = muK(s, 'drena'), a = 0.7 - u * 0.9, tilt = p3Ramp(t, dr, dr + 0.5) * 0.16;
    const B: Vec3 = [0, 2.75, 0.5];
    muMicro(MU.st, muAdd([B[0] + Math.sin(a) * 4.4, 3.4 - u * 0.4, B[2] + Math.cos(a) * 4.4], muShake(t, dr, 0.03)), [B[0], B[1] - 0.1, B[2]], 42, tilt);
    MU.battery.visible = true; muPop(MU.battery, t, s.t0 + 0.1, [B[0], B[1] + Math.sin(t * 2) * 0.05, B[2]], 0.9); MU.battery.rotation.y = Math.sin(t * 1.5) * 0.3;
    const lvl = 1 - p3Ramp(t, dr, dr + 1.1) * 0.9; MU.battery.pose(lvl, muPulse(t, ba, 0.5));
    MU.fibers.forEach((f: any) => f.pose(0.35 + 0.35 * Math.sin(t * 9)));
    muRed(lvl < 0.3 ? 0.35 + 0.25 * Math.sin(t * 10) : 0);
  } },
  // energy orbs stream into the battery; the thermometer pops and boils on "temperatura"
  { id: 'fabrica', fn(t: number, u: number, s: Scene) {
    const fa = muK(s, 'fabricar'), te = muK(s, 'temp'), a = 1.0 - u * 1.9;
    const B: Vec3 = [0.55, 2.9, 0.5], T: Vec3 = [-0.75, 2.9, 0.5];
    muMicro(MU.st, [Math.sin(a) * 5.0, 3.0 + Math.sin(u * 3) * 0.4, 0.5 + Math.cos(a) * 5.0], [0, 2.3, 0.5], 44, Math.sin(u * 4) * 0.05);
    MU.battery.visible = true; MU.battery.position.set(...B); MU.battery.scale.setScalar(1.0); MU.battery.rotation.y = 0;
    MU.battery.pose(0.1 + p3Ramp(t, fa, fa + 3.0) * 0.85, t > fa ? 0.3 + 0.3 * Math.sin(t * 12) : 0);
    muEnergyStream(t, fa - 0.2, B, 1, [0, 0, 0]);
    MU.thermo.visible = true; muPop(MU.thermo, t, te - 0.15, T, 1.2); MU.thermo.pose(p3Ramp(t, te, te + 0.6) * 0.9 + Math.sin(t * 14) * 0.03 * (t > te ? 1 : 0));
    MU.fibers.forEach((f: any) => f.pose(0.5 + 0.4 * Math.sin(t * 11)));
    muRed(p3Ramp(t, te, te + 0.5) * 0.3);
  } },
  // gym close-up: the biceps burns, a ? pops on "láctico", a red cross smashes on "no"
  { id: 'acido', fn(t: number, u: number, s: Scene) {
    const ar = muK(s, 'ardor'), pq = muK(s, 'pregunta'), no = muK(s, 'no');
    const cam = muMix([-1.9, 1.7, 2.7], [-1.05, 1.45, 1.55], p3Smooth(u));
    MU.st.look(muAdd(cam, muShake(t, no, 0.05)), muMix([-0.1, 1.4, 0], [-0.1, 1.5, 0.1], u), 40, p3Lerp(0.05, -0.04, u));
    MU.ath.pose({ t, curlR: muCurl(t, s.t0, 3.2), dumbbell: true, eyes: 0.35, burn: p3Ramp(t, ar, ar + 1.2) * (0.75 + 0.25 * Math.sin(t * 8)) });
    const Q: Vec3 = [-0.38, 1.55 + Math.sin(t * 3) * 0.04, 0.45];
    if (t < no) { muPop(MU.q, t, pq, Q, 0.35); MU.q.rotation.y = Math.sin(t * 3) * 0.4; }
    else { muPop(MU.cross, t, no, Q, 0.26); MU.cross.rotation.y = -0.6; MU.q.visible = true; MU.q.position.set(...Q); MU.q.scale.setScalar(0.35 * (1 - p3Ramp(t, no, no + 0.25)) + 0.001); }
    muRed(p3Ramp(t, ar, ar + 1) * 0.25);
  } },
  // inside: acid swirls and piles up, then vanishes
  { id: 'acidez', fn(t: number, u: number, s: Scene) {
    const ac = muK(s, 'acidez'), cu = muK(s, 'acumula'), de = muK(s, 'desaparece'), a = 0.9 - u * 1.2, r = p3Lerp(5.0, 6.8, p3Ramp(t, de, de + 1.2));
    muMicro(MU.st, [Math.sin(a) * r, 2.6, Math.cos(a) * r], [0, 0.5, 0], 44, 0.06 * Math.sin(u * 3));
    muAcidPose(t, (p3Ramp(t, ac - 0.6, ac + 0.3) * 0.4 + p3Ramp(t, cu, cu + 0.9) * 0.6) * (1 - p3Ramp(t, de, de + 0.7)));
    MU.fibers.forEach((f: any) => f.pose(0.2 + 0.2 * Math.sin(t * 6)));
  } },
  // slow dolly along the fibers; cracks glow red on "roturas"
  { id: 'dolor', fn(t: number, u: number, s: Scene) {
    const ro = muK(s, 'roturas');
    MU.st.view = MU.micro; MU.st.look(muAdd([p3Lerp(-5.5, 1.0, p3Smooth(u)), 2.0 - u * 0.3, 3.4], muShake(t, ro, 0.06)), [p3Lerp(-2.5, 3.0, p3Smooth(u)), 0.7, 0], 44, p3Lerp(-0.08, 0.06, u));
    const c = p3Ramp(t, ro, ro + 0.8) * 0.55; MU.fibers.forEach((f: any) => f.pose(0, c));
    muRed(muPulse(t, ro, 0.9) * 0.8 + c * 0.25);
  } },
  // rise over the cracked fiber; green cells swirl in on "magia"
  { id: 'magia', fn(t: number, u: number, s: Scene) {
    const ma = muK(s, 'magia'), ce = muK(s, 'celulas');
    muMicro(MU.st, [1.8 - u * 0.6, p3Lerp(1.4, 3.6, p3Smooth(u)), 4.0], [0, 1.1, 0.3], 42, p3Lerp(0.08, 0, u));
    MU.fibers.forEach((f: any) => f.pose(0, 0.55));
    MU.cells.forEach((c: any, i: number) => { const a = i * 1.05 + (t - ma) * 1.6, rr = 1.6 - 0.3 * Math.sin(t + i); muPop(c, t, Math.min(ma, ce) + i * 0.08, [Math.cos(a) * rr, 3.4 + Math.sin(a * 1.3) * 0.4, 0.6 + Math.sin(a) * rr * 0.6], 0.6); c.rotation.set(t, t * 0.7 + i, 0); });
  } },
  // the cells land on the cracks; the cracks heal and the fiber gets thicker
  { id: 'satelite', fn(t: number, u: number, s: Scene) {
    const ll = muK(s, 'llegan'), re = muK(s, 'reparar'), gr = muK(s, 'gruesa'), fu = muK(s, 'fuerte'), a = 0.5 - u * 0.8;
    const push = p3Ramp(t, fu, fu + 0.4);
    muMicro(MU.st, muAdd([Math.sin(a) * p3Lerp(4.6, 3.6, push), p3Lerp(2.8, 2.3, push), Math.cos(a) * p3Lerp(4.6, 3.6, push) + 0.3], muShake(t, gr, 0.04)), [0, 1.0, 0.3], 42, push * 0.06);
    const heal = p3Ramp(t, re, re + 1.8), thick = 1 + p3Ramp(t, gr, gr + 0.5) * 0.1 + p3Ramp(t, fu, fu + 0.4) * 0.08;
    MU.fibers.forEach((f: any) => f.pose(0, 0.55 * (1 - heal), muPulse(t, fu, 0.6) * 0.6, thick, heal > 0 ? Math.max(1 - p3Ramp(t, gr + 0.3, fu + 0.6), 0) : 0));
    MU.cells.forEach((c: any, i: number) => {
      const a0 = i * 1.05 + (t - s.t0) * 1.6, from: Vec3 = [Math.cos(a0) * 1.6, 3.4 + Math.sin(a0 * 1.3) * 0.4, 0.6 + Math.sin(a0) * 1.0];
      const to: Vec3 = [-1.2 + i * 0.5, 1.62, 0.3 + (i % 2) * 0.45], k = p3Smooth(p3Ramp(t, ll + i * 0.1, ll + 1.0 + i * 0.1));
      c.visible = t < re + 2.2; c.position.set(...muMix(from, to, k)); c.scale.setScalar(Math.max(0.001, 0.9 * (1 - p3Ramp(t, re + 1.2, re + 2.2)))); c.rotation.set(t, t * 0.7 + i, 0);
    });
  } },
  // orange mitochondria pop onto the fiber one by one
  { id: 'mito', fn(t: number, u: number, s: Scene) {
    const mi = muK(s, 'mito'), a = 1.0 - u * 1.6;
    muMicro(MU.st, [Math.sin(a) * 5.2, 3.2 - u * 0.3, Math.cos(a) * 5.2], [0, 1.9, 0.3], 42, 0.05 * Math.sin(u * 5));
    MU.fibers.forEach((f: any) => f.pose(0, 0, 0, 1.18));
    MU.mitos.forEach((m: any, i: number) => { muPop(m, t, s.t0 + 0.15 + i * ((mi - s.t0 - 0.15) / 9), [-1.6 + (i % 5) * 0.8, 1.95 + Math.floor(i / 5) * 0.55, 0.3 + (i % 2) * 0.5], 1); m.rotation.set(0, t * 0.6 + i, Math.sin(t + i) * 0.3); m.mat.emissiveIntensity = 0.15 + muPulse(t, mi, 0.6) * 0.6; });
  } },
  // the mitochondria glow and pump energy into a full battery; push-in
  { id: 'central', fn(t: number, u: number, s: Scene) {
    const ce = muK(s, 'centrales'), ag = muK(s, 'aguantes'), B: Vec3 = [0, 3.25, 0.5];
    muMicro(MU.st, [2.2 - u * 1.4, 3.3, p3Lerp(6.6, 4.8, p3Smooth(u))], [0, 2.45, 0.3], 44, p3Lerp(-0.05, 0.05, u));
    MU.fibers.forEach((f: any) => f.pose(0, 0, 0, 1.18));
    MU.mitos.forEach((m: any, i: number) => { m.visible = true; m.scale.setScalar(1 + 0.08 * Math.sin(t * 8 + i)); m.position.set(-1.6 + (i % 5) * 0.8, 1.95 + Math.floor(i / 5) * 0.55, 0.3 + (i % 2) * 0.5); m.rotation.set(0, t * 0.6 + i, Math.sin(t + i) * 0.3); m.mat.emissiveIntensity = 0.15 + (t > ce ? 0.55 + 0.25 * Math.sin(t * 9 + i) : 0); });
    muEnergyStream(t, ce, B, 0.8, [0, 2.1, 0.4]);
    MU.battery.visible = true; muPop(MU.battery, t, s.t0 + 0.2, B, 0.8); MU.battery.pose(0.2 + p3Ramp(t, ce, ag) * 0.8, muPulse(t, ag, 0.8) * 1.5);
  } },
  // night bedroom: crane over the sleeper, Z's float; the biceps grows and glows on "crece"
  { id: 'descanso', fn(t: number, u: number, s: Scene) {
    const cr = muK(s, 'crece'), de = muK(s, 'descansas');
    muBedLook(MU.st, [p3Lerp(1.0, -0.1, p3Smooth(u)), p3Lerp(1.6, 3.0, p3Smooth(u)), p3Lerp(3.0, 2.5, u)], [-0.4, 0.72, 0], 46, p3Lerp(0.05, -0.03, u));
    muLay(MU.sleeper, t, 1 + 0.38 * p3Ramp(t, cr, cr + 0.7) + 0.04 * muPulse(t, de, 0.5), t > cr ? 0.6 + 0.4 * Math.sin((t - cr) * 6) : 0);
    MU.zs.forEach((z: THREE.Sprite, i: number) => { const a = ((t - s.t0) * 0.45 + i / 3) % 1; z.visible = true; z.position.set(-0.85 + a * 0.4, 0.95 + a * 1.0, 0.1); z.scale.setScalar(0.15 + a * 0.25); (z.material as THREE.SpriteMaterial).opacity = 1 - a; });
  } },
  // gym: he flexes; dumbbell, bowl and moon pop on each word; confetti
  { id: 'cierre', fn(t: number, u: number, s: Scene) {
    const ks = ['entrena', 'come', 'duerme'].map((k) => muK(s, k)), cf = muK(s, 'confeti'), a = -0.7 + u * 1.3;
    MU.st.look(muAdd([Math.sin(a) * 3.9, 1.45 + u * 0.2, Math.cos(a) * 3.9], muShake(t, cf, 0.03)), [0, 1.35, 0], 44, Math.sin(u * 3) * 0.04);
    MU.ath.pose({ t, flex: p3Ramp(t, s.t0, s.t0 + 0.4), bicep: 1.3 + 0.05 * Math.sin(t * 6) });
    MU.icons.forEach((o: THREE.Object3D, i: number) => { muPop(o, t, ks[i], [-0.6 + i * 0.6, 1.0 + (i === 1 ? 0.12 : 0) + Math.sin(t * 2.5 + i) * 0.05, 1.0], 0.36); o.rotation.y = Math.sin(t * 2 + i) * 0.5 + (i === 2 ? -0.3 : 0); });
    muConfetti(t, cf);
  } },
];
p3Shots(MU_SHOTS, muInit, (t, u, shot, s) => { muRest(t); shot.fn(t, u, s); });
