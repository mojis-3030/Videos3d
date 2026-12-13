// "Mi abuela vendió la Luna": each scene only places the camera and poses the world built in world-cartoon.ts.
const alK = (s: Scene, id: string, d = s.t0 + 1) => s.keys?.find((k) => k.id === id)?.t ?? d;
/** impact shake: 7 frames, flipping sign each frame, from t0 */
const alShake = (t: number, t0: number, amp = 0.06) => { const f = Math.round((t - t0) * 30); return f >= 0 && f < 7 ? (f % 2 ? -1 : 1) * amp * (1 - f / 7) : 0; };
const AL_ROOM_CAM: [ALV3, ALV3] = [[0.3, 1.9, 7.0], [-0.5, 1.4, -2.0]];
const AL_GRANNY_AT: ALV3 = [-1.2, 0, -2.5];
const AL_MOON_SKY: ALMoon = { at: [0, 17, -40], r: 6, face: 'happy', glow: 1.1 };
const AL_NORSE_MOON: ALV3 = [40.9, 2.0, -11.5];
const alSkyDraw = (p: ALPen) => {   // a little night sky with an arrow up: "hang it back"
  const g = p.g; p.ol = 10;
  p.ell(150, 170, 130, 130, '#2a2278');
  for (let i = 0; i < 9; i++) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(70 + alHash(i + 3) * 160, 90 + alHash(i + 9) * 160, 4 + 4 * alHash(i), 0, 7); g.fill(); }
  p.poly([[150, 20], [215, 95], [180, 95], [180, 150], [120, 150], [120, 95], [85, 95]], '#2ef2ff');
};
const alListing = (st: ReturnType<typeof CT.stage>, t: number, t0: number, ugly: boolean, tag: boolean, at: ALV3 = [-0.3, 1.9, -1.4]) => {
  const k = alPop(t, t0); if (k <= 0) return;
  st.card({ key: `al-list-${ugly ? 1 : 0}${tag ? 1 : 0}`, cw: 600, ch: 800, draw: alListingDraw(ugly, tag), at, w: 0.8 * k, h: 1.07 * k });
};

CT.shots([
  { id: 'hook', fn(t: number, u: number, s: Scene) {                     // crane down from the giant moon to grandma
    const st = AL.st!, k = alEase((t - 0.3) / 3.4), laptop = alK(s, 'laptop');
    st.light('night', { view: [0, -1] });
    const pos = alMixV([0, 11, 5], AL_ROOM_CAM[0], k), tgt = alMixV([0, 16, -40], AL_ROOM_CAM[1], k);
    st.look([pos[0] - u * 0.3, pos[1], pos[2] - u * 0.5], tgt, alMix(34, 38, k), 3 * k);
    alPose(t, { moon: AL_MOON_SKY, doors: 0, leak: 0.5 });
    alGranny(st, AL_GRANNY_AT, 'type', t);
    if (t > laptop) st.effect('burst', [-1.2, 1.35, -1.55], 0.8, (t - laptop) / 0.5);
    const days = alK(s, 'days'); if (t > days) st.effect('stars', [-1.2, 2.45, -2.4], 0.7, ((t - days) * 2) % 1);
  } },
  { id: 'ad', fn(t: number, u: number, s: Scene) {                       // the listing: push in on grandma
    const st = AL.st!;
    st.light('night', { view: [0, -1] });
    st.look([-0.55 - u * 0.2, 1.8, 4.4 - u * 1.1], [-0.75, 1.55, -2.0], 38, 2 - u * 3);
    alPose(t, { moon: null, doors: 0, leak: 0.5 });
    const clock = alK(s, 'clock'); if (t > clock && t < clock + 0.6) st.effect('burst', [-2.4, 2.5, -2.85], 1.0, (t - clock) / 0.6);
    alGranny(st, AL_GRANNY_AT, t > alK(s, 'tag') ? 'grin' : 'type', t);
    alListing(st, t, alK(s, 'list'), t > alK(s, 'ugly'), t > alK(s, 'tag'));
    const ugly = alK(s, 'ugly'); if (t > ugly && t < ugly + 0.5) st.effect('puff', [-0.3, 1.9, -1.3], 0.9, (t - ugly) / 0.5);
  } },
  { id: 'buyer', fn(t: number, u: number, s: Scene) {                    // grandma laughs; cut to Norway; coupons rain
    const st = AL.st!, nor = alK(s, 'norway');
    st.light('night', { view: [0, -1] });
    if (t < nor) {
      st.look([-0.9, 1.8, 2.6 - (t - s.t0) * 0.2], [-1.15, 1.75, -2.2], 38, -3);
      st.dof(10, [-1.2, 1.9, -2.5]);
      alPose(t, { moon: null, doors: 0, leak: 0.5 });
      alGranny(st, AL_GRANNY_AT, 'laugh', t);
      alListing(st, t, -10, true, true, [-0.45, 1.95, -1.6]);
      return;
    }
    const v = (t - nor) / (s.t1 - nor);
    st.look([40 + v * 0.3, 1.6, -1.5 - v * 1.2], [40.3, 2.4, -12], 44, alShake(t, nor, 1.5));
    alPose(t, { moon: { at: [AL_NORSE_MOON[0], AL_NORSE_MOON[1] + 0.1 * Math.sin(t * 3), AL_NORSE_MOON[2]], r: 0.9, face: 'happy', glow: 1 } });
    alNorse(st, [39.4, 0, -11], 'happy', t);
    const c0 = alK(s, 'coupons');
    for (let i = 0; i < 12; i++) {
      const tt = t - c0 - alHash(i + 5) * 0.6; if (tt < 0) continue;
      const y = Math.max(0.1, 5.2 - tt * 3.2), x = 37.6 + alHash(i) * 5.2 + 0.3 * Math.sin(tt * 4 + i), z = -10.2 - alHash(i + 20) * 1.5;
      st.card({ key: 'al-coupon' + (i % 4), cw: 300, ch: 160, draw: alCouponDraw(i % 4), at: [x, y, z], w: 0.55, h: 0.29, rot: y > 0.1 ? Math.sin(tt * 5 + i) * 0.8 : (alHash(i + 2) - 0.5) });
    }
  } },
  { id: 'empty', fn(t: number, u: number) {                              // tilt up: the sky is empty
    const st = AL.st!, k = alEase(u * 1.3);
    st.light('night', { view: [0, -1] });
    st.look([40, alMix(1.6, 1.2, k), alMix(-2.7, -1, k)], alMixV([40.3, 2.4, -12], [36, 34, -70], k), alMix(44, 50, k), 0);
    alPose(t, { moon: null });
    alNorse(st, [39.4, 0, -11], 'happy', t);
  } },
  { id: 'wolves', fn(t: number, u: number, s: Scene) {                   // confused wolves, one howls at the neon lamp
    const st = AL.st!, howl = alK(s, 'howl'), conf = alK(s, 'confused');
    st.light('night', { view: [0, -1] });
    const zoom = t > howl ? alEase((t - howl) / 0.8) : 0;
    st.look([-39.5 - u * 0.8 + zoom * 0.4, 1.6, -1.8 - u * 0.6 - zoom * 1.5], [-39.4 + zoom * 0.3, 1.9 + zoom * 0.4, -10.5], 40, 3 - u * 4);
    alPose(t, { moon: null });
    alWolf(st, 21, [-40.2, 0, -10], t > conf ? 'confused' : 'sit');
    alWolf(st, 22, [-39.1, 0, -9.6], t > howl ? 'howl' : t > conf + 0.3 ? 'confused' : 'sit', false);
    alWolf(st, 23, [-41.1, 0, -11.2], t > conf + 0.15 ? 'confused' : 'sit', true);
    if (t > howl) st.effect('note', [-38.5, 2.6 + ((t - howl) * 0.6) % 1, -9.5], 0.35, ((t - howl) * 2) % 1);
  } },
  { id: 'twist', fn(t: number, u: number, s: Scene) {                    // snap zoom, then Norway: he kicks the moon back
    const st = AL.st!, snap = alK(s, 'snap'), back = alK(s, 'back'), cut = WORDS[76]?.t0 ?? 24.26;
    st.light('night', { view: [0, -1] });
    if (t < cut) {
      const z = t > snap ? 1 : 0, sh = alShake(t, snap, 0.08);
      st.look([-39.2 + sh, 1.6, -4.5 - (t - s.t0) * 0.3], [-39.1, 1.4, -9.6], z ? 24 : 38, sh * 40);
      alPose(t, { moon: null });
      alWolf(st, 21, [-40.2, 0, -10], 'confused');
      alWolf(st, 22, [-39.1, 0, -9.6], t > snap ? 'confused' : 'howl', false);
      alWolf(st, 23, [-41.1, 0, -11.2], 'confused', true);
      if (t > snap) st.effect('burst', [-38.8, 2.3, -9.4], 0.9, (t - snap) / 0.5);
      return;
    }
    st.look([40.2, 1.7, -3.2 + (t - cut) * 0.3], [40.4, 2.3, -12], 42, alShake(t, back, 1.2));
    const fly = alEase((t - back) / 0.85);
    const at = alMixV(AL_NORSE_MOON, [28, 14, -34], fly);
    alPose(t, { moon: { at, r: alMix(0.9, 1.6, fly), face: 'sad', glow: 1, spin: fly * 6 } });
    alNorse(st, [39.4, 0, -11], t > back - 0.2 ? 'kick' : 'pajamas', t);
    if (t > back && t < back + 0.5) st.effect('puff', [41.2, 1.8, -11.2], 1.0, (t - back) / 0.5);
  } },
  { id: 'bright', fn(t: number, u: number, s: Scene) {                   // "it was too bright": sleepy man, glowing moon
    const st = AL.st!, glow = alK(s, 'glow');
    st.light('night', { view: [0, -1] });
    st.look([40.1, 1.9, -4.6 - u * 1.0], [40.1, 2.0, -11.2], 40, -2 + u * 3);
    st.dof(10, [39.4, 2.1, -11]);
    const g = 1 + 1.3 * alEase((t - glow) / 0.6) + (t > glow ? 0.2 * Math.sin(t * 9) : 0);
    alPose(t, { moon: { at: [40.85, 2.1 + 0.08 * Math.sin(t * 2), -11.6], r: 0.75, face: t > glow ? 'smug' : 'happy', glow: g } });
    alNorse(st, [39.5, 0, -11], 'pajamas', t);
    if (t > glow && t < glow + 0.5) st.effect('burst', [40.85, 2.1, -11.2], 1.6, (t - glow) / 0.5);
    st.effect('stars', [39.5, 2.55, -10.9], 0.55, (t * 1.5) % 1);
  } },
  { id: 'closet', fn(t: number, u: number, s: Scene) {                   // grandma opens the wardrobe: the moon is inside
    const st = AL.st!, open = alK(s, 'open');
    st.light('night', { view: [0, -1] });
    st.look([0.9 + u * 0.3, 1.7, 4.8 - u * 0.7], [1.15, 1.3, -2.0], 40, 2);
    alPose(t, { moon: null, doors: (t - open) / 0.45, leak: 0.8, inFace: 'happy' });
    alGranny(st, [0.4, 0, -1.2], t > open ? 'open' : 'proud', t);
    if (t > open && t < open + 0.5) st.effect('burst', [1.9, 1.3, -2.0], 1.4, (t - open) / 0.5);
  } },
  { id: 'cry', fn(t: number, u: number, s: Scene) {                      // the closed wardrobe cries
    const st = AL.st!, tears = alK(s, 'tears');
    st.light('night', { view: [0, -1] });
    st.look([1.9, 1.45, 2.4 - u * 1.4], [1.9, 1.2, -2.0], 38, 0);
    st.dof(11, [1.9, 1.2, -2.0]);
    alPose(t, { moon: null, doors: 0, leak: 0.7 + 0.3 * Math.sin(t * 7) });
    if (t > tears) for (let i = 0; i < 6; i++) {
      const ph = ((t - tears) * 1.1 + i / 6) % 1;
      st.card({ key: 'al-tear', cw: 120, ch: 140, draw: alTearDraw, at: [1.9 + (i % 2 ? 0.05 : -0.05), 1.2 - ph * 1.1, -1.97], w: 0.11, h: 0.13 });
    }
  } },
  { id: 'question', fn(t: number, u: number, s: Scene) {                 // sell it or hang it back?
    const st = AL.st!, sell = alK(s, 'sell'), sky = alK(s, 'sky');
    st.light('night', { view: [0, -1] });
    st.look([0.1, 1.65, 3.4 - u * 0.5], [0.1, 1.5, -1.4], 40, 0);
    st.dof(9, [0.1, 1.55, -1.2]);
    alPose(t, { moon: { at: [0.1, 1.55 + 0.06 * Math.sin(t * 3), -1.2], r: 0.42, face: 'sad', glow: 0.8 }, doors: 1, inMoon: 0 });
    const a = alPop(t, sell), b = alPop(t, sky);
    if (a > 0) st.card({ key: 'al-tag', cw: 400, ch: 300, draw: alTagDraw, at: [-0.42, 0.95, -1.1], w: 0.6 * a, h: 0.45 * a });
    if (b > 0) st.card({ key: 'al-sky', cw: 300, ch: 300, draw: alSkyDraw, at: [0.62, 0.95, -1.1], w: 0.5 * b, h: 0.5 * b });
  } },
  { id: 'loop', fn(t: number, u: number, s: Scene) {                     // she is already writing another listing
    const st = AL.st!;
    st.light('night', { view: [0, -1] });
    st.look([-0.7 - u * 0.2, 1.85, 3.4 - u * 0.9], [-0.8, 1.6, -2.0], 38, -2 + u * 4);
    alPose(t, { moon: null, doors: 0, leak: 0.8 });
    alGranny(st, AL_GRANNY_AT, t > alK(s, 'again') ? 'grin' : 'type', t);
    alListing(st, t, alK(s, 'again'), false, true);
  } },
], alInit, (t, u, shot, s) => shot.fn(t, u, s));
