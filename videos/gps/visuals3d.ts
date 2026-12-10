// Scenes of "¿Cómo sabe Google Maps dónde estamos?": each one only assembles the world (world3d.ts). Every shot moves the camera.
const GP_D: Vec3 = [GP_DIR.x, GP_DIR.y, GP_DIR.z], GP_A: Vec3 = [GP_T1.x, GP_T1.y, GP_T1.z], GP_B: Vec3 = [GP_T2.x, GP_T2.y, GP_T2.z];
const gpSum = (...v: [Vec3, number][]): Vec3 => v.reduce((a, [p, k]) => gpAdd(a, p, k), [0, 0, 0] as Vec3);
const gpRodTo = (m: THREE.Mesh, a: Vec3, b: Vec3, r: number) => { const L = gpLen(a, b); m.visible = L > 0.01; m.position.set(...gpMix(a, b, 0.5)); m.quaternion.setFromUnitVectors(GP_V(0, 1, 0), GP_V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); m.scale.set(r, Math.max(0.001, L), r); };
const GP_PHONE_TOP: Vec3 = [0, 3.4, 0];
// hide constellation satellites that wander into a close-up
const gpHideNear = (p: Vec3, r: number) => GP.sats.forEach((x: any, i: number) => { if (gpLen(x.position.toArray(), p) < r) { x.visible = false; GP.cShells[i].visible = false; } });
const GP_SHOTS = [
  // fly-down: from a satellite along its beam to Earth; the pin pops on "estás"
  { id: 'hook', fn(t: number, u: number, s: Scene) {
    const S = GP_S[0], f = gpFrame(S), k = p3Ramp(t, s.t0, s.t0 + 5.3);
    const a = gpSum([S, 1], [f.out, 2.6], [f.side, 1.7], [f.up, 0.7]), b = gpSum([GP_P, 1], [GP_D, 9], [GP_A, 6], [GP_B, -5]);
    GP.st.look(gpMix(a, b, k), gpMix(gpAdd(S, f.side, 0.3), gpAdd(GP_P, GP_D, 0.6), k), p3Lerp(42, 38, k));
    GP.hero[0].visible = true; GP.hero[0].pose(0.5 + 0.5 * Math.sin(t * 6)); gpHideNear(S, 6);
    GP.hShells[0].pose(t, S, s.t0, 0.7, 1.5, 1.1);
    GP.beams[0].pose(t, S, GP_P, s.t0 + 0.3, { speed: 6 });
    GP.pin.pose(t, p3Spring(t, gpK(s, 'pin'), 200, 13), 1.6);
  } },
  // phone-orbit: nothing goes up (arrow + cross); on "revés" the arrows come down from the sky
  { id: 'reves', fn(t: number, u: number, s: Scene) {
    const a = -0.55 + u * 0.75, cam: Vec3 = [Math.sin(a) * 7.2, 2.4, Math.cos(a) * 7.2];
    gpCityLook(GP.st, cam, [0, 4.0, 0], 42, t);
    const ma = gpK(s, 'manda'), na = gpK(s, 'nada'), re = gpK(s, 'reves');
    if (t < re) { GP.arrowUp.grow(p3Ramp(t, ma, ma + 0.4)); gpPop(GP.cross, t, na, [0, 5.0, 0.3], 0.85); GP.cross.lookAt(...cam); }
    else {
      GP.arrowsDown.forEach((ar: any, i: number) => ar.grow(p3Ramp(t, re + i * 0.08, re + 0.45 + i * 0.08)));
      GP.cityBeams.forEach((b: any, i: number) => b.pose(t, GP_CITY_SATS[i], GP_PHONE_TOP, re + 0.1, { speed: 22 }));
      GP.citySats.forEach((x: any) => x.pose(1));
    }
  } },
  // constellation: slow orbit, satellites pop in, then they all shout
  { id: 'constelacion', fn(t: number, u: number, s: Scene) {
    const a = 0.15 + u * 0.75; GP.st.look([Math.sin(a) * 76, 27 - u * 7, Math.cos(a) * 76], [0, 1, 0], 40);
    const gr = gpK(s, 'grita');
    GP.sats.forEach((x: any, i: number) => {
      const k = p3Spring(t, s.t0 + 0.1 + i * 0.045, 200, 14); x.scale.setScalar(Math.max(0.01, 1.8 * k)); x.children[x.children.length - 1].visible = k > 0.3;
      x.pose(t > gr ? 1 : 0); GP.cShells[i].pose(t, x.position.toArray(), gr + (i % 7) * 0.05, 0.6, 2.4);
    });
  } },
  // sat-close: one satellite shouting; the clock pops on "hora"
  { id: 'frase', fn(t: number, u: number, s: Scene) {
    const S = GP_S[1], f = gpFrame(S), cam = gpSum([S, 1], [f.out, p3Lerp(8, 6.2, u)], [f.side, p3Lerp(2.0, 1.2, u)], [f.up, 0.8]); gpHideNear(S, 9);
    GP.st.look(cam, gpAdd(S, f.up, 0.55), 40);
    const ho = gpK(s, 'hora');
    GP.hero[1].visible = true; GP.hero[1].pose(0.5 + 0.5 * Math.sin(t * 7));
    GP.hShells[1].pose(t, S, s.t0 - 0.4, 0.55, 1.5, 1.0);
    gpPop(GP.clockA, t, ho, gpAdd(S, f.up, 1.45), 0.75); GP.clockA.lookAt(...cam); GP.clockA.pose(t * 6, gpGlowAt(t, ho));
  } },
  // crane-down in the city: the sky satellites shout, beams flow into the phone, the stopwatch pops on "mide"
  { id: 'escucha', fn(t: number, u: number, s: Scene) {
    const mi = gpK(s, 'mide'), k = p3Ramp(t, s.t0, mi - 0.1);
    const cam = gpMix([3.2, 1.3, 6.2], [4.0, 1.9, 6.8], k);
    gpCityLook(GP.st, cam, gpMix([0, 16, -9], [0, 3.6, 0], k), p3Lerp(52, 44, k), t);
    GP.citySats.forEach((x: any, i: number) => { x.pose(1); GP.cityShells[i].pose(t, GP_CITY_SATS[i], s.t0 - 0.5 - i * 0.2, 0.9, 6, 1.4); });
    GP.cityBeams.forEach((b: any, i: number) => b.pose(t, GP_CITY_SATS[i], GP_PHONE_TOP, gpK(s, 'esc') - 0.4, { speed: 16 }));
    gpPop(GP.clockC, t, mi, [1.35, 3.9, 0.6], 0.8); GP.clockC.lookAt(...cam); GP.clockC.pose(Math.max(0, t - mi) * 200, 0.4);
  } },
  // beam-follow: the signal travels; on "cientos" the satellite slides away and the extra distance glows red
  { id: 'milesima', fn(t: number, u: number, s: Scene) {
    const S = GP_S[2], f = gpFrame(S), st = gpK(s, 'stat'), far = gpAdd(S, f.out, 5 * p3Ramp(t, st, st + 0.5));
    const L = gpNorm(gpAdd(S, GP_P, -1)), perp = gpNorm(gpCrossV(L, [0, 1, 0])), mid = gpMix(GP_P, gpAdd(S, f.out, 5), 0.42);
    GP.st.look(gpSum([mid, 1], [perp, p3Lerp(50, 46, u)], [GP_D, 4]), mid, 40);
    GP.hero[2].visible = true; GP.hero[2].position.set(...far); GP.hero[2].scale.setScalar(1.4); GP.hero[2].pose(gpGlowAt(t, gpK(s, 'mil')));
    GP.beams[2].pose(t, far, GP_P, s.t0 - 1, { speed: 7, width: 1.3 });
    GP.pin.pose(t, 1, 1.6);
    if (t > st) { GP.extra.visible = true; gpRodTo(GP.extra, S, far, 0.16); } else GP.extra.visible = false;
  } },
  // tri-wide: three bubbles grow to the pin; their rings cross on Earth; the pin pops on "ahí"
  { id: 'esferas', fn(t: number, u: number, s: Scene) {
    GP.st.look(gpSum([GP_D, 44], [GP_A, p3Lerp(15, 8, u)], [GP_B, -7]), gpAdd([0, 0, 0], GP_D, 8), 40);
    const tr = gpK(s, 'tres'), es = gpK(s, 'esf'), ah = gpK(s, 'ahi');
    GP.hero.slice(0, 3).forEach((h: any, i: number) => { h.visible = true; h.scale.setScalar(1.6 * Math.max(0.01, p3Spring(t, tr + i * 0.12, 200, 14))); h.pose(t > tr ? 1 : 0); });
    GP.tri.pose(GP_S, [0, 1, 2].map((i) => p3Ramp(t, es + i * 0.35, es + 1.1 + i * 0.35)));
    GP.pin.pose(t, p3Spring(t, ah, 220, 12), 2.4);
  } },
  // push toward the pin: a fourth satellite beams in; the clock snaps to the right time on "corrige"
  { id: 'cuarto', fn(t: number, u: number, s: Scene) {
    const cam = gpSum([GP_D, p3Lerp(42, 28, u)], [GP_A, p3Lerp(9, 6, u)], [GP_B, -6]);
    GP.st.look(cam, gpAdd([0, 0, 0], GP_D, 8), 40);
    const cu = gpK(s, 'cuarto'), co = gpK(s, 'corrige');
    GP.hero.forEach((h: any, i: number) => { h.visible = true; h.scale.setScalar(1.6 * (i < 3 ? 1 : Math.max(0.01, p3Spring(t, cu, 200, 14)))); h.pose(i === 3 && t > cu ? 1 : 0.3); });
    GP.tri.pose(GP_S, [1, 1, 1], 0.6); GP.pin.pose(t, 1, 2.4);
    GP.beams[3].pose(t, GP_S[3], GP_P, cu + 0.2, { speed: 12 });
    const wrong = t * 6 + 22, right = t * 6, sec = wrong + (right - wrong) * p3Spring(t, co, 170, 12);
    GP.clockB.visible = true; GP.clockB.position.set(...gpSum([GP_P, 1], [GP_D, 3.4], [GP_A, 2.2])); GP.clockB.scale.setScalar(1.5); GP.clockB.lookAt(...cam); GP.clockB.pose(sec, gpGlowAt(t, co));
  } },
  // atom-push: orbit around a satellite; the atom hologram pops on "atómicos"
  { id: 'atomicos', fn(t: number, u: number, s: Scene) {
    const S = GP_S[0], f = gpFrame(S), a = -0.5 + u * 0.9, R = p3Lerp(6.5, 5.2, u);
    GP.st.look(gpSum([S, 1], [f.out, R * Math.cos(a)], [f.side, R * Math.sin(a)], [f.up, 0.5]), gpAdd(S, f.up, -0.6), 40);
    const lo = gpK(s, 'loco'), at = gpK(s, 'atom'), ei = gpK(s, 'ein');
    GP.hero[0].visible = true; GP.hero[0].pose(gpGlowAt(t, lo)); gpHideNear(S, 9);
    GP.atom.position.set(...gpAdd(S, f.up, -1.75)); GP.atom.pose(t, 1.2 * p3Spring(t, at, 200, 13), t > ei ? 2.6 : 1);
  } },
  // relativity: tilt from the Earth clock up to the satellite clock, which runs faster on "rápido"
  { id: 'rapido', fn(t: number, u: number, s: Scene) {
    const k = p3Ramp(t, s.t0, s.t0 + 2.6), cam: Vec3 = [p3Lerp(-2, 1, u), p3Lerp(8.5, 11, k), 22];
    GP.st.look(cam, [0, p3Lerp(7.6, 9.2, k), 0], 40);
    const ra = gpK(s, 'rapido');
    const h = GP.hero[1]; h.visible = true; h.position.set(2.3, 12.6, 0); h.scale.setScalar(2); h.lookAt(0, 0, 0); h.pose(t > ra ? 1 : 0.2);
    GP.clockB.visible = true; GP.clockB.position.set(-1.7, 7.9, 1.5); GP.clockB.scale.setScalar(1.6); GP.clockB.lookAt(...cam); GP.clockB.pose(t * 6);
    GP.clockA.visible = true; GP.clockA.position.set(0.9, 10.4, 1.5); GP.clockA.scale.setScalar(1.6); GP.clockA.lookAt(...cam);
    GP.clockA.pose(t * 6 + Math.max(0, t - ra) ** 1.5 * 14, t > ra ? 0.6 + 0.4 * Math.sin(t * 8) : 0);
    GP.sats.forEach((x: any) => { x.visible = false; }); GP.rings.forEach((m: THREE.Mesh) => { m.visible = false; });
  } },
  // screen-push on the phone: the blue dot drifts away with a red trail; red flash on "diez"
  { id: 'error', fn(t: number, u: number, s: Scene) {
    gpCityLook(GP.st, gpMix([1.1, 2.7, 4.4], [0.45, 2.45, 3.3], u), [0, 2.25, 0], 40, t);
    const ma = gpK(s, 'mapa'), st = gpK(s, 'stat'), d = p3Ramp(t, ma - 0.3, st + 0.4);
    const al = t > st ? 0.55 + 0.45 * Math.sin((t - st) * 7) : 0;
    GP.phone.pose(t, 0.3 * d, -0.1 + 0.32 * d, d > 0 ? [0, -0.1] : null, al);
    if (GP.st.grade) GP.st.grade.uniforms.uRed.value = 0.7 * p3Ramp(t, st, st + 0.4);
  } },
  // house-dolly: satellite beams stop at the roof; Wi-Fi arcs; the tower rings
  { id: 'edificio', fn(t: number, u: number, s: Scene) {
    gpCityLook(GP.st, [GP_HX + p3Lerp(4.2, 1.2, u), p3Lerp(5.6, 4.8, u), p3Lerp(20, 18.5, u)], [GP_HX + 1.2, 3.6, -1], 45, t);
    const wi = gpK(s, 'wifi'), an = gpK(s, 'ant'), top = gpAdd([GP_HX + 5, 0, -7], GP.tower.top);
    GP.houseBeams.forEach((b: any, i: number) => b.pose(t, [GP_HX - 1.5 + i * 1.7, 30, 0.5], [GP_HX - 1.5 + i * 1.7, 3.66, 0.5], s.t0 - 2, { speed: 14 }));
    GP.house.pose(t, p3Ramp(t, wi, wi + 0.4));
    GP.towerShells.pose(t, top, an, 1, 4);
    GP.towerBeam.pose(t, top, [GP_HX + 0.6, 1.15, 0.1], an + 0.1, { speed: 12 });
  } },
  // screen-push: into the phone until the blue dot fills the middle; it pulses on "puntito"
  { id: 'puntito', fn(t: number, u: number, s: Scene) {
    gpCityLook(GP.st, gpMix([1.3, 3.0, 4.8], [0.04, 2.2, 1.15], p3Smooth(u)), gpMix([0, 2.35, 0], [0, 2.2, 0], u), 40, t * 0.3);
    const pu = gpK(s, 'punto');
    GP.phone.pose(t, 0, -0.1, null, 0, t > pu ? 0.6 + 0.4 * Math.sin((t - pu) * 6) : 0);
  } },
  // pull-out: from the pin up to the whole constellation beaming to you
  { id: 'cierre', fn(t: number, u: number, s: Scene) {
    const k = p3Smooth(u);
    GP.st.look(gpSum([GP_D, p3Lerp(10, 66, k)], [GP_A, p3Lerp(2, 16, k)], [[0, 1, 0], p3Lerp(0.5, 14, k)]), gpAdd([0, 0, 0], GP_D, p3Lerp(6.3, 1, k)), 40);
    const ei = gpK(s, 'ein');
    GP.pin.pose(t, 1, p3Lerp(1.4, 2.6, k));
    GP.hero.forEach((h: any, i: number) => { h.visible = true; h.scale.setScalar(1.6); h.pose(1); GP.beams[i].pose(t, GP_S[i], GP_P, s.t0 - 1, { speed: 10 }); });
    GP.sats.forEach((x: any, i: number) => { x.scale.setScalar(1.6); x.pose(t > ei ? 1 : 0); GP.cShells[i].pose(t, x.position.toArray(), ei + (i % 5) * 0.06, 0.5, 2.2); });
  } },
];
p3Shots(GP_SHOTS, gpInit, (t, u, shot, s) => { gpRest(t); shot.fn(t, u, s); });
