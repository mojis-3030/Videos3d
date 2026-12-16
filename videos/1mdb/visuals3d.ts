// Scenes of "1MDB": each one only assembles the world (world3d.ts) at its keys.
const mdW = (i: number) => p3Word(i);
// banknotes flying from A to B in a stream (k = how many)
const mdStream = (sw: any, t: number, A: Vec3, B: Vec3, n: number, k = 1, spread = 0.5, speed = 0.5, size = 1) => {
  const r = p3Rnd(17); sw.visible = true;
  for (let i = 0; i < sw.count; i++) { if (i >= n * k) { sw.hide(i); continue; } const ph = (t * speed + r()) % 1, arc = Math.sin(ph * Math.PI);
    const x = p3Lerp(A[0], B[0], ph) + (r() - 0.5) * spread * arc, y = p3Lerp(A[1], B[1], ph) + arc * spread * 0.8 + (r() - 0.5) * spread * 0.4, z = p3Lerp(A[2], B[2], ph) + (r() - 0.5) * spread * arc;
    sw.put(i, x, y, z, (1 - ph * 0.3) * size, (1 - ph * 0.3) * size, size, t * 3 + i, t * 2 + i * 0.7, Math.sin(t * 4 + i)); }
  sw.done();
};
const mdCityAt = (k: number) => { MD.night.value = k; };
const mdSetSpots = (t: number, on: number[], I = 900) => MD.filmSpots.forEach((l: any, i: number) => { const k = p3Clamp(on[i] ?? 0); l.intensity = k * I; l.cone.visible = k > 0.02; l.cone.material.opacity = 0.16 * k; });
const mdFilmProps = (t: number) => {
  MD.rig.position.set(0.3, 0, -0.5); MD.rig.rotation.y = 0.5; MD.clap.position.set(-0.6, 1.45, 0.7); MD.clap.rotation.set(0, 0.35, 0);
  MD.reels.forEach((r: THREE.Object3D, i: number) => { r.position.set(1.5 + i * 0.32, 0.36, 0.5 - i * 0.55); r.rotation.set(0, -0.6, t * (i + 1) * 0.6); });
  mdDust(MD.haze, t, [0, 3, 0], [10, 6, 10], 300, 2.2);
};
const mdDeskBase = (t: number) => { mdDust(MD.dust, t, [0.4, 1.15, -0.1], [1.2, 0.8, 1.0], 220); MD.lampShaft.visible = true; };
const mdVaultFill = (t: number, k: number) => { const r = p3Rnd(1), n = Math.floor(p3Clamp(k) * 400); MD.cash.visible = true;
  for (let i = 0; i < 400; i++) { if (i >= n) { MD.cash.hide(i); continue; } const gx = i % 20, gz = Math.floor(i / 20) % 10, ly = Math.floor(i / 200), born = p3Clamp((k * 400 - i) / 12);
    MD.cash.put(i, (gx - 9.5) * 1.0, 0.44 + ly * 0.9 + (1 - born) * 2, -2 - gz * 0.85, 1, born, 1, 0, (r() - 0.5) * 0.04, 0); }
  MD.cash.done(); mdDust(MD.vdust, t, [0, 3, -4], [16, 6, 10], 220, 3); };
const mdParty = (t: number) => { luxParty(t); };
const mdBoard = (t: number, grow: number[]) => MD.strings.forEach((s: any, i: number) => s.geometry.setDrawRange(0, Math.floor(s.n * p3Clamp(grow[i] ?? 1) / 6) * 6));
const mdRoutes = (t: number, t0: number, gap = 0.3, rate = 0.9) => MD.routes.forEach((r: any, i: number) => r.grow((t - t0 - i * gap) * rate, t));

const MD_SHOTS = [
  // 1. a country creates a fund: money falls on the investigator's desk, a CONFIDENTIAL file opens
  { id: 'hook', fn(t: number, u: number, s: Scene) {
    const kf = mdK(s, 'fondo'); mdDeskBase(t);
    mdRain(MD.bills, t, [0, 1.25, 0.15], [1.3, 1.1, 0.9], 220, 0.35);
    mdOnDesk(MD.docs[2], -0.12, 0.16, -0.12); MD.docs[2].set(0.25 + 0.75 * mdEase(t, kf - 0.6, 0.6));
    mdOnDesk(MD.docs[0], 0.26, 0.2, 0.25, 0.001); mdStackPile(t, 12, [0.6, 0.783, 0.05]); mdCoins(t, [-0.55, 0.783, 0.32], 0.12, 70);
    mdStrike(t, kf + 0.5, MD.marks.CONFIDENCIAL, [-0.1, 0.787, 0.2], -0.12);
    mdCam('desk', [0.12 - u * 0.1, 1.62 - u * 0.25, 1.2 - u * 0.3], [0, 0.82, 0.1], 44);
  } },
  // 2. billions of dollars: cash stacks pile up, coins pour, a bank transfer unfolds on "cuentas"
  { id: 'millones', fn(t: number, u: number, s: Scene) {
    const km = mdK(s, 'millones'), kc = mdK(s, 'cuentas'); mdDeskBase(t);
    mdRain(MD.bills, t, [0.2, 1.2, 0.1], [1.0, 1.0, 0.7], 120, 0.3);
    mdStackPile(t, 24, [0.32, 0.783, 0.08], 1, km - 0.3); mdCoins(t, [-0.12, 0.783, 0.3], 0.13, 90, km);
    mdOnDesk(MD.docs[1], -0.42, 0.12, 0.15); MD.docs[1].set(mdEase(t, kc - 0.2, 0.5));
    const e = p3Smooth(u); mdCam('desk', mdMix([0.75, 1.15, 0.8], [-0.15, 1.2, 0.85], e), mdMix([0.3, 0.84, 0.05], [-0.3, 0.8, 0.1], e), 40);
  } },
  // 3. shell companies (empty glass boxes) and extraordinary luxuries (diamonds, gold watch)
  { id: 'pantalla', fn(t: number, u: number, s: Scene) {
    const kp = mdK(s, 'pantalla'), kl = mdK(s, 'lujos'); mdDeskBase(t);
    MD.shells.forEach((b: THREE.Object3D, i: number) => { mdOnDesk(b, -0.3 + i * 0.3, 0.02 - Math.abs(i - 1) * 0.06, 0.2); mdPop(b, t, kp - 0.1 + i * 0.15, 1); b.position.y = 0.783; });
    MD.neck.visible = t > kl - 0.05; MD.neck.position.set(-0.08, 0.783, 0.3); mdPop(MD.neck, t, kl - 0.05, 1.3);
    MD.watch.visible = t > kl + 0.1; MD.watch.position.set(0.2, 0.795, 0.33); MD.watch.rotation.set(0.2, t * 0.3, 0); mdPop(MD.watch, t, kl + 0.1, 1.4);
    mdStackPile(t, 8, [0.62, 0.783, -0.1]);
    mdCam('desk', [0.05 + u * 0.12, 1.4 - u * 0.05, 1.3 - u * 0.15], [0, 0.84, 0.12], 40);
  } },
  // 4. "1MDB": Kuala Lumpur at dusk, push toward the fund tower; its letters light up on the word
  { id: 'fondo1mdb', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'mdb'); mdCityAt(0.35); const on = t < k ? 0.15 : 0.15 + 0.85 * p3Clamp((t - k) * 6) * (0.85 + 0.15 * Math.sin(t * 30));
    MD.fundSign.material.opacity = on; MD.fundGlow.material.opacity = 0.6 * on;
    const e = p3Smooth(u); mdCam('city', mdMix([90, 160, -380], [35, 220, -300], e), [-52, 235, -79], 44);
  } },
  // 5. created in Malaysia, 2009: the domed government building, the flag waving
  { id: 'malasia', fn(t: number, u: number, s: Scene) {
    mdCityAt(0.25); const e = p3Smooth(u); mdCam('city', mdMix([-10, 32, 60], [20, 45, 0], e), [100, 50, -140], 40);
  } },
  // 6. it promised growth: cranes turn, new towers rise on "crecimiento"
  { id: 'crecer', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'crecimiento'); mdCityAt(0.15); MD.newB.visible = true;
    const r = p3Rnd(4); for (let i = 0; i < 8; i++) { const g = mdEase(t, k - 0.5 + i * 0.12, 1.4), x = -20 + i * 38 + r() * 10, z = -330 - (i % 3) * 60;
      MD.newB.put(i, x, 0, z, 26 + r() * 10, Math.max(0.1, g * (90 + r() * 120)), 26 + r() * 10); } MD.newB.done();
    mdCam('city', [40 + u * 30, 110 + u * 10, -150 - u * 30], [110, 90, -430], 44);
  } },
  // 7. an international network: routes light up from Kuala Lumpur across the map; red flash on "desviado"
  { id: 'red', fn(t: number, u: number, s: Scene) {
    const kr = mdK(s, 'red'), kd = mdK(s, 'desviado'); MD.klLabel.visible = true;
    mdRoutes(t, kr - 0.6, 0.28, 1.1); mdDust(MD.mdust, t, [8, 1.5, -2], [14, 3, 10], 200, 6); mdRed(mdPulse(t, kd, 0.8) * 0.6);
    const e = p3Smooth(u); mdCam('map', mdMix([11.5, 3.6, 3.2], [7, 11, 9], e), mdMix([10, 0.2, -0.6], [6, 0, -3.2], e), 46);
  } },
  // 8. Jho Low appears: a figure in black walks into the party light, seen from behind
  { id: 'jholow', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'low'); mdParty(t); const w = mdEase(t, s.t0, 2.2);
    mdPut(MD.low, [0.1, 0, p3Lerp(2.2, 0.4, w)], Math.PI, { t, pose: w < 0.98 ? 'stand' : 'pocket', from: 'stand', k: p3Clamp((w - 0.9) * 10), phase: w < 0.98 ? t * 6.5 : undefined });
    MD.luxKey.position.set(0.1, 5.5, -1); MD.luxKey.target.position.set(0.1, 1, 0.4); MD.luxKey.intensity = 90 + mdPulse(t, k, 0.6) * 120; MD.luxKey.target.updateMatrixWorld();
    mdCam('lux', [0.5 - u * 0.2, 1.55, 4.4 - u * 0.5], [0.1, 1.3, -0.6], 42);
  } },
  // 9. a financier with no official post: the board, his card in the center
  { id: 'financiero', fn(t: number, u: number, s: Scene) {
    mdDeskBase(t); mdBoard(t, [0, 0, 0, 0, 0, 0, 0, 0]);
    mdCam('desk', [0.05, 1.72, 0.25 - u * 0.25], [0, 1.72, -1.55], 38);
  } },
  // 10. connections in politics, business and entertainment: red strings grow from the center to each card
  { id: 'conexiones', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'conexiones'); mdDeskBase(t);
    mdBoard(t, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (t - k - i * 0.35) * 1.6));
    mdCam('desk', [0, 1.72, 1.2 - u * 0.15], [0, 1.7, -1.55], 58);
  } },
  // 11. according to US authorities: the "EE. UU." folder opens
  { id: 'eeuu', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'autoridades'); mdDeskBase(t);
    mdOnDesk(MD.folders[1], -0.1, 0.12, -0.1); MD.folders[1].set(mdEase(t, k - 0.1, 0.5));
    mdOnDesk(MD.docs[3], 0.35, 0.05, 0.2); mdOnDesk(MD.news, -0.5, 0.0, 0.3); MD.news.rotation.set(-Math.PI / 2, 0, 0.3);
    mdCam('desk', [0.12, 1.55 - u * 0.08, 0.95], [0.0, 0.78, 0.08], 42);
  } },
  // 12. a central role: the red ring snaps around the center card
  { id: 'central', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'central'); mdDeskBase(t); MD.ring.visible = t > k; MD.ring.scale.set(1 + mdPulse(t, k, 0.25) * 0.4, 0.85 + mdPulse(t, k, 0.25) * 0.3, 1);
    mdCam('desk', [0.02, 1.74, 0.6 - u * 0.5], [0, 1.73, -1.55], 40);
  } },
  // 13. transfers through banks, companies and accounts in different countries
  { id: 'transfer', fn(t: number, u: number, s: Scene) {
    const kb = mdK(s, 'bancos'), ks = mdK(s, 'sociedades'), kc = mdK(s, 'cuentas');
    mdRoutes(t, -99); MD.klLabel.visible = true;
    MD.mbanks.forEach((b: THREE.Object3D, i: number) => mdPop(b, t, kb - 0.1 + i * 0.08, 1.4)); MD.mshells.forEach((b: THREE.Object3D, i: number) => mdPop(b, t, ks - 0.1 + i * 0.08, 2.6));
    for (const p of Object.values(MD.pins) as any[]) p.scale.setScalar(1 + mdPulse(t, kc, 0.5) * 1.2);
    mdDust(MD.mdust, t, [5, 1.5, -2], [16, 3, 10], 200, 6);
    mdCam('map', [9 - u * 7, 8.5, 7.5], [4.5 - u * 1.5, 0, -3.5], 48);
  } },
  // 14. more than 4,500 million dollars: the vault fills with pallets of cash
  { id: 'cifra', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'cifra'); mdVaultFill(t, 0.25 + 0.75 * mdEase(t, k - 0.8, 2.2));
    MD.digits.visible = t > k; mdPop(MD.digits, t, k, 1); MD.digits.position.set(0, 2.9, -4.5);
    const sh = mdShake(t, k, 0.06); mdCam('vault', [2.2 - u * 1.5 + sh[0], 1.6 + u * 2.4 + sh[1], 7.5], [0, 1.6, -5], 46);
  } },
  // 15. embezzled between 2009 and 2015: over the money from above, a red cast
  { id: 'malversados', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'malversados'); mdVaultFill(t, 1); mdRed(0.15 + mdPulse(t, k, 1) * 0.5);
    mdCam('vault', [-3 + u * 3, 9 - u * 1.5, 4], [0, 0.8, -6], 48);
  } },
  // 16. as far as Hollywood: a dark sound stage, the big lights slam on at the word
  { id: 'hollywood', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'hollywood'); mdFilmProps(t); mdSetSpots(t, [t > k ? 1 : 0.15, t > k + 0.12 ? 1 : 0, t > k + 0.24 ? 1 : 0]);
    mdCam('film', [2.6 - u * 0.8, 1.6, 4.8 - u * 0.8], [0, 1.3, -0.5], 44);
  } },
  // 17. funds diverted from 1MDB: a stream of banknotes flies into the cinema camera
  { id: 'desviados', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'desviados'); mdFilmProps(t); mdSetSpots(t, [1, 1, 1]);
    mdStream(MD.filmBills, t, [-4, 2.4, 1.5], [0.3, 1.6, -0.3], 200, 0.3 + 0.7 * mdEase(t, k - 0.4, 0.8), 0.9, 0.35);
    mdCam('film', [1.8 + u * 0.4, 1.9, 4.2], [-0.6, 1.6, -0.2], 46);
  } },
  // 18. "The Wolf of Wall Street": the clapperboard snaps shut on "Lobo"
  { id: 'lobo', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'lobo'); mdFilmProps(t); mdSetSpots(t, [1, 1, 1]);
    MD.clapArm.rotation.z = t < k - 0.25 ? 0.55 : t < k ? 0.55 * (1 - (t - k + 0.25) / 0.25) : 0;
    const sh = mdShake(t, k, 0.02); mdCam('film', [-0.2 + sh[0], 1.6 + sh[1], 2.3 - u * 0.2], [-0.6, 1.47, 0.7], 36);
  } },
  // 19. the film starring Leonardo DiCaprio: around the cinema camera, reels spinning (no actor is shown)
  { id: 'pelicula', fn(t: number, u: number, s: Scene) {
    mdFilmProps(t); mdSetSpots(t, [1, 1, 1]); const a = 0.4 + u * 0.9;
    mdCam('film', [0.3 + Math.sin(a) * 2.6, 1.9, -0.5 + Math.cos(a) * 2.6], [0.3, 1.45, -0.5], 40);
  } },
  // 20. produced by a company co-founded by Riza Aziz: the PRODUCTOR chair
  { id: 'aziz', fn(t: number, u: number, s: Scene) {
    mdFilmProps(t); MD.clap.visible = false; mdSetSpots(t, [1, 0.6, 1]);
    const e = p3Smooth(u); mdCam('film', mdMix([-1.2, 1.3, -0.5], [-0.2, 1.6, 1.6], e), mdMix([-1.5, 0.7, -2.1], [-1.6, 0.7, -1.8], e), 42);
  } },
  // 21. the superyacht Equanimity cruising at sunset
  { id: 'yate', fn(t: number, u: number, s: Scene) {
    MD.yacht.position.set((t - s.t0) * 7 - 40, 0, 0); seaFoam(t);
    mdCam('sea', [MD.yacht.position.x + 120 - u * 30, 30, 150 - u * 20], [MD.yacht.position.x - 5, 6, 0], 40);
  } },
  // 22. bought with money linked to the fund (alleged): low along the hull, golden light
  { id: 'comprado', fn(t: number, u: number, s: Scene) {
    MD.yacht.position.set((t - s.t0) * 7 - 10, 0, 0); seaFoam(t);
    mdCam('sea', [MD.yacht.position.x + 95 - u * 40, 12, 80], [MD.yacht.position.x - 10, 9, 0], 38);
  } },
  // 23. seized in 2018 and sold: stamps on the yacht's photo
  { id: 'incautado', fn(t: number, u: number, s: Scene) {
    const ki = mdK(s, 'incautado'), kv = mdK(s, 'vendido'); mdDeskBase(t);
    MD.yphoto.visible = true; MD.yphoto.position.set(0, 0.785, 0.12); MD.yphoto.rotation.set(-Math.PI / 2, 0, 0.04); mdOnDesk(MD.docs[4], -0.32, 0.05, 0.2); mdOnDesk(MD.folders[3], 0.3, -0.05, -0.25);
    if (t < kv - 0.6) mdStrike(t, ki, MD.marks.INCAUTADO, [-0.02, 0.788, 0.1], -0.15); else { MD.marks.INCAUTADO.visible = true; mdStrike(t, kv, MD.marks.VENDIDO, [0.05, 0.789, 0.19], 0.12); }
    const sh = mdShake(t, ki, 0.01), s2 = mdShake(t, kv, 0.01); mdCam('desk', [0.04 + sh[0] + s2[0], 1.42 - u * 0.05, 0.86], [0, 0.78, 0.1], 40);
  } },
  // 24. that same year Najib Razak lost the elections: ballots fall into the box, the light drops
  { id: 'elecciones', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'perdio'); MD.ballot.visible = true; MD.ballot.position.set(0, 0.84, -1.5);
    const r = p3Rnd(6), sw = MD.ballots; sw.visible = true;
    for (let i = 0; i < sw.count; i++) { const life = 1.6, ph = ((t + r() * life) % life) / life, inside = i % 3 === 0; const y = inside ? 0.86 + 0.02 + (i % 12) * 0.025 : 2.6 - ph * 1.6;
      if (!inside && y < 1.36) { sw.hide(i); continue; } sw.put(i, (r() - 0.5) * 0.36, y, -1.5 + (r() - 0.5) * 0.28, 1, 1, 1, inside ? Math.PI / 2 : t * 3 + i, i, inside ? r() : Math.sin(t * 3 + i)); }
    sw.done(); mdPut(MD.pm, [-0.55, 0, 0.8], Math.PI, { t, pose: t > k ? 'bowhead' : 'stand', from: 'stand', k: (t - k) * 2 });
    const dim = mdEase(t, k, 0.6); MD.courtKey.intensity = 2.6 - dim * 1.6; MD.courtHemi.intensity = 0.35 - dim * 0.2;
    mdCam('court', [0.7, 1.75, 4.0 - u * 0.4], [-0.15, 1.15, -1.0], 40);
  } },
  // 25. later convicted (SRC International case): the gavel falls
  { id: 'condenado', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'condenado'); mdPut(MD.pm, [0.3, 0, -1.0], Math.PI, { t, pose: 'stand' }); mdPut(MD.guard, [1.4, 0, -1.6], -2.6, { t, pose: 'stand' });
    MD.gavel.set(t < k - 0.25 ? 0.9 * mdEase(t, k - 0.9, 0.5) : t < k ? 0.9 * (1 - (t - (k - 0.25)) / 0.25) : 0);
    mdDust(MD.cdust, t, [-1, 3, -3], [6, 6, 6], 240, 3); mdRed(mdPulse(t, k, 0.8) * 0.5);
    const sh = mdShake(t, k, 0.05); mdCam('court', [0.75 + sh[0], 1.6 + sh[1], 2.4 - u * 0.4], [0.45, 1.45, -5.0], 42);
  } },
  // 26. SRC International, a former subsidiary of 1MDB: the two files side by side, the SRC one opens
  { id: 'filial', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'filial'); mdDeskBase(t);
    mdOnDesk(MD.folders[0], -0.34, 0.12, 0.05); mdOnDesk(MD.folders[2], 0.06, 0.12, -0.05, 0.001); MD.folders[2].set(mdEase(t, k - 0.1, 0.5));
    mdCam('desk', [0.0, 1.5, 0.92 - u * 0.06], [-0.1, 0.78, 0.1], 42);
  } },
  // 27. the highest court of Malaysia upheld it in 2022: CONFIRMADO on the file
  { id: 'corte', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'confirmo'); MD.cfiles[0].set(1); const m = MD.cmarks.CONFIRMADO; m.visible = t > k; m.position.set(-0.72, 0.9, -1.48); m.rotation.set(-Math.PI / 2, 0, 0.12); m.scale.setScalar(1.3 + mdPulse(t, k, 0.18) * 0.3);
    mdDust(MD.cdust, t, [-0.5, 1.6, -1.5], [3, 2, 3], 240, 1.5);
    const sh = mdShake(t, k, 0.02); mdCam('court', [-0.55 + sh[0], 1.5, -0.6 - u * 0.1], [-0.7, 0.86, -1.5], 40);
  } },
  // 28. Goldman Sachs helped raise money with bonds: bond certificates whirl around a dark bank tower at night
  { id: 'goldman', fn(t: number, u: number, s: Scene) {
    const kg = mdK(s, 'goldman'), kb = mdK(s, 'bonos'); mdCityAt(1); MD.fundSign.material.opacity = 0; MD.fundGlow.material.opacity = 0;
    const r = p3Rnd(12), sw = MD.bonds, n = 50 + 70 * mdEase(t, kb - 0.6, 0.8); sw.visible = true;
    for (let i = 0; i < sw.count; i++) { if (i >= n) { sw.hide(i); continue; } const a = r() * 6.28 + t * (0.3 + r() * 0.3), R = 38 + r() * 30, y = 40 + ((r() * 220 + t * 18) % 220);
      sw.put(i, -60 + Math.cos(a) * R, y, -60 + Math.sin(a) * R, 1, 1, 1, t + i, a, 0.3); }
    sw.done(); mdCam('city', [50 - u * 20, 80 + u * 50, -260], [-60, 160, -60], 48);
  } },
  // 29. former bankers prosecuted: two suited figures walk toward the bench
  { id: 'banqueros', fn(t: number, u: number, s: Scene) {
    const w = mdEase(t, s.t0, s.t1 - s.t0);
    MD.bankers.forEach((b: MdBody, i: number) => mdPut(b, [-0.5 + i * 1.0, 0, p3Lerp(1.6, -0.4, w) - i * 0.3], Math.PI, { t, pose: 'stand', phase: t * 6.5 + i * 2 }));
    mdCam('court', [0.2, 1.6, 4.0 - u * 0.5], [0.0, 1.3, -3], 40);
  } },
  // 30. Roger Ng convicted, Tim Leissner pleaded guilty: two files stamped
  { id: 'eng', fn(t: number, u: number, s: Scene) {
    const kn = mdK(s, 'ng'), kc = mdK(s, 'culpable'); mdDeskBase(t);
    mdOnDesk(MD.ngDoc, -0.12, 0.14, 0.06); mdOnDesk(MD.tlDoc, 0.12, 0.12, -0.06);
    if (t < kc - 0.6) mdStrike(t, kn, MD.marks.CONDENADO, [-0.12, 0.788, 0.22], -0.12); else { const m = MD.marks.CONDENADO; m.visible = true; m.position.set(-0.12, 0.788, 0.22); m.rotation.set(-Math.PI / 2, 0, -0.12); mdStrike(t, kc, MD.marks.CULPABLE, [0.13, 0.789, 0.2], 0.08); }
    mdCam('desk', [0.0, 1.58, 0.95], [0.0, 0.78, 0.14], 40);
  } },
  // 31. public money: the cash stacks, the report
  { id: 'publico', fn(t: number, u: number, s: Scene) {
    mdDeskBase(t); mdStackPile(t, 24, [0.12, 0.783, 0.05]); mdOnDesk(MD.docs[4], -0.42, 0.15, 0.25); mdCoins(t, [0.55, 0.783, 0.3], 0.12, 60);
    const a = -0.4 + u * 0.6; mdCam('desk', [0.12 + Math.sin(a) * 1.2, 1.3, 0.05 + Math.cos(a) * 1.2], [0.08, 0.84, 0.05], 38);
  } },
  // 32. complex operations that cross borders: notes stream along the routes through the glass shells
  { id: 'fronteras', fn(t: number, u: number, s: Scene) {
    const ko = mdK(s, 'ocultarse'), kf = mdK(s, 'fronteras'); mdRoutes(t, -99);
    MD.mshells.forEach((b: THREE.Object3D, i: number) => mdPop(b, t, ko - 0.2 + i * 0.1, 2.6));
    const A = mdMapP('kl', 0.6), B = mdMapP('ch', 0.6); mdStream(MD.mapBills, t, A, B, 160, 0.4 + 0.6 * mdEase(t, kf - 0.4, 0.5), 2.5, 0.25, 3); mdDust(MD.mdust, t, [5, 1.5, -2], [16, 3, 10], 200, 6);
    mdCam('map', [12 - u * 4, 2.6, 3.5], [4, 0.3, -4.2], 44);
  } },
  // 33. the difficulty of following the trail: the magnifier slides over the evidence
  { id: 'rastro', fn(t: number, u: number, s: Scene) {
    const kr = mdK(s, 'resp'); mdDeskBase(t);
    mdOnDesk(MD.docs[0], -0.45, 0.12, 0.1); mdOnDesk(MD.docs[1], -0.15, 0.16, -0.06); mdOnDesk(MD.docs[3], 0.15, 0.12, 0.08); mdOnDesk(MD.docs[4], 0.45, 0.15, -0.1);
    const x = p3Lerp(-0.5, 0.5, p3Smooth(u)); MD.mag.visible = true; MD.mag.position.set(x, 0.86 + Math.sin(t * 2) * 0.01, 0.2); MD.mag.rotation.y = 0.4;
    mdCam('desk', [x * 0.8, 1.4, 0.98], [x * 0.9, 0.8, 0.12], 40);
  } },
  // 34. it began as a promise: the fund tower glowing at dawn
  { id: 'promesa', fn(t: number, u: number, s: Scene) {
    mdCityAt(0.5 - u * 0.3); MD.fundSign.material.opacity = 0.9 - u * 0.5; MD.fundGlow.material.opacity = 0.4;
    mdCam('city', [80 - u * 20, 120 + u * 20, -370], [-60, 190, -60], 42);
  } },
  // 35. one of the biggest financial scandals of our time: the whole desk, pulling back to the board
  { id: 'escandalo', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'mayores'); mdDeskBase(t); MD.ring.visible = true;
    mdStackPile(t, 16, [0.55, 0.783, 0.1]); mdCoins(t, [0.15, 0.783, 0.38], 0.12, 70); mdOnDesk(MD.docs[2], -0.3, 0.2, -0.1); MD.marks.CONFIDENCIAL.visible = true; MD.marks.CONFIDENCIAL.position.set(-0.28, 0.787, 0.24); MD.marks.CONFIDENCIAL.rotation.set(-Math.PI / 2, 0, -0.22);
    MD.yphoto.visible = true; MD.yphoto.position.set(0.05, 0.785, 0.3); MD.yphoto.rotation.set(-Math.PI / 2, 0, 0.3); MD.marks.INCAUTADO.visible = true; MD.marks.INCAUTADO.position.set(0.04, 0.788, 0.28); MD.marks.INCAUTADO.rotation.set(-Math.PI / 2, 0, 0.15);
    MD.news.visible = t > k; MD.news.position.set(-0.55, 0.79 + (1 - mdEase(t, k, 0.3)) * 0.4, 0.0); MD.news.rotation.set(-Math.PI / 2, 0, 0.35);
    mdOnDesk(MD.folders[0], 0.3, -0.25, 0.3);
    const e = p3Smooth(u); mdCam('desk', mdMix([0.05, 1.3, 0.75], [0.0, 1.55, 2.3], e), mdMix([0, 0.8, 0.1], [0, 1.15, -0.5], e), 44);
  } },
  // 36. reality surpasses any movie: the clapper snaps on "película", the lights go out
  { id: 'final', fn(t: number, u: number, s: Scene) {
    const k = mdK(s, 'pelicula'); mdFilmProps(t); const off = t > k + 0.35 ? 1 - p3Clamp((t - k - 0.35) * 2) : 1; mdSetSpots(t, [off, off, off]);
    MD.clapArm.rotation.z = t < k - 0.2 ? 0.55 : t < k ? 0.55 * (1 - (t - k + 0.2) / 0.2) : 0;
    mdCam('film', [-0.3, 1.55, 2.4 - u * 0.6], [-0.6, 1.45, 0.7], 40);
  } },
];
p3Shots(MD_SHOTS, mdInit, (t, u, shot, s) => { mdRest(t); MD.Tshot = s.t0; shot.fn(t, u, s); });
