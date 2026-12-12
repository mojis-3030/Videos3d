// Scenes of "Quirino Paulino": each one only assembles the world (world3d.ts). Every shot moves the camera.

// ---- HTML on top of the 3D
const qpEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const qpPill = (bg: string, fg: string, txt: string, size = 118) => `<div style="font:900 ${size}px/1 Inter, 'DejaVu Sans', Arial, sans-serif;letter-spacing:-2px;background:${bg};color:${fg};padding:16px 38px 20px;border-radius:20px;box-shadow:0 12px 0 rgba(0,0,0,0.5);border:6px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const qpBox = (w: World, top: number, inner: string) => qpEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:14px;opacity:0`, inner);
const qpSign = (w: World) => {
  const b = qpBox(w, 1300, qpPill('#ffd23a', '#15161c', '18 DIC 2004', 128) + qpPill('#e5484d', '#ffffff', 'CASO REAL', 96));
  w.tl.fromTo(b, { scale: 1.3, opacity: 1, rotation: -6 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.22, ease: 'back.out(1.8)' }, 0);
};
const qpFlash = (w: World, at: number, op = 0.5, col = '#ffffff') => {
  const f = qpEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.35 }, at + 0.04);
};
const qpCta = (w: World, a: number, b: number) => {
  const e1 = qpBox(w, 1290, qpPill('#e5484d', '#ffffff', 'SÍGUEME', 110)), e2 = qpBox(w, 1460, qpPill('#ffd23a', '#15161c', '¿QUÉ CASO SIGUE?', 78));
  w.tl.fromTo(e1, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, a);
  w.tl.fromTo(e2, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, b);
  w.tl.to(e1, { scale: 1.06, duration: 0.35, yoyo: true, repeat: 5, ease: 'sine.inOut' }, b + 0.4);
};
const qpTag = (w: World, txt: string, at: number, bg = '#ffd23a', fg = '#15161c', top = 1330, until = 0, size = 96, rot = -3) => {
  const b = qpBox(w, top, qpPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.28, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const qpStampH = (w: World, txt: string, at: number, top = 1180, col = '#ff2b3b', size = 128, until = 0) => {
  const b = qpEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 Inter, 'DejaVu Sans', Arial, sans-serif;letter-spacing:2px;color:${col};border:12px solid ${col};border-radius:18px;padding:10px 34px 16px;background:rgba(10,10,14,0.55);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.18, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
const qpBigLabel = () => { if (document.getElementById('qp-style')) return; const st = document.createElement('style'); st.id = 'qp-style';
  st.textContent = '.label { font-size: 40px !important; padding: 12px 30px !important; top: 172px !important; border: 4px solid #0b0b0f; letter-spacing: 2px !important; }'; document.head.appendChild(st); };

const QP_LX = 1.75;   // the truck's lane
const qpTruckAt = (z: number, open = 0) => { QP.truck.visible = true; QP.truck.position.x = QP_LX; QP.truck.pose(z, open); };
const qpPolice = (t: number, k: number) => { QP.police.forEach((c: any, i: number) => { c.visible = true; c.position.set(i ? 5.2 : -1.2, 0, -13 - i * 2.5); c.rotation.y = i ? -0.5 : 0.35; }); qpSiren(t, k, [QP_LX, 0, -13]); };
const qpAgents = (t: number, k: number) => QP.agents.forEach((a: any, i: number) => {
  const home: Vec3 = [QP_LX - 1.8 + i * 1.2, 0, -9.2 - (i % 2) * 0.9], from: Vec3 = [home[0] + (i % 2 ? 4 : -4), 0, home[2] - 4];
  const p = qpMix(from, home, k); a.visible = true; a.position.set(...p); a.rotation.y = Math.PI + (i - 1.5) * 0.15; a.pose(t + i, k < 1 ? 1 : 0, 0.6);
});
const qpManAt = (t: number, p: Vec3, ry = 0, walk = 0, who = QP.man) => { who.visible = true; who.position.set(...p); who.rotation.y = ry; who.pose(t, walk); };

const QP_SHOTS = [
  // road-low: the giant truck charges at the camera in the rain; sign from frame 0
  { id: 'hook', html(w: World, s: Scene) { qpBigLabel(); qpSign(w); },
    fn(t: number, u: number, s: Scene) {
      const z = p3Lerp(-46, -9.5, u); qpTruckAt(z); qpTraffic(t, z, 14);
      qpLook([p3Lerp(0.2, 0.6, u), p3Lerp(0.7, 0.9, u), 0], [QP_LX * 0.6, p3Lerp(2.0, 2.6, u), z + 4], p3Lerp(34, 44, u), t, 0, 0.02 * u);
      qpRain(t, [0, 0, -6]);
    } },
  // track-side: alongside the truck past the lamps with Christmas bulbs
  { id: 'navidad', html(w: World, s: Scene) { qpTag(w, '7 DÍAS PARA NAVIDAD', qpK(s, 'siete'), '#e5484d', '#ffffff', 1330, 0, 84); },
    fn(t: number, u: number, s: Scene) {
      const z = -10 + (t - s.t0) * 13; qpTruckAt(z); qpTraffic(t, z, 13);
      qpLook([-5.8, 2.8, z + p3Lerp(15, 10, u)], [QP_LX, 2.2, z + 1], 46, t, 0.02);
      qpRain(t, [0, 0, z + 6]);
    } },
  // crane-high: over the highway; the truck among the cars
  { id: 'autopista', fn(t: number, u: number, s: Scene) {
      const z = 20 + (t - s.t0) * 13; qpTruckAt(z); qpTraffic(t, z, 13);
      qpLook([p3Lerp(10, 6, u), p3Lerp(10, 20, p3Smooth(u)), z + p3Lerp(22, 14, u)], [QP_LX, 0, z - 4], 42, t);
      qpRain(t, [QP_LX, 0, z + 10], 0.6);
      if (t > qpK(s, 'avanza')) { const g = QP.glints[0]; qpSet(g, [QP_LX, 4.5, z + 0.5], 6, 6, 0.25 * (1 + Math.sin(t * 6))); }
    } },
  // road-side low: cars pass, then the truck passes the camera; nobody looks
  { id: 'nadie', fn(t: number, u: number, s: Scene) {
      const z = p3Lerp(-70, 10, u); qpTruckAt(z); qpTraffic(t, -30, 17);
      const k = p3Clamp((z + 30) / 40); qpLook([9.5, 1.5, -30], [QP_LX, 1.8, p3Lerp(-60, -10, p3Smooth(u))], 40, t);
      qpRain(t, [5, 0, -32]); void k;
    } },
  // orbit-truck: it stops; sirens flash; agents surround it
  { id: 'detienen', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'detienen'), 0.3, '#ff2040'); },
    fn(t: number, u: number, s: Scene) {
      const de = qpK(s, 'detienen'), ro = qpK(s, 'rodean');
      const z = t < de ? -12 + (t - s.t0) * 12 : -12 + (de - s.t0) * 12 + 2 * (1 - Math.exp(-(t - de) * 3)); qpTruckAt(z - 0.5);
      qpOrbit(t, Math.PI - p3Lerp(0.9, 0.35, u), 15, p3Lerp(3.5, 2.6, u), [QP_LX, 1.8, -6], 40);
      if (t > de - 0.2) { qpPolice(t, p3Ramp(t, de - 0.2, de)); }
      if (t > ro - 0.8) qpAgents(t, p3Ramp(t, ro - 0.8, ro + 0.6));
      qpRain(t, [QP_LX, 0, -10]);
    } },
  // rear-doors: the doors swing open; a wall of packages; +1.300 KG
  { id: 'carga', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'encuentran'), 0.45); qpTag(w, '+1.300 KG', qpK(s, 'kilos') - 0.2, '#ffd23a', '#15161c', 1300, 0, 130); },
    fn(t: number, u: number, s: Scene) {
      const ab = qpK(s, 'abren'), en = qpK(s, 'encuentran');
      qpTruckAt(-0.5, p3Ramp(t, ab, ab + 1.2)); qpPolice(t, 0.25); qpAgents(t, 1); QP.agents[1].visible = QP.agents[2].visible = false; QP.truck.inLight.visible = false;
      const push = p3Smooth(p3Ramp(t, ab, en + 1.5));
      qpLook([QP_LX + p3Lerp(1.6, 0.3, push), p3Lerp(2.4, 2.6, push), p3Lerp(-17.5, -14, push)], [QP_LX, 2.5, -7.7], 40, t, 0, t > en && t < en + 0.4 ? 0.03 : 0);
      qpRain(t, [QP_LX, 0, -13]);
    } },
  // noir: money rains over the package pile; $30 MILLONES
  { id: 'dinero', html(w: World, s: Scene) { qpTag(w, '$30 MILLONES', qpK(s, 'treinta'), '#3fc47a', '#15161c', 1300, 0, 120); },
    fn(t: number, u: number, s: Scene) {
      qpStudio(0.55);
      qpPile(700, qpS(0, 0, 0)); qpBillsRain(t, qpS(0, 0, 0.5), p3Ramp(t, s.t0, s.t0 + 0.5), 5);
      qpOrbit(t, p3Lerp(-0.5, 0.3, u), p3Lerp(8, 9.5, u), p3Lerp(1.8, 4.5, p3Smooth(u)), qpS(0, 1.6, 0), 42);
    } },
  // noir-push: darkness; the spotlight snaps on a faceless man in a fedora
  { id: 'sorpresa', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'nombre'), 0.35); },
    fn(t: number, u: number, s: Scene) {
      const no = qpK(s, 'nombre'); qpStudio(t > no ? 1 : 0.06 + 0.04 * Math.sin(t * 9));
      qpManAt(t, qpS(0, 0, 0)); QP.moon.intensity = 0.2;
      qpLook(qpS(p3Lerp(1.2, 0.2, u), p3Lerp(1.4, 1.5, u), p3Lerp(10, 5.2, p3Smooth(u))), qpS(0, 1.3, 0), 40, t);
    } },
  // the newspaper spins in: QUIRINO PAULINO; the military cap drops on him: EXCAPITÁN
  { id: 'nombre', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'capitan'), 0.3); qpTag(w, 'EXCAPITÁN', qpK(s, 'capitan') + 0.3, '#ffd23a', '#15161c', 1360, 0, 110); },
    fn(t: number, u: number, s: Scene) {
      const q = qpK(s, 'quirino'), ca = qpK(s, 'capitan'); qpStudio(1); QP.moon.intensity = 0.2;
      const m = QP.shake[1]; qpManAt(t, qpS(0.9, 0, 0), -0.3, 0, m);
      const cf = qpFall(t, ca + 0.15, 1.6); QP.capMil.visible = cf !== null; QP.capMil.position.set(...qpS(0.9, 1.82 + (cf ?? 0), 0)); QP.capMil.rotation.set(0, -0.3, 0);
      const k = p3Ramp(t, q - 0.35, q + 0.25), out = p3Ramp(t, ca - 1.0, ca - 0.5);
      QP.paper1.visible = out < 1; QP.paper1.position.set(...qpS(p3Lerp(-0.2, -1.2, out), p3Lerp(1.6, 1.75, k), p3Lerp(-4, 2.6, k) - 3 * out)); QP.paper1.rotation.set(-0.05, p3Lerp(0, 0.35, out), (1 - k) * 9);
      QP.paper1.scale.setScalar(p3Lerp(0.1, 1, k));
      qpLook(qpS(p3Lerp(0, 0.6, u), 1.7, p3Lerp(5.6, 5.0, u)), qpS(p3Lerp(-0.2, 0.5, out), 1.55, 0), 40, t);
    } },
  // noir-orbit low around the silhouette; DESDE ADENTRO
  { id: 'adentro', html(w: World, s: Scene) { qpTag(w, 'DESDE ADENTRO', qpK(s, 'adentro'), '#ffffff', '#15161c', 1360, 0, 100); },
    fn(t: number, u: number, s: Scene) {
      qpStudio(0.9); QP.moon.intensity = 0.2; qpManAt(t, qpS(0, 0, 0), 0.3 * Math.sin(t * 0.4));
      qpOrbit(t, p3Lerp(0.9, -0.6, u), 4.2, 0.5, qpS(0, 1.5, 0), 44, 0.05);
    } },
  // pile-crane: the package pile grows huge behind the man; +30 TONELADAS
  { id: 'toneladas', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'treinta'), 0.35); qpTag(w, 'SEGÚN EE. UU.', qpK(s, 'autoridades'), '#ffffff', '#15161c', 1380, qpK(s, 'treinta') - 0.2, 84); qpTag(w, '+30 TONELADAS', qpK(s, 'treinta'), '#ffd23a', '#15161c', 1330, 0, 120); },
    fn(t: number, u: number, s: Scene) {
      const au = qpK(s, 'autoridades'), tr = qpK(s, 'treinta'); qpStudio(1); QP.moon.intensity = 0.3;
      qpPile(Math.floor(1400 * p3Ramp(t, s.t0 + 0.2, tr + 0.4)), qpS(0, 0, -2.6)); qpManAt(t, qpS(0, 0, 1.6), 0);
      qpLook(qpS(p3Lerp(1.5, 0.4, u), p3Lerp(1.6, 3.8, p3Smooth(u)), p3Lerp(7, 11, p3Smooth(u))), qpS(0, p3Lerp(1.4, 2.0, u), -0.6), 42, t);
    } },
  // crane: money stacks, a lit mansion, two silhouettes shaking hands on a tall tower
  { id: 'fachada', html(w: World, s: Scene) { const al = qpK(s, 'altos'); qpTag(w, 'DINERO', qpK(s, 'dinero'), '#3fc47a', '#15161c', 1250, al - 0.6, 96, -4); qpTag(w, 'PROPIEDADES', qpK(s, 'propiedades'), '#ffd23a', '#15161c', 1400, al - 0.6, 96, 3); qpTag(w, 'AMIGOS MUY ARRIBA', al, '#ffffff', '#15161c', 1330, 0, 88); },
    fn(t: number, u: number, s: Scene) {
      const di = qpK(s, 'dinero'), pr = qpK(s, 'propiedades'), al = qpK(s, 'altos'), up0 = p3Smooth(p3Ramp(t, al - 1.2, al + 0.4)); qpStudio(1.3, [p3Lerp(0, -3.6, up0), 0, p3Lerp(1, -5, up0)]); QP.moon.intensity = 0.4;
      qpManAt(t, qpS(0, 0, 1.2), 0);
      const st = QP.stacks; st.visible = t > di - 0.3; let n = 0;
      for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) for (let z = 0; z < 4; z++) { const land = di - 0.2 + (y * 20 + x * 4 + z) * 0.008, off = qpFall(t, land, 0.8);
        if (off === null) st.hide(n++); else st.put(n++, ...qpS(-2.6 + x * 0.33 + (y % 2) * 0.05, 0.06 + y * 0.125 + off, 1.0 + z * 0.15), 1, 1, 1, 0, 0, 0); }
      for (; n < 120; n++) st.hide(n); st.done();
      const mk = qpPop(t, pr - 0.2); QP.mansion.visible = mk > 0.01; QP.mansion.position.set(...qpS(1.4, 0, -4.2)); QP.mansion.scale.set(1, Math.max(0.01, mk), 1);
      QP.tower.visible = true; QP.tower.position.set(...qpS(-3.6, 4.5, -5));
      QP.shake.forEach((m: any, i: number) => { m.visible = true; m.position.set(...qpS(-3.6 + (i ? 0.32 : -0.32), 9, -5)); m.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; m.pose(t, 0); m.armR.rotation.x = -1.2 + 0.15 * Math.sin(t * 10) * (t > al ? 1 : 0); });
      const up = p3Smooth(p3Ramp(t, al - 1.2, al + 0.4));
      if (up > 0) qpSet(QP.glints[1], qpS(-4.6, 10.1, -7.6), 3.0, 3.0, 0.3 * up);
      qpLook(qpS(p3Lerp(1.8, 1.2, u), p3Lerp(2.2, 8.4, up), p3Lerp(9, 8, up)), qpS(p3Lerp(-0.4, -3.4, up), p3Lerp(1.2, 9.6, up), p3Lerp(-0.5, -5, up)), 42, t);
    } },
  // INTOCABLE; then the searchlight sweeps and the crosshair locks on him: BUSCADO
  { id: 'intocable', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'buscando'), 0.3, '#ff2040'); qpStampH(w, 'INTOCABLE', qpK(s, 'intocable'), 1200, '#ffd23a', 130, qpK(s, 'intocable') + 1.0); qpStampH(w, 'BUSCADO', qpK(s, 'buscando') + 0.35, 1250, '#ff2b3b', 140); },
    fn(t: number, u: number, s: Scene) {
      const it = qpK(s, 'intocable'), bu = qpK(s, 'buscando'), dark = p3Ramp(t, it + 0.6, it + 1.0);
      qpStudio(1 - 0.85 * dark); QP.moon.intensity = 0.2; qpManAt(t, qpS(0, 0, 0), 0);
      qpLook(qpS(p3Lerp(-1.2, 0.3, u), p3Lerp(1.6, 2.2, u), p3Lerp(6.2, 7.2, u)), qpS(0, 1.4, 0), 40, t);
      if (dark > 0) { const sw = Math.sin((t - it) * 1.8) * 4 * (1 - p3Ramp(t, bu - 0.4, bu)); QP.search.visible = true; QP.search.position.set(...qpS(sw * 0.5, 7, -1)); QP.search.lookAt(...qpS(sw, 0, 0)); QP.search.rotateX(-Math.PI / 2);
        QP.search.position.set(...qpS(sw * 0.5 + (sw * 0.5) * 0.5, 3.5, -0.5)); }
      if (t > bu - 0.2) { const k = p3Ramp(t, bu - 0.2, bu + 0.3); qpSet(QP.cross, qpS(0, 1.7, 0.4), p3Lerp(5, 2.2, k), p3Lerp(5, 2.2, k), k); (QP.cross.material as THREE.SpriteMaterial).rotation = (1 - k) * 2; }
    } },
  // map-follow: the plane flies from Santo Domingo to New York; FEB 2005
  { id: 'extradicion', html(w: World, s: Scene) { qpTag(w, 'FEB 2005', qpK(s, 'febrero'), '#e5484d', '#ffffff', 1380, 0, 110); },
    fn(t: number, u: number, s: Scene) {
      const fe = qpK(s, 'febrero'), ex = qpK(s, 'extraditado'), k = p3Smooth(p3Ramp(t, fe - 0.4, ex + 1.2));
      const P = (uv: number[]): Vec3 => [QP_M[0] - 5 + uv[0] * 10, 15.6 - uv[1] * 15.6, 0.15];
      const A = P(QP_SD), B = P(QP_NY), at = (q: number): Vec3 => { const p = qpMix(A, B, q); p[0] += 1.6 * Math.sin(Math.PI * q); p[2] = 0.3 + 0.5 * Math.sin(Math.PI * q); return p; };
      const p = at(k), p2 = at(Math.min(1, k + 0.01));
      QP.plane.visible = t > fe - 0.5; QP.plane.position.set(...p); QP.plane.rotation.set(0, 0, 0); QP.plane.lookAt(p2[0], p2[1], p2[2]);
      const tr = QP.trail; tr.visible = true; for (let i = 0; i < 80; i++) { const q = (i / 79) * k; if (t < fe - 0.4) tr.hide(i); else tr.put(i, ...at(q), 1, 1, 1, 0, 0, 0); } tr.done();
      QP.dots.forEach((d: any, i: number) => { const q = i ? B : A; qpSet(d, [q[0], q[1], 0.3], 1.4 + 0.3 * Math.sin(t * 6), 1.4 + 0.3 * Math.sin(t * 6), 1); });
      const cam = qpMix(A, B, p3Smooth(p3Ramp(t, fe, ex + 1.2)));
      qpLook([cam[0] + 0.8, cam[1] - 3.2, p3Lerp(15, 18, u)], [cam[0] + 0.3, cam[1], 0], 42, t);
      qpShow(QP.lab.sd, t, s.t0 + 0.2, [A[0], A[1] - 0.9, 1], 1); qpShow(QP.lab.ny, t, ex + 0.6, [B[0], B[1] + 0.9, 1], 1);
    } },
  // table-close: interrogation under a swinging lamp; ghost silhouettes rise behind
  { id: 'pregunta', html(w: World, s: Scene) { const ho = qpK(s, 'hombre'); qpTag(w, '¿QUÉ IBA A DECIR?', qpK(s, 'decir') - 0.2, '#ffd23a', '#15161c', 1330, ho - 0.1, 84); qpTag(w, 'NO TRABAJA SOLO', ho + 0.3, '#e5484d', '#ffffff', 1330, 0, 90); },
    fn(t: number, u: number, s: Scene) {
      const ho = qpK(s, 'hombre'), sw = 0.35 * Math.sin((t - s.t0) * 2.2);
      QP.table.visible = true; QP.table.position.set(...qpS(0, 0, 0.3)); qpManAt(t, qpS(0, 0, -0.5), 0);
      QP.lamp.visible = true; QP.lamp.position.set(...qpS(0, 4.4, 0.1)); QP.lamp.rotation.set(0, 0, sw);
      qpStudio(0.75, [Math.sin(sw) * 3.2 * 0.3, 0, 0.1]); QP.moon.intensity = 0.15;
      QP.ghosts.forEach((g: any, i: number) => { const k = p3Ramp(t, ho + i * 0.1, ho + 0.6 + i * 0.1), a = -1.1 + i * 0.44; g.visible = k > 0; g.position.set(...qpS(Math.sin(a) * 3, -2 + 2 * k, -2.6 - Math.cos(a) * 0.8)); g.rotation.y = -a * 0.3; g.pose(t, 0); });
      qpLook(qpS(p3Lerp(0.8, -0.4, u), p3Lerp(2.3, 2.0, u), p3Lerp(6.4, 5.4, u)), qpS(0, 1.4, -0.5), 42, t);
    } },
  // gavel-close: the gavel slams; CULPABLE
  { id: 'culpable', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'culpable'), 0.5); qpStampH(w, 'CULPABLE', qpK(s, 'culpable') + 0.05, 1250, '#ff2b3b', 150); },
    fn(t: number, u: number, s: Scene) {
      const cu = qpK(s, 'culpable'); qpStudio(1); QP.moon.intensity = 0.2;
      QP.bench.visible = true; QP.bench.position.set(...qpS(0, 0.6, 0)); QP.gavel.visible = true; QP.gavel.position.set(...qpS(0, 1.2, 0.2));
      const a = t < cu - 0.12 ? -0.95 + 0.1 * Math.sin(t * 3) : t < cu ? p3Lerp(-0.95, 0, (t - (cu - 0.12)) / 0.12) : -0.08 * Math.exp(-(t - cu) * 8) * Math.cos((t - cu) * 30);
      QP.gavel.pose(a);
      qpLook(qpS(p3Lerp(1.4, 0.9, u), p3Lerp(2.0, 1.75, u), p3Lerp(3.0, 2.5, u)), qpS(0, 1.35, 0), 42, t, 0, t > cu && t < cu + 0.3 ? 0.03 : 0);
    } },
  // the agreement is signed; TESTIGO COOPERANTE
  { id: 'trato', html(w: World, s: Scene) { qpTag(w, 'TESTIGO COOPERANTE', qpK(s, 'testigo'), '#ffd23a', '#15161c', 1360, 0, 80); },
    fn(t: number, u: number, s: Scene) {
      const tr = qpK(s, 'trato'), te = qpK(s, 'testigo'), k = p3Ramp(t, tr - 0.2, te + 0.4); qpStudio(0.6); QP.moon.intensity = 0.2;
      QP.table.visible = true; QP.table.position.set(...qpS(0, 0, 0)); QP.recorder.visible = false;
      QP.deal.visible = true; QP.deal.position.set(...qpS(0, 1.0, 0.1)); QP.deal.rotation.set(-Math.PI / 2, 0, 0.08); QP.signPaint(k);
      const px = -0.4 + 0.5 * k, pz = 0.48 + 0.04 * Math.sin(k * 40); QP.pen.visible = true; QP.pen.position.set(...qpS(px, 1.02 + 0.02 * Math.abs(Math.sin(k * 40)), pz)); QP.pen.rotation.set(0.5, 0, -0.4);
      qpLook(qpS(p3Lerp(0.6, 0.2, u), p3Lerp(3.4, 3.0, u), p3Lerp(2.6, 2.0, u)), qpS(0, 1.0, 0.1), 42, t);
      QP.recorder.visible = true;
    } },
  // papers CONFIDENCIAL whirl around the man; POLÍTICA, EJÉRCITO
  { id: 'filtrados', html(w: World, s: Scene) { const po = qpK(s, 'politica'); qpTag(w, 'POLÍTICA', po, '#ffffff', '#15161c', 1250, 0, 100, -4); qpTag(w, 'EJÉRCITO', po + 0.85, '#e5484d', '#ffffff', 1410, 0, 100, 3); },
    fn(t: number, u: number, s: Scene) {
      const dc = qpK(s, 'documentos'); qpStudio(1); QP.moon.intensity = 0.2; qpManAt(t, qpS(0, 0, 0), 0);
      const sh = QP.sheets, k = p3Ramp(t, dc - 0.3, dc + 0.6); sh.visible = k > 0;
      for (let i = 0; i < 140; i++) { const a = t * (0.8 + qpFr(i * 0.37) * 0.6) + i * 2.39996, r = (1.4 + qpFr(i * 0.618) * 1.8) * k, y = 0.3 + qpFr(i * 0.7548) * 3.2;
        sh.put(i, ...qpS(Math.cos(a) * r, y + 0.2 * Math.sin(t * 2 + i), Math.sin(a) * r), 1, 1, 1, t + i, -a, 0.3 * Math.sin(t + i)); } sh.done();
      qpOrbit(t, p3Lerp(-0.6, 0.6, u), p3Lerp(6.5, 5.5, u), 1.9, qpS(0, 1.5, 0), 42);
    } },
  // the papers fall into the dark; a big ? and SECRETO
  { id: 'misterio', html(w: World, s: Scene) { qpTag(w, '?', s.t0 + 0.3, '#ffd23a', '#15161c', 1140, qpK(s, 'misterio') - 0.1, 150, 0); qpStampH(w, 'SECRETO', qpK(s, 'misterio'), 1250, '#ff2b3b', 150); },
    fn(t: number, u: number, s: Scene) {
      const mi = qpK(s, 'misterio'); qpStudio(p3Lerp(1, 0.25, p3Ramp(t, s.t0, mi))); QP.moon.intensity = 0.15; qpManAt(t, qpS(0, 0, 0), 0);
      const sh = QP.sheets; sh.visible = true; const f = p3Clamp((t - s.t0) / 1.5);
      for (let i = 0; i < 140; i++) { const a = s.t0 + i * 2.39996, r = 1.4 + qpFr(i * 0.618) * 1.8, y0 = 0.3 + qpFr(i * 0.7548) * 3.2;
        sh.put(i, ...qpS(Math.cos(a) * r * (1 + f * 0.3), Math.max(0.01, y0 * (1 - f)), Math.sin(a) * r * (1 + f * 0.3)), 1, 1, 1, p3Lerp(t + i, -Math.PI / 2, f), -a, 0); } sh.done();
      qpLook(qpS(0, p3Lerp(2.0, 1.7, u), p3Lerp(5.5, 4.8, u)), qpS(0, 1.5, 0), 42, t);
    } },
  // domino-track: a long row of dominoes falls in a chain; CARTEL COLOMBIANO
  { id: 'carteles', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'carteles'), 0.3); qpTag(w, 'CARTEL COLOMBIANO', qpK(s, 'carteles'), '#e5484d', '#ffffff', 1360, 0, 84); },
    fn(t: number, u: number, s: Scene) {
      const go = qpK(s, 'golpear'), ca = qpK(s, 'carteles'), fk = p3Smooth(p3Ramp(t, s.t0, ca)); qpStudio(1.2, [p3Lerp(-3.5, 4, fk), 0, 1.2]); QP.moon.intensity = 0.3;
      const D = QP.dominoes; D.visible = true; const gap = 0.6, n = 16, x0 = -4.5;
      let lead = -1;
      for (let i = 0; i < n; i++) { const st = go + i * 0.11, th = i === n - 1 ? Math.PI / 2 - 0.08 : Math.asin(Math.min(1, (gap - 0.16) / 1.0)) + 0.16, a = th * p3Smooth(p3Ramp(t, st, st + 0.16));
        if (t > st) lead = i;
        const px = x0 + i * gap + 0.08, dx = -0.08, dy = 0.5; D.put(i, ...qpS(px + dx * Math.cos(a) + dy * Math.sin(a), -dx * Math.sin(a) + dy * Math.cos(a), 1.2), 1, 1, 1, 0, 0, -a); }
      D.done();
      const fx = x0 + Math.max(0, lead) * gap; qpManAt(t, qpS(5.6, 0, 0.2), -0.8);
      qpLook(qpS(p3Lerp(x0 - 1.0, fx - 0.5, fk), 1.5, 5.2), qpS(p3Lerp(x0 + 1.5, fx + 1.2, fk), 0.5, 1.2), 44, t);
    } },
  // cell-push: bars, bunk; the calendar flips 2006, 2008, 2010
  { id: 'celda', fn(t: number, u: number, s: Scene) {
      const y6 = qpK(s, 'y2006'), y8 = qpK(s, 'y2008'), y10 = qpK(s, 'y2010'); qpStudio(0.65, [0, 0, -0.5]); QP.moon.intensity = 0.2;
      QP.bars.visible = true; QP.bars.position.set(...qpS(0, 0, 1.4)); QP.door.visible = true; QP.door.position.set(...qpS(0, 0, 1.4)); QP.bunk.visible = true; QP.bunk.position.set(...qpS(-1.3, 0, -0.8));
      qpManAt(t, qpS(0.4, 0, -0.3), 0.2);
      const yr = t < y6 ? '2005' : t < y8 ? '2006' : t < y10 ? '2008' : '2010', last = t < y6 ? -9 : t < y8 ? y6 : t < y10 ? y8 : y10;
      QP.cal.visible = true; QP.cal.position.set(...qpS(1.7, 2.1, -1.2)); QP.cal.rotation.set(0, -0.3, 0); QP.cal.paint(yr);
      const fl = p3Clamp((t - last) / 0.35); QP.cal.page.visible = t > last && fl < 1; QP.cal.page.position.set(0, 0.3 * fl, 0.02 + 0.3 * fl); QP.cal.page.rotation.set(-fl * 2.2, 0, 0);
      qpLook(qpS(p3Lerp(0.5, 0.3, u), 1.8, p3Lerp(6.2, 4.2, p3Smooth(u))), qpS(0.5, 1.6, -0.5), 42, t);
    } },
  // 2014: the cell door slides open; the man walks out into the light; LIBRE, VUELVE A RD
  { id: 'libre', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'y2014'), 0.5); qpTag(w, 'LIBRE', qpK(s, 'libre'), '#3fc47a', '#15161c', 1250, 0, 140); qpTag(w, 'VUELVE A RD', qpK(s, 'libre') + 0.9, '#ffffff', '#15161c', 1440, 0, 90, 3); },
    fn(t: number, u: number, s: Scene) {
      const y14 = qpK(s, 'y2014'), li = qpK(s, 'libre'); qpStudio(p3Lerp(0.65, 1.2, p3Ramp(t, y14, li)), [0, 0, 1.5]); QP.moon.intensity = 0.2;
      QP.bars.visible = true; QP.bars.position.set(...qpS(0, 0, 1.4)); QP.door.visible = true; QP.door.position.set(...qpS(-1.6 * p3Ramp(t, y14 + 0.3, li - 0.3), 0, 1.45)); QP.bunk.visible = true; QP.bunk.position.set(...qpS(-1.3, 0, -0.8));
      QP.cal.visible = true; QP.cal.position.set(...qpS(1.7, 2.1, -1.2)); QP.cal.rotation.set(0, -0.3, 0); QP.cal.paint(t < y14 ? '2010' : '2014');
      const fl = p3Clamp((t - y14) / 0.35); QP.cal.page.visible = t > y14 && fl < 1; QP.cal.page.position.set(0, 0.3 * fl, 0.02 + 0.3 * fl); QP.cal.page.rotation.set(-fl * 2.2, 0, 0);
      const wk = p3Ramp(t, li - 0.3, s.t1); qpManAt(t, qpS(0.1, 0, p3Lerp(-0.3, 3.4, wk)), 0, wk > 0 && wk < 1 ? 1 : 0);
      qpLook(qpS(p3Lerp(0.6, 0.2, u), p3Lerp(1.8, 1.5, u), p3Lerp(5.0, 7.5, wk)), qpS(0.2, 1.4, p3Lerp(-0.3, 2.4, wk)), 42, t);
    } },
  // the hourglass runs out; the gavel frozen in the air; SIN JUICIO AQUÍ
  { id: 'indigno', html(w: World, s: Scene) { qpFlash(w, qpK(s, 'juzgar'), 0.35, '#ff2040'); qpTag(w, 'EL TIEMPO PASÓ', qpK(s, 'pasado'), '#ffffff', '#15161c', 1250, qpK(s, 'juzgar') - 0.1, 90); qpStampH(w, 'SIN JUICIO AQUÍ', qpK(s, 'juzgar'), 1260, '#ff2b3b', 96); },
    fn(t: number, u: number, s: Scene) {
      const ind = qpK(s, 'indigno'), pa = qpK(s, 'pasado'); qpStudio(1); QP.moon.intensity = 0.2;
      QP.hour.visible = true; QP.hour.position.set(...qpS(0, 0, 0.4)); QP.hour.pose(p3Ramp(t, ind - 0.5, pa + 0.2)); QP.hour.rotation.y = t * 0.2;
      qpLook(qpS(p3Lerp(0.5, -0.3, u), p3Lerp(1.3, 1.0, u), p3Lerp(3.6, 2.8, u)), qpS(0, 0.62, 0.4), 42, t);
    } },
  // the mansion goes dark, the money blows away, the man alone; the newspaper LIBRE drops
  { id: 'sinpoder', fn(t: number, u: number, s: Scene) {
      const po = qpK(s, 'poder'), no = qpK(s, 'nombre'); qpStudio(p3Lerp(1, 0.55, p3Ramp(t, po, po + 1)), [0, 0, 1]); QP.moon.intensity = 0.25;
      QP.mansion.visible = true; QP.mansion.position.set(...qpS(1.4, 0, -4.2)); (QP.winM as THREE.MeshStandardMaterial).emissiveIntensity = 1.6 * (1 - p3Ramp(t, po, po + 0.6));
      qpManAt(t, qpS(0, 0, 1.2), 0);
      const B = QP.bills, k = p3Ramp(t, po, po + 2.5); B.visible = k < 1;
      for (let i = 0; i < 260; i++) B.put(i, ...qpS(-2 + qpFr(i * 0.7548) * 4 + k * 9 * (0.5 + qpFr(i * 0.37)), 0.05 + k * 3 * qpFr(i * 0.618) + 0.2 * Math.sin(t * 3 + i) * k, 0.5 + qpFr(i * 0.3819) * 2), 1, 1, 1, -Math.PI / 2 + k * (t + i), k * i, 0);
      B.done();
      const pf = qpFall(t, no + 0.2, 2.5); QP.paper2.visible = pf !== null; QP.paper2.position.set(...qpS(-1.1, 0.03 + (pf ?? 0), 2.6)); QP.paper2.rotation.set(-Math.PI / 2 + (pf ?? 0) * 0.3, 0, 0.3);
      qpLook(qpS(p3Lerp(-0.5, 0.2, u), p3Lerp(2.4, 3.6, u), p3Lerp(6.5, 8.5, u)), qpS(0, p3Lerp(1.4, 0.8, u), 0.6), 42, t);
    } },
  // final-rise: back on the highway in the rain; the truck passes and the camera rises to the night
  { id: 'final', fn(t: number, u: number, s: Scene) {
      const z = -40 + (t - s.t0) * 16; qpTruckAt(z); qpTraffic(t, -20, 15);
      const up = p3Smooth(p3Ramp(t, s.t0 + 1.5, s.t1));
      qpLook([p3Lerp(-2.5, -6, up), p3Lerp(1.3, 16, up), p3Lerp(-6, 8, up)], [QP_LX, p3Lerp(1.8, 6, up), p3Lerp(-30, -70, up)], 42, t);
      qpRain(t, [0, 0, -10]);
    } },
  // the highway at night with police lights in the distance; the CTA
  { id: 'cta', html(w: World, s: Scene) { qpCta(w, qpK(s, 'sigueme'), qpK(s, 'comenta')); },
    fn(t: number, u: number, s: Scene) {
      qpTruckAt(-60); qpPolice(t, 0.7); QP.police.forEach((c: any) => (c.position.z -= 48)); qpSiren(t, 0.8, [QP_LX, 0, -61]); qpTraffic(t, -30, 15);
      qpLook([p3Lerp(-6, -5, u), p3Lerp(16, 12, u), p3Lerp(8, 2, u)], [QP_LX, p3Lerp(6, 2, u), p3Lerp(-70, -60, u)], 42, t);
      qpRain(t, [0, 0, -10], 0.6);
    } },
];
qpShots(QP_SHOTS, (t, u, shot, s) => { qpRest(t); shot.fn(t, u, s); });
