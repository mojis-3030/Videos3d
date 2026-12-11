// Scenes of "Estante de PVC para zapatos": each one only assembles the world (world3d.ts). Every shot moves the camera.

// ---- HTML on top of the 3D (built once per scene, animated on the video's timeline)
const epEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
// the hook sign "¿TUBOS DE AGUA?": slams in (or is already there), fades out at 2.85 s
const epSign = (w: World, t0: number, slam: boolean) => {
  const pill = (bg: string, fg: string, txt: string) => `<div style="font:900 136px/1 Inter, 'DejaVu Sans', Arial, sans-serif;letter-spacing:-2px;background:${bg};color:${fg};padding:16px 40px 20px;border-radius:24px;box-shadow:0 12px 0 rgba(0,0,0,0.35);border:6px solid #15161c">${txt}</div>`;
  const box = epEl(w, 'position:absolute;left:0;top:1240px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:16px;opacity:0',
    pill('#ffd23a', '#15161c', '¿TUBOS') + pill('#e5484d', '#ffffff', 'DE AGUA?'));
  if (slam) w.tl.fromTo(box, { scale: 1.3, opacity: 1, rotation: -7 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.22, ease: 'back.out(1.8)' }, t0);
  else w.tl.fromTo(box, { opacity: 0, rotation: -3 }, { opacity: 1, rotation: -3, duration: 0.01 }, t0);
  w.tl.to(box, { opacity: 0, scale: 0.85, duration: 0.18 }, 2.85);
};
// a white flash at time t
const epFlash = (w: World, at: number) => {
  const f = epEl(w, 'position:absolute;inset:0;background:#fffbe8;opacity:0');
  w.tl.fromTo(f, { opacity: 0 }, { opacity: 0.55, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.3 }, at + 0.04);
};
// "GUÁRDALO" with a bookmark icon: pops, then pulses
const epSave = (w: World, at: number) => {
  const icon = `<svg width="92" height="112" viewBox="0 0 24 30"><path d="M3 2h18v26l-9-6.5L3 28z" fill="#ffd23a" stroke="#15161c" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const e = epEl(w, 'position:absolute;left:0;top:1330px;width:1080px;display:flex;justify-content:center;opacity:0',
    `<div style="display:flex;align-items:center;gap:28px;background:#2f6fde;border:6px solid #15161c;border-radius:30px;padding:18px 46px;box-shadow:0 12px 0 rgba(0,0,0,0.35);font:900 116px/1 Inter, 'DejaVu Sans', Arial, sans-serif;color:#fff">${icon}GUÁRDALO</div>`);
  w.tl.fromTo(e, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(2)' }, at);
  w.tl.to(e, { scale: 1.07, duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, at + 0.5);
};

// a bigger step label ("PASO 1/5") for this video, so it reads on a phone
const epBigLabel = () => { if (document.getElementById('ep-style')) return; const st = document.createElement('style'); st.id = 'ep-style';
  st.textContent = '.label { font-size: 44px !important; padding: 14px 34px !important; top: 172px !important; border: 4px solid #15161c; letter-spacing: 2px !important; }'; document.head.appendChild(st); };

// ---- camera helpers
const epOrbit = (t: number, a: number, r: number, h: number, target: Vec3, fov = 38, roll = 0) => epLook([Math.sin(a) * r, h, Math.cos(a) * r], target, fov, t, roll);
// glow rings pulsing on some joints, popping from t0
const epGlowJoints = (t: number, idx: number[], t0: number, k = 1) => idx.forEach((j, n) => {
  const r = EP.rings[n], s = epPop(t, t0 + n * 0.03) * k * (1 + 0.18 * Math.sin(t * 9 + n)); r.visible = s > 0.01; r.scale.set(0.11 * s, 0.11 * s, 1); r.position.set(...EP_JOINTS[j]);
});
const EP_DONE2: EpPlan = { cb: EP_DONE, tb: EP_DONE, lg: EP_DONE, cm: EP_DONE, tm: EP_DONE };

const EP_SHOTS = [
  // mess-push: shoes rain down and bounce from frame 0; the sign slams in
  { id: 'hook', html(w: World, s: Scene) { epBigLabel(); epSign(w, 0, true); },
    fn(t: number, u: number, s: Scene) {
      epLook([p3Lerp(0.3, 0.08, u), p3Lerp(1.3, 1.1, u), p3Lerp(2.35, 1.95, u)], [0, 0.0, 0.05], 40, t);
      epMess(t, s.t0 + 0.12);
    } },
  // orbit-fast around the finished rack; pop + flash on "esto"
  { id: 'reveal', html(w: World, s: Scene) { epSign(w, s.t0, false); epFlash(w, epK(s, 'esto')); },
    fn(t: number, u: number, s: Scene) {
      const k = 1 - Math.exp(-(t - s.t0) * 2.4), es = epK(s, 'esto');
      epOrbit(t, p3Lerp(-1.25, 0.32, k), 2.7, 1.05, [0, 0.25, 0], 38);
      epRack(t, EP_ALL); epShoesOn(true); EP_PAINT.uPX.value = 10;
      EP.rack.scale.setScalar(t > es ? 1 + 0.08 * Math.exp(-(t - es) * 6) * Math.sin((t - es) * 14) : 1);
      if (t > es) epGlowJoints(t, [8, 9, 10, 11, 4, 5, 6, 7], es, 0.9);
    } },
  // pile-slide: six tubes drop into a row; label on "pulgada"
  { id: 'tubos', fn(t: number, u: number, s: Scene) {
      epLook([p3Lerp(0.82, 0.7, u), p3Lerp(0.3, 0.26, u), p3Lerp(0.66, 0.56, u)], [0.17, 0.02, 0.0], 36, t);
      epRow(EP.rowL, t, epK(s, 'tubos') - 0.25, -0.15, 0.06);
      epShow(EP.lab.inch, t, epK(s, 'pulgada'), [0.3, 0.1, 0.06], 0.55);
    } },
  // top-push: 8 three-way, 4 four-way, the hacksaw drops
  { id: 'conectores', fn(t: number, u: number, s: Scene) {
      epLook([p3Lerp(0.06, 0, u), p3Lerp(1.45, 1.25, u), p3Lerp(0.95, 0.82, u)], [0, 0, 0.0], 38, t);
      const o = epK(s, 'ocho'), c = epK(s, 'cuatro'), sg = epK(s, 'segueta');
      EP.c3.forEach((x: any, i: number) => { const off = epFall(t, o + 0.1 + i * 0.05, 0.25); x.visible = off !== null; x.position.set(-0.245 + i * 0.07, 0.03 + (off ?? 0), -0.06); x.rotation.set(0, 0.5, 0); });
      EP.c4.forEach((x: any, i: number) => { const off = epFall(t, c + 0.1 + i * 0.06, 0.25); x.visible = off !== null; x.position.set(-0.105 + i * 0.07, 0.062 + (off ?? 0), 0.1); x.rotation.set(0, 0.5, 0); });
      epShow(EP.lab.x8, t, o + 0.4, [0.2, 0.1, 0.03], 0.7); epShow(EP.lab.x4, t, c + 0.3, [-0.2, 0.14, 0.12], 0.7);
      const off = epFall(t, sg + 0.15, 0.4); EP.saw.visible = off !== null; EP.saw.position.set(0.02, 0.012 + (off ?? 0), 0.27); EP.saw.rotation.set(-Math.PI / 2, 0, 0.12);
    } },
  // cut-track: tape along the tube, the saw saws, six long tubes drop, label "60 cm"
  { id: 'corte1', fn(t: number, u: number, s: Scene) {
      const co = epK(s, 'corta'), se = epK(s, 'seis'), k = p3Ramp(t, se - 0.3, se + 0.9);
      epLook(epMix([0.8, 0.5, 0.85], [0.22, 1.0, 1.45], k), epMix([0.26, 0.05, -0.02], [0, 0.02, 0], k), 38, t);
      epRow(EP.rowL, t, se, -0.15, 0.06); const keep = EP.rowL[2]; keep.visible = true; keep.position.set(0, EP_R, -0.03);
      EP.tape.visible = true; EP.tape.position.set(-0.37, 0.035, 0.03); EP.tape.extend(0.68 * p3Ramp(t, s.t0, s.t0 + 0.45));
      const lift = p3Ramp(t, se + 0.1, se + 0.5);
      EP.saw.visible = t > co - 0.2 && lift < 1; EP.saw.position.set(0.29, 0.07 + lift * 0.5, -0.03 + 0.045 * Math.sin((t - co) * 24));
      EP.saw.rotation.set(0, Math.PI / 2, 0.05);
      epShow(EP.lab.l60, t, epK(s, 'l60'), [0, 0.13, 0.13], 1);
    } },
  // rows-high: the 30s and the 25s join the long ones
  { id: 'corte2', fn(t: number, u: number, s: Scene) {
      epLook([p3Lerp(0.08, 0.0, u), p3Lerp(1.5, 1.4, u), p3Lerp(1.3, 1.2, u)], [0, 0, 0.0], 38, t);
      epRow(EP.rowL, t, EP_DONE, -0.3, 0.05);
      epRow(EP.rowS, t, epK(s, 'l30') - 0.3, 0.03, 0.05, -0.16);
      epRow(EP.rowG, t, epK(s, 'ocho'), 0.0, 0.04, 0.19, 0.06);
      epShow(EP.lab.l30, t, epK(s, 'l30'), [-0.13, 0.11, 0.16], 0.8); epShow(EP.lab.l25, t, epK(s, 'l25'), [0.16, 0.11, 0.14], 0.8);
    } },
  // build-orbit: bottom corners, the rectangle, the legs up
  { id: 'base', fn(t: number, u: number, s: Scene) {
      epOrbit(t, p3Lerp(0.5, 0.85, u), 2.3, p3Lerp(1.05, 1.15, u), [0, 0.22, 0], 38);
      const re = epK(s, 'rect'), es = epK(s, 'esq');
      epRack(t, { cb: s.t0 + 0.3, tb: re, lg: epK(s, 'patas') }, 0.12);
      if (t > es && t < es + 1.6) epGlowJoints(t, [0, 1, 2, 3], es, 1 - p3Ramp(t, es + 1.1, es + 1.6));
    } },
  // build-orbit higher: 4-way corners, the middle rectangle
  { id: 'medio', fn(t: number, u: number, s: Scene) {
      epOrbit(t, p3Lerp(0.85, 1.05, u), 2.35, p3Lerp(1.2, 1.3, u), [0, 0.3, 0], 38);
      epRack(t, { cb: EP_DONE, tb: EP_DONE, lg: EP_DONE, cm: epK(s, 'esq'), tm: epK(s, 'repite') }, 0.12);
    } },
  // kick: jump + flash, the two levels shine, the upper legs drop in
  { id: 'segundo', html(w: World, s: Scene) { epFlash(w, epK(s, 'ya')); },
    fn(t: number, u: number, s: Scene) {
      const ya = epK(s, 'ya'), d = t > ya ? Math.exp(-(t - ya) * 5) : 0;
      epOrbit(t, p3Lerp(-0.4, -0.15, u), 2.35 - 0.25 * d, 1.1 + 0.05 * d, [0, 0.3, 0], 38 - 5 * d, 0.06 * d * Math.sin((t - ya) * 12));
      epRack(t, { ...EP_DONE2, lu: epK(s, 'para') }, 0.1);
      epGlowJoints(t, [4, 5, 6, 7], ya, 1 - p3Ramp(t, ya + 1.2, ya + 1.7));
    } },
  // from above: top corners facing down, the top rectangle
  { id: 'ultimo', fn(t: number, u: number, s: Scene) {
      epOrbit(t, p3Lerp(0.2, 0.42, u), 2.15, p3Lerp(2.3, 2.15, u), [0, 0.3, 0], 38);
      epRack(t, { ...EP_DONE2, lu: EP_DONE, ct: epK(s, 'esq'), tt: epK(s, 'tres') }, 0.12);
    } },
  // joint-close: dry fit (the top corner lifts and goes back), check, glue on every joint
  { id: 'consejo', fn(t: number, u: number, s: Scene) {
      const sn = epK(s, 'sin'), en = epK(s, 'encaja'), pg = epK(s, 'pega'), k = p3Ramp(t, pg - 0.5, pg + 0.7);
      const J: Vec3 = [0.3, 0.61, 0.15];
      epLook(epMix([0.78, 0.86, 0.72], [1.2, 1.2, 2.05], k), epMix([J[0] - 0.02, J[1] - 0.04, J[2]], [0, 0.32, 0], k), 38, t);
      epRack(t, EP_ALL);
      const ct = EP.P.ct[1].o; ct.position.y = EP_Y[2] + 0.07 * Math.sin(Math.PI * p3Ramp(t, sn, sn + 0.5));
      epShow(EP.check, t, en, [J[0] + 0.03, J[1] + 0.12, J[2] + 0.06], 0.75);
      if (t > pg - 0.25) { const off = epFall(t, pg, 0.3) ?? 0; EP.glue.visible = true; EP.glue.position.set(0.55, off, 0.4); }
      epGlowJoints(t, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], pg, 1);
    } },
  // paint-track: the spray sweeps and the rack turns coral; shoes fly in on "nadie"
  { id: 'pintar', fn(t: number, u: number, s: Scene) {
      epLook([p3Lerp(0.35, 0.1, u), p3Lerp(0.95, 0.88, u), p3Lerp(2.55, 2.4, u)], [0, 0.34, 0], 38, t);
      epRack(t, EP_ALL);
      const na = epK(s, 'nadie'), px = p3Lerp(-0.46, 0.46, p3Ramp(t, s.t0 + 0.12, na - 0.05)); EP_PAINT.uPX.value = px;
      const away = p3Ramp(t, na - 0.05, na + 0.35), y = 0.36 + 0.14 * Math.sin(t * 8.5); EP.spray.scale.setScalar(1.7); EP.mist.scale.setScalar(1);
      EP.spray.visible = away < 1; EP.spray.position.set(px + 0.04 + away * 0.6, y + away * 0.4, 0.66); EP.spray.rotation.set(-Math.PI / 2, 0, 0);
      EP.mist.pose(t, [px + 0.04, y, 0.28], [0, 0, -1.2], away < 0.2 ? 1.8 : 0);
      for (let i = 0; i < 6; i++) { if (t >= na + i * 0.07) epShoeFly(t, i, na + i * 0.07, [0.85 - (i % 2) * 0.15, 0.05, 0.75]); }
    } },
  // turntable: one full turn; GUÁRDALO pops
  { id: 'cierre', html(w: World, s: Scene) { epSave(w, epK(s, 'guarda')); },
    fn(t: number, u: number, s: Scene) {
      epLook([0, 1.05, 3.0], [0, 0.22, 0], 38, t);
      epRack(t, EP_ALL); epShoesOn(true); EP_PAINT.uPX.value = 10;
      EP.rack.rotation.y = p3Smooth(u) * Math.PI * 2;
    } },
];
epShots(EP_SHOTS, (t, u, shot, s) => { epRest(t); shot.fn(t, u, s); });
