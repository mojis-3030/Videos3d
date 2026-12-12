// Scenes of "Crea videos como este": each one only assembles the world (world3d.ts). Every shot moves the camera.

// ---- HTML on top of the 3D
const cvEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const cvPill = (bg: string, fg: string, txt: string, size = 118) => `<div style="font:900 ${size}px/1 Inter, 'DejaVu Sans', Arial, sans-serif;letter-spacing:-2px;background:${bg};color:${fg};padding:16px 38px 20px;border-radius:24px;box-shadow:0 12px 0 rgba(0,0,0,0.45);border:6px solid #15161c;white-space:nowrap">${txt}</div>`;
const cvBox = (w: World, top: number, inner: string) => cvEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:16px;opacity:0`, inner);
// hook sign: visible at frame 0, slams to size
const cvSign = (w: World) => {
  const b = cvBox(w, 1290, cvPill('#ffd23a', '#15161c', '¿QUIERES HACER', 104) + cvPill('#ff2d55', '#ffffff', 'VIDEOS ASÍ?', 120));
  w.tl.fromTo(b, { scale: 1.3, opacity: 1, rotation: -7 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.22, ease: 'back.out(1.8)' }, 0);
};
const cvSign2 = (w: World, at: number) => {
  const b = cvBox(w, 1320, cvPill('#15161c', '#ff5a6e', 'NADIE TE ENSEÑA', 100));
  w.tl.fromTo(b, { scale: 1.4, opacity: 0, rotation: 4 }, { scale: 1, opacity: 1, rotation: 2, duration: 0.2, ease: 'back.out(2)' }, at);
  w.tl.to(b, { x: 14, duration: 0.05, yoyo: true, repeat: 5 }, at + 0.2);
};
const cvFlash = (w: World, at: number, op = 0.5, col = '#ffffff') => {
  const f = cvEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.3 }, at + 0.04);
};
// the CTA buttons (SÍGUEME / COMENTA: QUIERO); still = already there
const cvCta = (w: World, a: number, b: number, still = false) => {
  const e1 = cvBox(w, 1300, cvPill('#ff2d55', '#ffffff', 'SÍGUEME', 110)), e2 = cvBox(w, 1470, cvPill('#ffd23a', '#15161c', 'COMENTA: QUIERO', 84));
  if (still) { w.tl.set(e1, { opacity: 1 }, a); w.tl.set(e2, { opacity: 1 }, a); w.tl.to(e1, { scale: 1.06, duration: 0.35, yoyo: true, repeat: 7, ease: 'sine.inOut' }, a); return; }
  w.tl.fromTo(e1, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, a);
  w.tl.fromTo(e2, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, b);
};
const cvBigLabel = () => { if (document.getElementById('cv-style')) return; const st = document.createElement('style'); st.id = 'cv-style';
  st.textContent = '.label { font-size: 40px !important; padding: 12px 30px !important; top: 172px !important; border: 4px solid #15161c; letter-spacing: 2px !important; }'; document.head.appendChild(st); };

const CV_T: Vec3 = [0, 0.85, 0];
const CV_SHOTS = [
  // hero orbit: the phone plays your videos, cards orbit around it; sign from frame 0
  { id: 'hook', html(w: World, s: Scene) { cvBigLabel(); cvSign(w); },
    fn(t: number, u: number, s: Scene) {
      cvOrbit(t, p3Lerp(0.6, 0.15, u), p3Lerp(3.3, 3.0, u), 1.15, [0, 0.8, 0], 40);
      cvPaint('clip', t, { clip: Math.floor(t * 2.5) }); cvOrbitCards(t, 1, 0.9);
    } },
  // push: the screen searches "cómo hacer videos así" -> Sin resultados; the cards fly away
  { id: 'nadie', html(w: World, s: Scene) { cvSign2(w, cvK(s, 'nadie')); },
    fn(t: number, u: number, s: Scene) {
      const na = cvK(s, 'nadie');
      cvLook([p3Lerp(0.25, 0.1, u), p3Lerp(1.05, 0.98, u), p3Lerp(2.9, 2.55, p3Smooth(u))], [0, 0.8, 0], 40, t);
      cvPaint('search', t, { type: p3Ramp(t, s.t0, na + 0.3), none: p3Ramp(t, na + 0.4, na + 0.7) });
      cvOrbitCards(t, 1 + 2.5 * p3Ramp(t, s.t0, s.t0 + 0.6), 0.9);
      CV.phone.rotation.y *= 0.3;
    } },
  // side table: a film camera drops next to the phone and gets crossed out
  { id: 'secreto', fn(t: number, u: number, s: Scene) {
      const co = cvK(s, 'contar'), gr = cvK(s, 'grabe');
      cvOrbit(t, p3Lerp(-0.25, -0.05, u), p3Lerp(2.4, 2.9, p3Ramp(t, gr - 0.8, gr)), 1.05, [-0.15, 0.75, 0.1], 40);
      cvPaint('clip', t, { clip: 1 }); CV.phone.position.x = 0.12;
      cvProp(CV.camera, t, gr - 0.6, [-0.4, 0.42, 0.55], gr, CV.crosses[0], [-0.4, 0.45, 0.72], 0.4);
      cvShow(CV.lab.cam, t, gr - 0.3, [-0.4, 0.72, 0.6], 0.8);
      cvShow(CV.lab.secret, t, co, [0.12, 1.45, 0.1], 0.9 * (1 - p3Ramp(t, gr - 0.9, gr - 0.6)));
    } },
  // side table: softbox, mic ($$$), pencil (ANIMAR): each one crossed out on the word
  { id: 'sin', fn(t: number, u: number, s: Scene) {
      const es = cvK(s, 'estudio'), eq = cvK(s, 'equipo'), se = cvK(s, 'se');
      cvOrbit(t, p3Lerp(0.15, -0.1, u), 3.25, p3Lerp(1.05, 1.15, u), [0, 0.62, 0.2], 40);
      cvPaint('clip', t, { clip: 3 }); CV.phone.position.z = -0.25;
      cvProp(CV.softbox, t, es - 0.35, [-0.4, 0, 0.55], es + 0.15, CV.crosses[0], [-0.4, 0.5, 0.75], 0.3);
      cvProp(CV.mic, t, eq - 0.35, [0.4, 0, 0.55], eq + 0.25, CV.crosses[1], [0.4, 0.35, 0.75]);
      cvProp(CV.pencil, t, se - 0.35, [0, 0.36, 0.8], se + 0.2, CV.crosses[2], [0, 0.36, 0.95]);
      if (CV.pencil.visible) CV.pencil.rotation.set(0, 0, 0.5);
      cvShow(CV.lab.studio, t, es - 0.1, [-0.4, 0.92, 0.6], 0.8); cvShow(CV.lab.money, t, eq, [0.4, 0.68, 0.6], 0.8); cvShow(CV.lab.anim, t, se - 0.1, [0, 0.64, 0.85], 0.8);
    } },
  // whip orbit: the cards burst out around the phone; flash
  { id: 'asi', html(w: World, s: Scene) { cvFlash(w, cvK(s, 'cada'), 0.45); },
    fn(t: number, u: number, s: Scene) {
      const ca = cvK(s, 'cada'), k = t > ca ? 1 - Math.exp(-(t - ca) * 2.5) : 0;
      cvOrbit(t, p3Lerp(-1.2, 0.5, p3Smooth(u)), p3Lerp(2.2, 3.4, k), p3Lerp(0.7, 1.15, k), [0, 0.85, 0], 40, 0.06 * Math.sin((t - s.t0) * 1.3) * (1 - k));
      cvPaint('clip', t, { clip: 4 + Math.floor(t * 3) }); cvOrbitCards(t, Math.max(0.01, p3Ramp(t, ca - 0.1, ca + 0.4)) * 1.05, 1.2, 0.85);
      cvHearts(t, p3Ramp(t, cvK(s, 'subo'), cvK(s, 'subo') + 0.3), 0.32);
    } },
  // fast orbits: ANIMACIONES, VOCES, CÁMARA pop; the camera whips on "movimientos de cámara"
  { id: 'todo', fn(t: number, u: number, s: Scene) {
      const a1 = cvK(s, 'anim'), a2 = cvK(s, 'voces'), mv = cvK(s, 'mov'), a3 = cvK(s, 'cam');
      const wh = p3Ramp(t, mv - 0.1, mv + 0.5);
      cvOrbit(t, p3Lerp(0.4, -0.2, p3Ramp(t, s.t0, mv)) + wh * Math.PI * 2, p3Lerp(2.6, 3.0, wh), p3Lerp(1.0, 1.4, wh), [0, 0.85, 0], 40, 0.08 * Math.sin(wh * Math.PI));
      cvPaint('clip', t, { clip: Math.floor(t * 3) }); cvOrbitCards(t, 1, 1.4, 0.8, 6);
      const P = (v: Vec3): Vec3 => [v[0], v[1], v[2]];
      cvShow(CV.lab.a1, t, a1, P([-0.2, 1.22, 0.3]), 0.85); cvShow(CV.lab.a2, t, a2, P([-0.25, 0.55, 0.35]), 0.9); cvShow(CV.lab.a3, t, a3, P([0.22, 0.4, 0.35]), 0.9);
    } },
  // laptop + spinning clock (HORAS); then the phone slides in and the laptop drops away
  { id: 'horas', fn(t: number, u: number, s: Scene) {
      const ho = cvK(s, 'horas'), yo = cvK(s, 'yo'), ha = cvK(s, 'hago'), sw = p3Ramp(t, yo - 0.2, yo + 0.4);
      cvLook([p3Lerp(0.35, 0.05, u), p3Lerp(1.15, 1.05, u), p3Lerp(2.6, 2.8, u)], [0, 0.72, 0], 40, t);
      CV.laptop.visible = sw < 0.99; CV.laptop.position.set(-1.6 * sw, 0.3 - 0.3 * sw, -0.05); CV.laptop.rotation.set(0, 0.2 + sw * 1.2, sw * 0.6);
      CV.clock.visible = sw < 0.99; CV.clock.position.set(-1.6 * sw, 1.08, -0.05); CV.clock.pose(t, 2 + 14 * p3Ramp(t, ho - 0.4, ho + 0.4)); CV.clock.scale.setScalar(1 + 0.08 * Math.exp(-Math.max(0, t - ho) * 6) * (t > ho ? 1 : 0));
      if (sw < 0.5) cvShow(CV.lab.hours, t, ho, [0.38, 1.3, 0.05], 0.85);
      CV.phone.position.x = p3Lerp(1.6, 0, sw); CV.phone.visible = sw > 0.01; cvPaint('clip', t, { clip: 6 });
      cvShow(CV.lab.phone, t, ha + 0.1, [0, 0.42, 0.4], 0.75);
      CV.glow.visible = t > ha; if (t > ha) cvSet(CV.glow, [0, 0.88, -0.1], 1.4 + 0.1 * Math.sin(t * 5), 0.5 * p3Ramp(t, ha, ha + 0.3));
    } },
  // ¿CÓMO? — the screen blurs and a padlock snaps shut in front of it
  { id: 'como', html(w: World, s: Scene) { cvFlash(w, cvK(s, 'contar') + 0.1, 0.35, '#ffd23a'); },
    fn(t: number, u: number, s: Scene) {
      const co = cvK(s, 'como'), es = cvK(s, 'eso'), ct = cvK(s, 'contar');
      cvLook([0, p3Lerp(0.95, 0.9, u), p3Lerp(2.4, 2.1, p3Smooth(u))], [0, 0.84, 0], 40, t, 0.03 * Math.sin((t - co) * 10) * Math.exp(-(t - co) * 4));
      cvPaint(t > es ? 'lock' : 'clip', t, { clip: 2, lock: p3Ramp(t, ct, ct + 0.2) });
      cvShow(CV.lab.how, t, co, [0, 1.42, 0.2], 1 - p3Ramp(t, ct - 0.2, ct));
      const lf = cvFall(t, es + 0.15, 0.7); CV.lock.visible = lf !== null; CV.lock.position.set(0, 0.72 + (lf ?? 0), 0.15); CV.lock.pose(p3Ramp(t, ct - 0.1, ct + 0.05));
      CV.lock.rotation.set(0, 0.25 * Math.sin(t * 0.9), 0);
    } },
  // the profile screen: SEGUIR -> SIGUIENDO, hearts and QUIERO bubbles rise; the buttons appear
  { id: 'cta', html(w: World, s: Scene) { cvCta(w, cvK(s, 'sigueme'), cvK(s, 'comenta')); },
    fn(t: number, u: number, s: Scene) {
      const ve = cvK(s, 'verdad'), sg = cvK(s, 'sigueme'), cm = cvK(s, 'comenta');
      cvLook([p3Lerp(-0.3, 0.1, u), p3Lerp(1.15, 1.05, u), p3Lerp(2.9, 2.4, p3Smooth(u))], [0, 0.95, 0], 40, t);
      cvPaint(t < ve ? 'lock' : 'profile', t, { clip: 2, press: p3Ramp(t, sg, sg + 0.25), lock: 1 - p3Ramp(t, s.t0, ve) });
      CV.lock.visible = t < ve + 0.4; const op = p3Ramp(t, ve - 0.3, ve + 0.1); CV.lock.position.set(0, 0.72 - op * 1.2, 0.15); CV.lock.pose(1 - op);
      cvHearts(t, p3Ramp(t, sg, sg + 0.4), 0.3); cvBubbles(t, cm);
    } },
  // push into the glowing screen: LO QUE VIENE…; the buttons stay
  { id: 'final', html(w: World, s: Scene) { cvCta(w, s.t0, s.t0, true); cvFlash(w, cvK(s, 'cambiar'), 0.5); },
    fn(t: number, u: number, s: Scene) {
      const de = cvK(s, 'despues'), ca = cvK(s, 'cambiar');
      cvLook([0, p3Lerp(1.05, 0.95, u), p3Lerp(2.9, 2.0, p3Smooth(u))], [0, 0.82, 0], 40, t);
      cvPaint('soon', t, { txt: p3Ramp(t, de, de + 0.4) }); CV.phone.rotation.set(0, 0.1 * Math.sin(t * 0.5), 0);
      
      CV.glow.visible = true; cvSet(CV.glow, [0, 0.88, 0.05], 1.3 + 0.8 * p3Ramp(t, ca, ca + 0.6), 0.15 + 0.3 * p3Ramp(t, de, ca + 0.3));
      cvHearts(t, 1, 0.3);
    } },
];
cvShots(CV_SHOTS, (t, u, shot, s) => { cvRest(t); shot.fn(t, u, s); });
