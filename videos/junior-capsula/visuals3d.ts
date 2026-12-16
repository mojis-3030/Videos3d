// Scenes of "Junior Cápsula": each one only assembles the world (world3d.ts). Every shot moves the camera.

// ---- HTML on top of the 3D
const jcEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const jcPill = (bg: string, fg: string, txt: string, size = 118) => `<div style="font:900 ${size}px/1 Inter, 'DejaVu Sans', Arial, sans-serif;letter-spacing:-2px;background:${bg};color:${fg};padding:16px 38px 20px;border-radius:20px;box-shadow:0 12px 0 rgba(0,0,0,0.5);border:6px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const jcBox = (w: World, top: number, inner: string) => jcEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:14px;opacity:0`, inner);
const jcSign = (w: World) => {
  const b = jcBox(w, 1280, jcPill('#ffd23a', '#15161c', '209 AÑOS', 150) + jcPill('#e5484d', '#ffffff', 'CASO REAL', 92));
  w.tl.fromTo(b, { scale: 1.3, opacity: 1, rotation: -6 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.22, ease: 'back.out(1.8)' }, 0);
  w.tl.to(b, { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1 }, 3.3);
};
const jcFlash = (w: World, at: number, op = 0.5, col = '#ffffff') => {
  const f = jcEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.35 }, at + 0.04);
};
const jcTag = (w: World, txt: string, at: number, bg = '#ffd23a', fg = '#15161c', top = 1330, until = 0, size = 96, rot = -3) => {
  const b = jcBox(w, top, jcPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.28, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const jcStampH = (w: World, txt: string, at: number, top = 1180, col = '#ff2b3b', size = 128, until = 0) => {
  const b = jcEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 Inter, 'DejaVu Sans', Arial, sans-serif;letter-spacing:2px;color:${col};border:12px solid ${col};border-radius:18px;padding:10px 34px 16px;background:rgba(10,10,14,0.55);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.18, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
const jcCta = (w: World, a: number, b: number) => {
  const e1 = jcBox(w, 1290, jcPill('#e5484d', '#ffffff', 'SÍGUEME', 110)), e2 = jcBox(w, 1460, jcPill('#ffd23a', '#15161c', 'MÁS CASOS REALES', 74));
  w.tl.fromTo(e1, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, a);
  w.tl.fromTo(e2, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, b);
  w.tl.to(e1, { scale: 1.06, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, b + 0.4);
};
const jcBigLabel = () => { if (document.getElementById('jc-style')) return; const st = document.createElement('style'); st.id = 'jc-style';
  st.textContent = '.label { font-size: 40px !important; padding: 12px 30px !important; top: 172px !important; border: 4px solid #0b0b0f; letter-spacing: 2px !important; }'; document.head.appendChild(st); };

// ---- shared poses
const JC_ST = SCENES.scenes as any[];
const jcScene = (id: string) => JC_ST.find((x) => x.id === id) as Scene;
const jcSparks = (t: number, p: Vec3, k: number, dir = 1) => { const S = JC.sparks; S.visible = k > 0.01; if (!S.visible) return;
  for (let i = 0; i < 60; i++) { const a = jcFr(t * 2.2 + i * 0.618034), sp = 2 + 3 * jcFr(i * 0.7548), ang = (jcFr(i * 0.381966) - 0.5) * 2.2;
    S.put(i, p[0] + dir * Math.cos(ang) * sp * a, p[1] + Math.sin(ang) * sp * a * 0.8 + 1.5 * a - 4.9 * a * a * 0.6, p[2] + Math.sin(ang * 3) * sp * a * 0.6, k * (1 - a), k * (1 - a), k * (1 - a) * 2, 0, ang, 0); } S.done(); };
const jcGateMove = (t: number, x: number, dx: number) => { JC.gate.position.x = x; if (Math.abs(dx) > 0.002) jcSparks(t, [x + 3.55, 0.15, -8.9], Math.min(1, Math.abs(dx) * 40), 1); };
const jcMapP = (uv: number[], z = 0.6): Vec3 => [JC_M[0] - 5 + uv[0] * 10, 15.6 - uv[1] * 15.6, z];
const JC_SD = [0.625, 0.765], JC_PR = [0.82, 0.768], JC_US = [0.36, 0.53], JC_NY = [0.635, 0.105];
// glowing route drawn from a to b with an arc, progress k, using trail slots [i0, i0 + n)
const jcRoute = (a: number[], b: number[], k: number, i0: number, n = 80, bend = 0.15) => { const A = jcMapP(a), B = jcMapP(b), T = JC.trail; T.visible = true;
  for (let i = 0; i < n; i++) { const u = i / (n - 1); if (u > k) { T.hide(i0 + i); continue; } const p = jcMix(A, B, u); p[0] += bend * 10 * Math.sin(Math.PI * u); p[2] += 0.6 * Math.sin(Math.PI * u); T.put(i0 + i, ...p, 1); }
  return (u: number): Vec3 => { const p = jcMix(A, B, u); p[0] += bend * 10 * Math.sin(Math.PI * u); p[2] += 0.6 * Math.sin(Math.PI * u) + 0.1; return p; }; };
const jcDot = (i: number, uv: number[], t: number, k = 1) => { const d = JC.dots[i]; const s = (1.2 + 0.25 * Math.sin(t * 6 + i)) * k; jcSet(d, jcMapP(uv, 0.7), s, s, k); };
const jcNight = () => { JC.moon.color.set('#a9bdff'); JC.moon.intensity = 1.5; JC.hemi.intensity = 0.6; JC.hemi.color.set('#4a5a8a'); JC.st.scene.background.set('#04060d'); (JC.st.scene.fog as THREE.Fog).color.set('#0a0f1e'); };
const jcDawn = (k: number) => { JC.moon.color.set('#ffc890'); JC.moon.intensity = 1.5 + 1.5 * k; JC.hemi.intensity = 0.6 + 0.6 * k; JC.hemi.color.set('#ffb88a');
  JC.st.scene.background.set(new THREE.Color('#04060d').lerp(new THREE.Color('#e08a5a'), k)); (JC.st.scene.fog as THREE.Fog).color.set(new THREE.Color('#0a0f1e').lerp(new THREE.Color('#c87a5a'), k)); };
const jcStack = (i: number, x: number, z: number, w: number, d: number, h: number, base: Vec3) => JC.blocks.put(i, base[0] + x, base[1] + h / 2, base[2] + z, w, h, d);

const JC_SHOTS = [
  // the giant barred gate slides open in the rain; searchlight sweeps; a silhouette walks out; sign from frame 0
  { id: 'hook', html(w: World, s: Scene) { jcBigLabel(); jcSign(w); jcFlash(w, jcK(s, 'salio'), 0.35); },
    fn(t: number, u: number, s: Scene) {
      const g = (q: number) => 7.2 * p3Smooth(p3Clamp((q + 0.6) / 4.6)); jcGateMove(t, g(t), g(t) - g(t - 1 / 30));
      jcManAt(t, [0.2, 0, p3Lerp(-19, -8.5, u)], 0, 1);
      jcLook([p3Lerp(2.2, 0.9, u), p3Lerp(0.5, 1.2, u), p3Lerp(7, 2.0, p3Smooth(u))], [p3Lerp(1.5, 0.2, u), p3Lerp(3.4, 1.9, u), -9], p3Lerp(40, 36, u), t, 0, 0.015);
      jcRain(t, [0, 0, 0]);
    } },
  // close on the hand: the glowing paper
  { id: 'papel', html(w: World, s: Scene) { jcTag(w, 'CON UN PAPEL', jcK(s, 'papel'), '#ffffff', '#15161c', 1330, jcK(s, 'y1999') - 0.15, 96); jcTag(w, 'PUERTO RICO · 1999', jcK(s, 'y1999'), '#ffd23a', '#15161c', 1330, 0, 84); },
    fn(t: number, u: number, s: Scene) {
      const z = p3Lerp(-6, -3.6, u); JC.gate.position.x = 7.2; jcManAt(t, [0, 0, z], 0, 0.6); JC.man.armR.rotation.x = -0.8 + 0.04 * Math.sin(t * 4);
      const pp: Vec3 = [0.3, 1.06, z + 0.56]; JC.paperHand.visible = true; JC.paperHand.position.set(...pp); JC.paperHand.rotation.set(-0.35, -0.15, 0.08);
      jcSet(JC.paperGlow, [pp[0], pp[1], pp[2] + 0.05], 1.1 + 0.15 * Math.sin(t * 5), 1.1 + 0.15 * Math.sin(t * 5), 0.65);
      jcLook([p3Lerp(1.4, 0.75, u), p3Lerp(1.05, 1.2, u), z + p3Lerp(2.6, 1.6, p3Smooth(u))], [0.15, 1.1, z + 0.3], 38, t, -0.04);
      jcRain(t, [0, 0, z]);
    } },
  // mugshot: height chart, placard, camera flashes
  { id: 'junior', html(w: World, s: Scene) { jcFlash(w, jcK(s, 'alias'), 0.6); jcFlash(w, jcK(s, 'secuestro'), 0.4); jcFlash(w, jcK(s, 'asesinato'), 0.4);
      jcTag(w, 'SECUESTRO', jcK(s, 'secuestro'), '#e5484d', '#ffffff', 1400, 0, 80, -4); jcTag(w, 'ASESINATO', jcK(s, 'asesinato'), '#e5484d', '#ffffff', 1520, 0, 80, 3); },
    fn(t: number, u: number, s: Scene) {
      JC.desk.visible = false; jcLamp(1.3, [0, 0, -4.6], 5.2); JC.beam.visible = false;
      JC.height.visible = true; JC.height.position.set(...jcS(0, 2.4, -5.95)); jcManAt(t, jcS(0, 0, -5.45), 0); JC.man.armL.rotation.x = -0.55; JC.man.armR.rotation.x = -0.55;
      JC.placard.visible = true; JC.placard.position.set(...jcS(0, 1.12, -4.88)); JC.placard.rotation.x = -0.05;
      const fl = [jcK(s, 'alias'), jcK(s, 'secuestro'), jcK(s, 'asesinato')].reduce((m, k) => Math.max(m, t > k ? Math.exp(-(t - k) * 9) : 0), 0);
      jcSet(JC.flashS, jcS(0.3, 1.6, -2.5), 9, 9, fl * 0.8);
      jcLook(jcS(p3Lerp(0.5, 0.1, u), p3Lerp(1.9, 1.55, u), p3Lerp(1.5, -2.3, p3Smooth(u))), jcS(0, 1.45, -5.5), 40, t);
    } },
  // the cell: years fly off the calendar, the sentence never ends
  { id: 'condena', html(w: World, s: Scene) { jcTag(w, '209 AÑOS', s.t0 + 0.2, '#ffd23a', '#15161c', 1330, 0, 130); },
    fn(t: number, u: number, s: Scene) {
      const C = JC_C, yr = Math.min(2208, 1999 + Math.floor(Math.pow(p3Clamp((t - s.t0) / 2.2), 1.4) * 209)); JC.calTex.paint('AÑO|' + yr);
      jcManAt(t, jcAdd(C, -1.3, 0, -0.9), 0.5);
      const P = JC.pages; P.visible = true; for (let i = 0; i < 60; i++) { const a = jcFr(t * 1.5 + i * 0.618034), sp = 1 + jcFr(i * 0.7548);
        P.put(i, C[0] - 0.6 + Math.sin(i * 2.4) * a * 1.6 * sp, 2.3 + a * 1.4 * sp - a * a * 2.0, C[2] - 1.95 + a * 2.4 * sp, 1 - a * 0.3, 1 - a * 0.3, 1, a * 6 + i, a * 4, a * 3); } P.done();
      jcLook(jcAdd(C, p3Lerp(0.8, 0.2, u), 1.9, p3Lerp(6.5, 3.6, p3Smooth(u))), jcAdd(C, -0.6, 2.0, -1.5), 40, t, 0.03);
    } },
  // the blueprint: no tunnel, no fight... a document
  { id: 'plan', html(w: World, s: Scene) { jcTag(w, 'TÚNEL ✕', jcK(s, 'tunel'), '#e5484d', '#ffffff', 1260, 0, 84, -4); jcTag(w, 'PELEA ✕', jcK(s, 'pelea'), '#e5484d', '#ffffff', 1390, 0, 84, 3);
      jcTag(w, 'UN DOCUMENTO ✓', jcK(s, 'documento'), '#3fc47a', '#15161c', 1520, 0, 84, -2); },
    fn(t: number, u: number, s: Scene) {
      jcLamp(1, [0, 0, 0]); JC.plan.visible = true; JC.plan.position.set(...jcS(0, 1.06, 0)); JC.plan.rotation.set(-Math.PI / 2, 0, 0.1);
      const dk = jcK(s, 'documento'), k = p3Ramp(t, dk - 0.5, dk + 0.2); JC.order.visible = k > 0; JC.orderTex.paint('3|1');
      JC.order.position.set(...jcS(p3Lerp(2.5, 0.15, k), 1.075 + 0.4 * Math.sin(Math.PI * k), p3Lerp(1.2, 0.1, k))); JC.order.rotation.set(-Math.PI / 2, 0, p3Lerp(0.9, -0.12, k)); JC.order.scale.setScalar(0.8);
      const a = p3Lerp(-0.5, 0.4, u); jcLook(jcS(Math.sin(a) * 1.4, p3Lerp(3.6, 3.0, u), Math.cos(a) * 1.4 + 0.6), jcS(0, 1.05, 0), 42, t, a * 0.3);
    } },
  // close on the order: stamps slam, the case number types in
  { id: 'orden', html(w: World, s: Scene) { const sl = jcK(s, 'sellos'); jcFlash(w, sl, 0.25); jcFlash(w, sl + 0.35, 0.2); jcFlash(w, sl + 0.7, 0.2);
      jcTag(w, 'LO QUE UN GUARDIA ESPERA VER', jcK(s, 'guardia'), '#ffffff', '#15161c', 1400, 0, 62); },
    fn(t: number, u: number, s: Scene) {
      jcLamp(1, [0, 0, 0]); const sl = jcK(s, 'sellos'), nu = jcK(s, 'numeros');
      const st = t > sl + 0.7 ? 3 : t > sl + 0.35 ? 2 : t > sl ? 1 : 0, n = Math.round(p3Clamp((t - nu) / 1.0) * 20) / 20; JC.orderTex.paint(st + '|' + n);
      JC.order.visible = true; JC.order.position.set(...jcS(0, 1.06, 0.1)); JC.order.rotation.set(-Math.PI / 2, 0, 0.08);
      const hit = [sl, sl + 0.35, sl + 0.7].reduce((m, k) => Math.max(m, t > k && t < k + 0.15 ? 0.012 : 0), 0);
      jcLook(jcS(p3Lerp(0.3, 0.05, u), p3Lerp(2.7, 2.25, p3Smooth(u)), p3Lerp(1.3, 0.85, u)), jcS(p3Lerp(0.05, 0.1, u), 1.06, p3Lerp(0.15, -0.05, u)), 40, t, -0.08, hit);
    } },
  // shadow hands at a typewriter: someone who knew those papers
  { id: 'experto', html(w: World, s: Scene) { jcStampH(w, '¿ALGUIEN DE ADENTRO?', jcK(s, 'conocia'), 1300, '#ffd23a', 72); },
    fn(t: number, u: number, s: Scene) {
      jcLamp(1, [0.2, 0, 0]); JC.orderTex.paint('3|1'); JC.typer.visible = true; JC.typer.position.set(...jcS(0.2, 1.05, 0)); JC.typer.rotation.y = 0;
      for (let i = 0; i < 40; i++) { const press = Math.max(0, Math.sin(t * 18 + i * 2.7)) > 0.92 ? -0.015 : 0; JC.keys.put(i, -0.36 + (i % 10) * 0.08, 0.25 + press, 0.05 + Math.floor(i / 10) * 0.07, 1); } JC.keys.done();
      JC.hands.forEach((h: any, i: number) => { h.visible = true; h.position.set(...jcS(0.2 + (i ? 0.18 : -0.18), 1.36 + 0.03 * Math.abs(Math.sin(t * 14 + i * 1.7)), 0.45)); h.rotation.set(0.35, (i ? -0.25 : 0.25), 0); });
      jcLook(jcS(p3Lerp(1.9, 1.4, u), p3Lerp(1.85, 1.65, u), p3Lerp(2.0, 1.55, u)), jcS(0.15, 1.25, -0.05), 40, t, -0.05);
    } },
  // the gate: first the lieutenant walks out, then Junior
  { id: 'salen', html(w: World, s: Scene) { jcTag(w, 'SU LUGARTENIENTE', jcK(s, 'teniente'), '#ffffff', '#15161c', 1330, jcK(s, 'nov') - 0.1, 80); jcTag(w, '5 NOV 1999', jcK(s, 'nov'), '#ffd23a', '#15161c', 1330, 0, 110); },
    fn(t: number, u: number, s: Scene) {
      const tk = jcK(s, 'teniente'), sk = jcK(s, 'sale');
      const g = (q: number) => 7.2 * Math.max(p3Ramp(q, tk - 1.4, tk - 0.4) * (1 - p3Ramp(q, tk + 1.6, tk + 2.6)), p3Ramp(q, sk - 1.4, sk - 0.4)); jcGateMove(t, g(t), g(t) - g(t - 1 / 30));
      const lz = p3Lerp(-14, 6, p3Clamp((t - (tk - 1.2)) / 4.5)); jcManAt(t, [0.8 + Math.max(0, lz - 0) * 0.6, 0, lz], lz > 0 ? 0.6 : 0, 1, JC.lt);
      if (t > sk - 1.5) jcManAt(t, [0, 0, p3Lerp(-14, -6, p3Clamp((t - (sk - 1.5)) / 3.5))], 0, 1);
      jcLook([p3Lerp(7, 5, u), p3Lerp(2.0, 1.6, u), p3Lerp(9, 7, u)], [0.3, 2.2, -8], 42, t);
      jcRain(t, [2, 0, 0]);
    } },
  // the guard reads the order... and the gate opens
  { id: 'reja', html(w: World, s: Scene) { jcFlash(w, jcK(s, 'reja'), 0.25); },
    fn(t: number, u: number, s: Scene) {
      const rk = jcK(s, 'reja'), g = (q: number) => 7.2 * p3Ramp(q, rk - 0.2, rk + 1.4); jcGateMove(t, g(t), g(t) - g(t - 1 / 30));
      jcManAt(t, [3.4, 0, -6.3], -Math.PI / 2 - 0.3, 0, JC.guard); JC.guard.armL.rotation.x = -1.2; JC.guard.armR.rotation.x = -1.2;
      JC.paperHand.visible = true; JC.paperHand.position.set(2.95, 1.42, -6.15); JC.paperHand.rotation.set(-0.3, -Math.PI / 2 + 0.3, 0);
      jcManAt(t, [0, 0, -11.5], 0);
      const k = p3Ramp(t, rk - 0.6, rk + 0.6); jcLook([p3Lerp(3.3, 5.5, k), p3Lerp(1.75, 2.2, k), p3Lerp(-4.9, -1.5, k)], jcMix([2.9, 1.4, -6.2], [0.8, 2.0, -10], k), p3Lerp(34, 44, k), t);
      jcRain(t, [2, 0, -5]);
    } },
  // the empty cell: months pass, nobody reports it
  { id: 'silencio', html(w: World, s: Scene) { jcTag(w, 'JUNIO 2000', jcK(s, 'junio'), '#ffffff', '#15161c', 1300, 0, 96); jcTag(w, '7 MESES SIN AVISAR', jcK(s, 'siete'), '#e5484d', '#ffffff', 1450, 0, 80, 2); },
    fn(t: number, u: number, s: Scene) {
      const C = JC_C, M = ['NOV', 'DIC', 'ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN'], i = Math.min(7, Math.floor(p3Clamp((t - s.t0) / (jcK(s, 'junio') - s.t0)) * 7.999));
      JC.calTex.paint(M[i] + '|' + (i < 2 ? '1999' : '2000'));
      jcLook(jcAdd(C, p3Lerp(1.6, 0.4, u), p3Lerp(2.0, 2.2, u), p3Lerp(6.4, 2.2, p3Smooth(u))), jcAdd(C, -0.6, 2.2, -2), 40, t);
    } },
  // speedboat across the night sea toward the island lights
  { id: 'mar', html(w: World, s: Scene) { jcTag(w, 'REPÚBLICA DOMINICANA', jcK(s, 'rd'), '#ffffff', '#15161c', 1330, jcK(s, 'otra') - 0.1, 76); jcStampH(w, 'OTRA PERSONA', jcK(s, 'otra'), 1330, '#ffd23a', 96); },
    fn(t: number, u: number, s: Scene) {
      const E = JC_SEA, z = -(t - s.t0) * 24, B = JC.boat; B.visible = true; B.position.set(E[0], 0.35 + 0.12 * Math.sin(t * 5), E[2] + z); B.rotation.set(-0.06 + 0.03 * Math.sin(t * 3.3), Math.PI, 0.03 * Math.sin(t * 2.1));
      const W = JC.wake; W.visible = true; for (let i = 0; i < 260; i++) { const a = jcFr(i * 0.618034 + t * 0.8), side = i % 2 ? 1 : -1, back = a * 40;
        W.put(i, E[0] + side * (0.9 + a * 5 * jcFr(i * 0.3819)), 0.05 + 0.3 * (1 - a), E[2] + z + 3.5 + back, (1 - a) * 1.6 + 0.3, 0.25 * (1 - a) + 0.05, (1 - a) * 1.6 + 0.3); } W.done();
      const rk = jcK(s, 'rd'), k = p3Ramp(t, rk - 0.5, rk + 1.2);
      jcLook(jcAdd(E, p3Lerp(6, 3, k), p3Lerp(1.6, 3.2, k), z + p3Lerp(6, 11, k)), jcAdd(E, p3Lerp(0, 1.0, k), p3Lerp(1, 1.4, k), z - p3Lerp(3, 14, k)), p3Lerp(42, 46, k), t, p3Lerp(-0.06, 0, k));
    } },
  // the passport: a new name
  { id: 'pasaporte', html(w: World, s: Scene) { jcStampH(w, 'FALSO', jcK(s, 'falsos'), 1250, '#ff2b3b', 150); jcTag(w, 'VIDA DE EMPRESARIO', jcK(s, 'empresario'), '#ffd23a', '#15161c', 1470, 0, 80); },
    fn(t: number, u: number, s: Scene) {
      jcLamp(1, [0, 0, 0]); const pk = jcK(s, 'pasaporte'), op = p3Ramp(t, pk + 0.5, pk + 1.4), land = p3Ramp(t, s.t0, s.t0 + 0.5);
      const base = jcS(-0.35, 1.06 + 0.5 * (1 - land), 0.1);
      JC.passO.visible = op > 0.02; JC.passO.position.set(base[0] + 0.35, base[1], base[2]); JC.passO.rotation.set(-Math.PI / 2, 0, 0);
      JC.passPiv.visible = true; JC.passPiv.position.set(base[0], base[1] + 0.006, base[2]); JC.passPiv.rotation.set(0, 0, Math.PI * op * 0.98); JC.passC.rotation.set(-Math.PI / 2, 0, 0); JC.passC.position.set(0.35, 0, 0);
      jcBillsRain(t, jcS(0, 1.1, 0), p3Ramp(t, jcK(s, 'empresario') - 0.2, jcK(s, 'empresario') + 0.3), 3, 2.5);
      jcLook(jcS(0.05, p3Lerp(2.4, 1.9, u), p3Lerp(0.9, 0.75, u)), jcS(0, 1.06, 0.05), 40, t, 0.05);
    } },
  // money pours on the table; apartments, houses and businesses rise
  { id: 'dinero', html(w: World, s: Scene) { jcTag(w, 'APARTAMENTOS', jcK(s, 'apartamentos'), '#ffffff', '#15161c', 1260, 0, 76, -3); jcTag(w, 'CASAS', jcK(s, 'casas'), '#ffd23a', '#15161c', 1380, 0, 76, 2); jcTag(w, 'NEGOCIOS', jcK(s, 'negocios'), '#3fc47a', '#15161c', 1500, 0, 76, -2); },
    fn(t: number, u: number, s: Scene) {
      jcLamp(1.1, [0, 0, 0]); const c = jcS(0, 1.05, 0), ka = p3Ramp(t, jcK(s, 'apartamentos') - 0.3, jcK(s, 'apartamentos') + 0.6), kc = p3Ramp(t, jcK(s, 'casas') - 0.2, jcK(s, 'casas') + 0.5), kn = p3Ramp(t, jcK(s, 'negocios') - 0.2, jcK(s, 'negocios') + 0.5);
      const B = JC.blocks; B.visible = true; let i = 0;
      for (let a = 0; a < 4; a++) jcStack(i++, -1.1 + a * 0.32, -0.45, 0.26, 0.26, (0.6 + 0.25 * (a % 2)) * ka + 0.001, c);
      for (let a = 0; a < 5; a++) jcStack(i++, -0.7 + a * 0.35, 0.35, 0.24, 0.24, 0.18 * kc + 0.001, c);
      for (let a = 0; a < 3; a++) jcStack(i++, 0.6 + a * 0.36, -0.35, 0.32, 0.4, 0.3 * kn + 0.001, c);
      for (; i < 30; i++) B.hide(i); B.done();
      const R = JC.roofs; R.visible = kc > 0.01; for (let a = 0; a < 12; a++) { if (a < 5) R.put(a, c[0] - 0.7 + a * 0.35, c[1] + 0.18 * kc + 0.06 * kc, c[2] + 0.35, 0.24 * kc + 0.001, 0.5 * kc + 0.001, 0.24 * kc + 0.001, 0, Math.PI / 4, 0); else R.hide(a); } R.done();
      jcBillsRain(t, jcS(0, 1.1, 0), 1 - p3Ramp(t, s.t1 - 1, s.t1), 3.2, 1.2);
      const a = p3Lerp(0.6, -0.4, u); jcLook(jcS(Math.sin(a) * 2.4, p3Lerp(2.3, 1.9, u), Math.cos(a) * 2.4), jcS(0, 1.3, 0), 40, t);
    } },
  // paper companies: empty boxes close around the buildings; contracts get signed
  { id: 'papel2', html(w: World, s: Scene) { jcTag(w, 'COMPAÑÍAS DE PAPEL', jcK(s, 'companias'), '#c9a66b', '#15161c', 1300, 0, 84); jcStampH(w, 'SOLO PARA FIRMAR', jcK(s, 'contratos'), 1460, '#ff2b3b', 72); },
    fn(t: number, u: number, s: Scene) {
      jcLamp(1.1, [0, 0, 0]); const c = jcS(0, 1.05, 0), B = JC.blocks; B.visible = true; let i = 0;
      for (let a = 0; a < 4; a++) jcStack(i++, -1.1 + a * 0.32, -0.45, 0.26, 0.26, 0.6 + 0.25 * (a % 2), c);
      for (let a = 0; a < 5; a++) jcStack(i++, -0.7 + a * 0.35, 0.35, 0.24, 0.24, 0.18, c);
      for (let a = 0; a < 3; a++) jcStack(i++, 0.6 + a * 0.36, -0.35, 0.32, 0.4, 0.3, c);
      for (; i < 30; i++) B.hide(i); B.done();
      const R = JC.roofs; R.visible = true; for (let a = 0; a < 12; a++) { if (a < 5) R.put(a, c[0] - 0.7 + a * 0.35, c[1] + 0.24, c[2] + 0.35, 0.24, 0.5, 0.24, 0, Math.PI / 4, 0); else R.hide(a); } R.done();
      const ck = jcK(s, 'companias'), A = JC.sa; A.visible = true; const spots: number[][] = [[-0.62, -0.45, 0.7, 1.0], [0, 0.35, 1.8, 0.5], [0.96, -0.35, 1.15, 0.55]];
      spots.forEach(([x, z, wd, h], j) => { const k = p3Ramp(t, ck - 0.3 + j * 0.25, ck + 0.2 + j * 0.25); A.put(j, c[0] + x, c[1] + h / 2 + 1.5 * (1 - k), c[2] + z, wd, h, 0.5, 0, 0, 0); }); for (let j = 3; j < 12; j++) A.hide(j); A.done();
      const fk = jcK(s, 'contratos'), kk = p3Ramp(t, fk - 0.6, fk); JC.contract.visible = kk > 0; JC.contract.position.set(...jcS(p3Lerp(1.8, 0.4, kk), 1.08, p3Lerp(1.5, 0.75, kk))); JC.contract.rotation.set(-Math.PI / 2, 0, -0.2);
      const a = p3Lerp(-0.3, 0.3, u); jcLook(jcS(Math.sin(a) * 3.6, p3Lerp(3.4, 3.1, u), Math.cos(a) * 3.6 + 0.2), jcS(0, 1.25, 0.1), 40, t);
    } },
  // the map: routes from Santo Domingo to Puerto Rico and the US light up
  { id: 'droga', html(w: World, s: Scene) { jcTag(w, 'SEGÚN LAS AUTORIDADES', s.t0 + 0.6, '#ffffff', '#15161c', 1180, jcK(s, 'kilos') - 0.1, 56); jcTag(w, 'MILES DE KILOS', jcK(s, 'kilos'), '#e5484d', '#ffffff', 1180, 0, 100); },
    fn(t: number, u: number, s: Scene) {
      const kp = p3Ramp(t, jcK(s, 'pr') - 0.6, jcK(s, 'pr') + 0.3), ku = p3Ramp(t, jcK(s, 'eeuu') - 0.6, jcK(s, 'eeuu') + 0.4), k0 = p3Ramp(t, jcK(s, 'droga'), jcK(s, 'droga') + 0.3);
      const r1 = jcRoute(JC_SD, JC_PR, kp, 0, 60, -0.03), r2 = jcRoute(JC_SD, JC_US, ku, 60, 120, 0.06); for (let i = 180; i < 240; i++) JC.trail.hide(i); JC.trail.done();
      jcDot(0, JC_SD, t, k0); jcDot(1, JC_PR, t, kp > 0.98 ? 1 : 0); jcDot(2, JC_US, t, ku > 0.98 ? 1 : 0);
      JC.mboats.forEach((b: any, i: number) => { const f = i === 2 ? r2 : r1, k = i === 2 ? ku : kp, a = jcFr(t * 0.25 + i * 0.37) * k; b.visible = k > 0.1; b.position.set(...f(a)); b.rotation.set(Math.PI / 2, 0, 0); });
      jcLook([JC_M[0] + p3Lerp(2.0, 1.2, u), p3Lerp(5.0, 6.0, u), p3Lerp(13, 16, u)], [JC_M[0] + 1.4, p3Lerp(4.6, 5.4, u), 0], 40, t);
    } },
  // the newspaper spins in; a silhouette behind the agency's blinds
  { id: 'infiltra', html(w: World, s: Scene) { jcTag(w, 'SEGÚN LA PRENSA', jcK(s, 'prensa'), '#ffffff', '#15161c', 1330, 0, 70); jcStampH(w, 'INFILTRADA', jcK(s, 'infiltrar'), 1460, '#ff2b3b', 96); },
    fn(t: number, u: number, s: Scene) {
      JC.desk.visible = false; const pk = jcK(s, 'prensa'), ik = jcK(s, 'infiltrar'), k = p3Ramp(t, pk - 0.4, pk + 0.5), sw = p3Ramp(t, ik - 0.5, ik + 0.5);
      JC.blinds.visible = true; JC.blinds.position.set(...jcS(2.5, 0.6, -5.8)); JC.blindLight.visible = true; JC.blindLight.position.set(...jcS(2.5, 2.1, -5.95));
      jcManAt(t, jcS(2.4, 0, -5.88), 0); JC.man.scale.setScalar(1.25);
      JC.paper.visible = sw < 0.99; JC.paper.position.set(...jcS(p3Lerp(-0.2, -2.5, sw), 1.7, p3Lerp(-3, 1.0, k))); JC.paper.rotation.set(0, (1 - k) * 6.28 * 2 - 0.15, -0.05 + (1 - k) * 0.5);
      jcLamp(1.0, [0.5, 0, -2.5], 4.5); JC.beam.visible = false;
      jcLook(jcS(p3Lerp(0, 1.8, sw), 1.7, p3Lerp(3.0, 1.0, sw)), jcS(p3Lerp(-0.2, 2.5, sw), p3Lerp(1.7, 1.9, sw), p3Lerp(-0.5, -5.8, sw)), 42, t);
    } },
  // Santo Domingo at night: the giant neon sign switches on
  { id: 'escobar', html(w: World, s: Scene) { jcFlash(w, jcK(s, 'pablo'), 0.35, '#ff3b9a'); },
    fn(t: number, u: number, s: Scene) {
      const D = JC_CITY, pk = jcK(s, 'pablo'), on = t < pk ? 0.08 : p3Clamp((t - pk) * 6) * (Math.sin((t - pk) * 40) > -0.6 || t > pk + 0.5 ? 1 : 0.3);
      for (const [n, y] of [[JC.bigNeon, 30.5], [JC.bigNeon2, 26]] as [any, number][]) { n.visible = true; n.position.set(D[0], y, D[2] - 120); (n.face.material as THREE.MeshBasicMaterial).opacity = on; (n.halo.material as THREE.SpriteMaterial).opacity = on * 0.8; }
      JC.bigNeon.scale.setScalar(0.55); JC.bigNeon2.scale.setScalar(0.55);
      JC.cars.forEach((c: any, i: number) => { c.visible = true; const z = -40 - ((t * (14 + i * 2) + i * 37) % 90); c.position.set(D[0] + (i % 2 ? 2.6 : -2.6), 0, i % 2 ? z : -130 - z * -0.2); c.rotation.y = i % 2 ? Math.PI : 0; });
      jcLook([D[0] + p3Lerp(1.5, 0.5, u), p3Lerp(1.6, 20, p3Smooth(u)), D[2] - 62 - 14 * p3Smooth(u)], [D[0], p3Lerp(14, 27, p3Smooth(u)), D[2] - 120], p3Lerp(46, 40, u), t);
      jcRain(t, [D[0], 0, D[2] - 70], 0.6, 30);
    } },
  // the luxury tower: the police arrive
  { id: 'sept', html(w: World, s: Scene) { jcTag(w, 'SEPTIEMBRE 2009', jcK(s, 'sept'), '#ffffff', '#15161c', 1330, 0, 92); jcFlash(w, jcK(s, 'encuentra'), 0.3, '#ff2040'); },
    fn(t: number, u: number, s: Scene) {
      const D = JC_CITY, ek = jcK(s, 'encuentra');
      JC.police.forEach((c: any, i: number) => { const k = p3Ramp(t, s.t0 + 0.3 + i * 0.4, ek + i * 0.3); c.visible = true; c.position.set(D[0] + 4 - i * 3.2, 0, D[2] - 30 - 40 * (1 - k) - i * 2); c.rotation.y = 0.5 - i * 0.4; });
      jcSiren(t, 1, [D[0] + 2, 0, D[2] - 32]);
      jcLook([D[0] - 4, p3Lerp(0.8, 1.4, u), D[2] - 16], [D[0] + p3Lerp(10, 14, u), p3Lerp(14, 24, u), D[2] - 40], 46, t, 0.05);
      jcRain(t, [D[0], 0, D[2] - 25], 0.7);
    } },
  // the chase: armored SUV toward the camera, police behind
  { id: 'chase', html(w: World, s: Scene) { jcStampH(w, 'PERSECUCIÓN', s.t0 + 0.1, 1330, '#ffd23a', 96, s.t1 - 0.1); },
    fn(t: number, u: number, s: Scene) {
      const D = JC_CITY, z = -60 - (t - s.t0) * 26; JC.suv.visible = true; JC.suv.position.set(D[0] - 2.5, 0, z); JC.suv.rotation.y = Math.PI + 0.05 * Math.sin(t * 3); JC.suv.pose(-z);
      JC.police.forEach((c: any, i: number) => { c.visible = true; c.position.set(D[0] + (i - 1) * 2.4, 0, z + 9 + i * 5); c.rotation.y = Math.PI; }); jcSiren(t, 1, [D[0], 0, z + 10]);
      jcLook([D[0] - 0.5, 1.0, z - p3Lerp(11, 7, u)], [D[0] - 1.5, 1.2, z + 3], 46, t, 0.06, 0.02);
      jcRain(t, [D[0], 0, z - 6], 0.7);
    } },
  // the shot at the tire: it bursts, sparks, the SUV spins and stops
  { id: 'goma', html(w: World, s: Scene) { jcFlash(w, jcK(s, 'disparan'), 0.5, '#ffe2a0'); jcFlash(w, jcK(s, 'goma'), 0.4); jcTag(w, '¡PAM!', jcK(s, 'goma'), '#ffd23a', '#15161c', 1330, 0, 130, -6); },
    fn(t: number, u: number, s: Scene) {
      const D = JC_CITY, gk = jcK(s, 'goma'), dk = jcK(s, 'detiene'), z0 = -110, run = (q: number) => (q < gk ? (q - s.t0) * 22 : (gk - s.t0) * 22 + 22 * (1 - Math.exp(-(q - gk) * 1.6)) / 1.6);
      const z = z0 - run(t), spin = 0.7 * p3Ramp(t, gk, dk + 0.4), flat = p3Clamp((t - gk) * 8);
      JC.suv.visible = true; JC.suv.position.set(D[0] - 2.5 + spin * 1.5, 0, z); JC.suv.rotation.y = Math.PI + spin; JC.suv.pose(run(t), flat);
      const dsk = jcK(s, 'disparan'); jcSet(JC.muzzle, [D[0] + 2, 1.2, z + 6], 2.2, 2.2, t > dsk && t < dsk + 0.1 ? 1 : 0);
      const wpos = JC.suv.wheels[0].getWorldPosition(new THREE.Vector3()); if (t > gk && t < gk + 1.5) jcSparks(t, [wpos.x, 0.1, wpos.z], 1 - (t - gk) / 1.5, 1);
      jcLook([D[0] - 8.5, 1.0, z + p3Lerp(-1.5, 2.5, u)], [wpos.x + 0.5, 0.9, wpos.z], 40, t, -0.05, t > gk && t < gk + 0.3 ? 0.03 : 0);
      jcRain(t, [D[0] - 3, 0, z], 0.6);
    } },
  // the door opens, he runs into the alley
  { id: 'huye', html(w: World, s: Scene) { jcTag(w, 'ESCAPA A PIE', jcK(s, 'escapa'), '#e5484d', '#ffffff', 1330, 0, 100); },
    fn(t: number, u: number, s: Scene) {
      const D = JC_CITY, bk = jcK(s, 'baja'), z = -152; JC.suv.visible = true; JC.suv.position.set(D[0] + 1, 0, z); JC.suv.rotation.y = Math.PI + 0.7; JC.suv.pose(0, 1, p3Ramp(t, bk - 0.3, bk + 0.2));
      const k = p3Clamp((t - bk) / 2.4); jcManAt(t, [D[0] + p3Lerp(0.4, 12, k), 0, z + p3Lerp(0.6, -0.5, k)], Math.PI / 2, 0, JC.man, t > bk ? 1 : 0);
      JC.police.forEach((c: any, i: number) => { c.visible = true; c.position.set(D[0] - 3 + i * 2.6, 0, z + 9 + i * 1.5); c.rotation.y = Math.PI - 0.3; }); jcSiren(t, 1, [D[0], 0, z + 8]);
      jcLook([D[0] - 3.5, 1.7, z + 7.5], [D[0] + p3Lerp(1, 7, k), 1.2, z], 44, t, 0, 0.01);
      jcRain(t, [D[0] + 3, 0, z + 2], 0.7);
    } },
  // the armored SUV: 4.5 million in cash
  { id: 'millones', html(w: World, s: Scene) { jcTag(w, 'BLINDADA', jcK(s, 'blindada'), '#ffffff', '#15161c', 1250, jcK(s, 'millones') - 0.1, 70); jcTag(w, '$4,5 MILLONES', jcK(s, 'millones'), '#3fc47a', '#15161c', 1300, 0, 124); jcTag(w, 'EN EFECTIVO', jcK(s, 'millones') + 0.9, '#ffffff', '#15161c', 1470, 0, 70, 3); },
    fn(t: number, u: number, s: Scene) {
      const D = JC_CITY, z = -152, mk = jcK(s, 'millones'); JC.suv.visible = true; JC.suv.position.set(D[0] + 1, 0, z); JC.suv.rotation.y = Math.PI; JC.suv.pose(0, 1, 1, p3Ramp(t, s.t0 + 0.2, s.t0 + 1.2));
      jcCash(Math.round(160 * p3Ramp(t, s.t0 + 0.8, mk + 0.6)), [D[0] + 1, 0, z + 3.2], 8);
      jcBillsRain(t, [D[0] + 1, 0, z + 3.4], p3Ramp(t, mk - 0.2, mk + 0.3), 4, 4);
      JC.agents.forEach((a: any, i: number) => jcManAt(t, [D[0] - 1.6 + i * 1.2 + (i > 1 ? 1.4 : 0), 0, z + 4.6 + (i % 2) * 0.5], Math.PI + (i - 1.5) * 0.25, 0, a));
      jcSiren(t, 0.6, [D[0] - 2, 0, z + 8]); JC.police[0].visible = true; JC.police[0].position.set(D[0] - 4.5, 0, z + 9); JC.police[0].rotation.y = 2.6;
      jcLook([D[0] + p3Lerp(3.5, 2.2, u), p3Lerp(2.4, 1.6, u), z + p3Lerp(10, 7.2, p3Smooth(u))], [D[0] + 1, 1.0, z + 2.6], 42, t);
      jcRain(t, [D[0], 0, z + 5], 0.6);
    } },
  // he vanishes into the rain
  { id: 'desaparece', html(w: World, s: Scene) { jcStampH(w, 'DESAPARECIÓ', jcK(s, 'desaparecio'), 1330, '#ffffff', 100); },
    fn(t: number, u: number, s: Scene) {
      const D = JC_CITY; jcManAt(t, [D[0] + 13 + u * 4, 0, -152 - u * 1.5 * 0], Math.PI / 2, 1, JC.man, 0.6);
      JC.man.scale.setScalar(Math.max(0.01, 1 - p3Ramp(t, s.t1 - 0.9, s.t1)));
      jcLook([D[0] + 4, 1.6, -150], [D[0] + 16, 1.4, -152.5], 40, t);
      jcRain(t, [D[0] + 12, 0, -152], 1, 18);
    } },
  // San Juan, July 2010
  { id: 'sanjuan', html(w: World, s: Scene) { jcTag(w, 'JULIO 2010', jcK(s, 'julio'), '#ffd23a', '#15161c', 1300, 0, 110); jcTag(w, 'SAN JUAN, PUERTO RICO', jcK(s, 'sanjuan'), '#ffffff', '#15161c', 1460, 0, 70, 2); },
    fn(t: number, u: number, s: Scene) {
      const J = JC_SJ; JC.people.forEach((p: any, i: number) => { const dir = i % 2 ? 1 : -1, z = -30 + jcFr(i * 0.37 + t * 0.03 * dir) * 45; jcManAt(t + i, [J[0] + (i % 3 - 1) * 2.4, 0, J[2] + z], dir > 0 ? 0 : Math.PI, 1, p); });
      jcLook(jcAdd(J, p3Lerp(2, 0.5, u), p3Lerp(11, 2.0, p3Smooth(u)), p3Lerp(18, 12, u)), jcAdd(J, 0, p3Lerp(1, 1.6, u), -12), 44, t);
    } },
  // agents follow a man with a wig; he notices and runs
  { id: 'peluca', html(w: World, s: Scene) { jcTag(w, 'AGENTES FEDERALES', jcK(s, 'agentes'), '#ffffff', '#15161c', 1300, jcK(s, 'peluca') - 0.1, 74); jcTag(w, 'UNA PELUCA', jcK(s, 'peluca'), '#ffd23a', '#15161c', 1300, 0, 100); },
    fn(t: number, u: number, s: Scene) {
      const J = JC_SJ, ck = jcK(s, 'corre'), run = p3Clamp((t - ck) * 2), zm = -4 + (t - s.t0) * 1.2 + Math.max(0, t - ck) * 3.5;
      jcManAt(t, jcAdd(J, 0.3, 0, zm), 0, 1 - run, JC.man, run); JC.man.head.rotation.y = t > ck - 0.6 && t < ck ? 1.2 : 0;
      JC.wig.position.set(J[0] + 0.3, 1.78 + JC.man.body.position.y, J[2] + zm); JC.wig.rotation.set(0.25 * run, JC.man.head.rotation.y, 0);
      JC.agents.forEach((a: any, i: number) => jcManAt(t + i, jcAdd(J, -1.6 + i * 1.1, 0, zm - 5 - (i % 2) + Math.max(0, t - ck) * 1.5), 0, 1, a, run * 0.9));
      JC.people.forEach((p: any, i: number) => { if (i > 2) return; jcManAt(t + i, jcAdd(J, (i - 1) * 4, 0, zm + 6 + i * 3), Math.PI, 1, p); });
      const pk = jcK(s, 'peluca'); jcSet(JC.glints[0], [J[0] + 0.3, 1.85, J[2] + zm + 0.2], 0.9, 0.9, t > pk && t < pk + 1.2 ? 0.7 * (1 + Math.sin(t * 10)) / 2 + 0.3 : 0);
      jcLook(jcAdd(J, p3Lerp(1.2, 0.6, u), p3Lerp(1.5, 1.7, u), zm + p3Lerp(5.5, 4.0, u)), jcAdd(J, 0, 1.6, zm - 1.5), 42, t, 0, run * 0.015);
    } },
  // the tackle: the wig flies off... it was him
  { id: 'atrapan', html(w: World, s: Scene) { jcFlash(w, jcK(s, 'atrapan'), 0.4); jcStampH(w, '¡ERA ÉL!', jcK(s, 'el'), 1300, '#ff2b3b', 150); },
    fn(t: number, u: number, s: Scene) {
      const J = JC_SJ, ak = jcK(s, 'atrapan'), qk = jcK(s, 'quitan'), z = 4, fall = p3Ramp(t, ak, ak + 0.5);
      jcManAt(t, jcAdd(J, 0.3, 0, z + 0.4 * fall), 0, 0, JC.man, 1 - fall); JC.man.rotation.x = 1.35 * fall; JC.man.position.y = 0.15 * fall;
      JC.agents.forEach((a: any, i: number) => { const k = p3Ramp(t, s.t0, ak); jcManAt(t + i, jcAdd(J, 0.3 + (i - 1.5) * p3Lerp(1.6, 0.7, k), 0, z - p3Lerp(3.2, 0.7, k) - (i % 2) * 0.4), (i - 1.5) * -0.3, 1 - k, a, 1 - k, k * 0.8); });
      const head = JC.man.head.getWorldPosition(new THREE.Vector3()), q = p3Clamp((t - qk) / 1.1);
      JC.wig.position.set(head.x + 1.6 * q, head.y + 0.08 + 2.6 * q - 2.6 * q * q, head.z + 0.8 * q); JC.wig.rotation.set(1.35 * fall * (1 - q) + q * 7, q * 3, q * 2);
      jcLook(jcAdd(J, p3Lerp(3.8, 3.2, u), p3Lerp(1.9, 1.6, u), z + p3Lerp(4.4, 3.6, u)), [head.x + 0.3, Math.max(0.8, head.y + 0.3), head.z], 40, t, 0.04, t > ak && t < ak + 0.25 ? 0.03 : 0);
    } },
  // the lawyer: 600 thousand to buy influence
  { id: 'abogado', html(w: World, s: Scene) { jcTag(w, 'SU ABOGADO', s.t0 + 2.2, '#ffffff', '#15161c', 1260, jcK(s, 'mil600') - 0.1, 76); jcTag(w, '+$600.000', jcK(s, 'mil600'), '#3fc47a', '#15161c', 1270, 0, 124); jcTag(w, 'PARA COMPRAR INFLUENCIAS', jcK(s, 'influencias'), '#ffd23a', '#15161c', 1440, 0, 62, 2); },
    fn(t: number, u: number, s: Scene) {
      jcLamp(1.1, [0, 0, 0]); jcManAt(t, jcS(-0.4, 0, -1.4), 0.25, 0, JC.lawyer); JC.lawyer.armR.rotation.x = 0.05;
      const mk = jcK(s, 'mil600'); jcCash(Math.round(48 * p3Ramp(t, mk - 0.8, mk + 1.2)), jcS(1.5, 1.05, 0.3), 4);
      jcBillsRain(t, jcS(1.5, 1.05, 0.3), p3Ramp(t, jcK(s, 'influencias') - 0.3, jcK(s, 'influencias') + 0.4), 1.2, 1.0);
      const a = p3Lerp(0.7, -0.2, u); jcLook(jcS(Math.sin(a) * 3.6, p3Lerp(1.6, 2.2, u), Math.cos(a) * 3.6 + 0.6), jcS(-0.1, 1.3, -0.5), 40, t);
    } },
  // the lawyer: charged
  { id: 'acusado', html(w: World, s: Scene) { jcStampH(w, 'ACUSADO', jcK(s, 'acusado'), 1300, '#ff2b3b', 150); jcFlash(w, jcK(s, 'acusado'), 0.3, '#ff2040'); },
    fn(t: number, u: number, s: Scene) {
      jcLamp(1.3, [-0.4, 0, -1.4], 4.2); JC.spot.color.set(t > jcK(s, 'acusado') ? '#ff6a6a' : '#fff1d6'); jcManAt(t, jcS(-0.4, 0, -1.4), 0.25, 0, JC.lawyer);
      jcCash(48, jcS(1.5, 1.05, 0.3), 4);
      jcLook(jcS(0.3, p3Lerp(1.6, 1.7, u), p3Lerp(2.4, 1.2, p3Smooth(u))), jcS(-0.4, 1.55, -1.4), 40, t);
    } },
  // the map: flight to New York; guilty; he cooperated
  { id: 'ny', html(w: World, s: Scene) { jcTag(w, 'NUEVA YORK', jcK(s, 'ny'), '#ffd23a', '#15161c', 1200, 0, 96); jcStampH(w, 'CULPABLE', jcK(s, 'culpable'), 1340, '#ff2b3b', 120); jcTag(w, 'COOPERÓ', jcK(s, 'coopero'), '#ffffff', '#15161c', 1530, 0, 70, 3); },
    fn(t: number, u: number, s: Scene) {
      const k = p3Ramp(t, s.t0 + 0.2, jcK(s, 'ny') + 0.6), f = jcRoute(JC_PR, JC_NY, k, 0, 160, 0.12); for (let i = 160; i < 240; i++) JC.trail.hide(i); JC.trail.done();
      jcDot(0, JC_PR, t); jcDot(1, JC_NY, t, k > 0.98 ? 1 : 0);
      const p = f(k), p2 = f(Math.min(1, k + 0.01)); JC.mplane.visible = true; JC.mplane.position.set(p[0], p[1], p[2] + 0.4); JC.mplane.scale.setScalar(0.7);
      JC.mplane.rotation.set(-Math.PI / 2 + 0.2, 0, -Math.atan2(p2[0] - p[0], p2[1] - p[1]));
      jcLook([p[0] * 0.4 + JC_M[0] * 0.6, p[1] * 0.6 + 7.8 * 0.4 - 1, 19], [p[0] * 0.4 + JC_M[0] * 0.6, p[1] * 0.6 + 7.8 * 0.4, 0], 40, t);
    } },
  // court: the gavel; 30 years
  { id: 'treinta', html(w: World, s: Scene) { jcTag(w, '2017', jcK(s, 'y2017'), '#ffffff', '#15161c', 1250, 0, 80); jcTag(w, '30 AÑOS', jcK(s, 'anos30'), '#e5484d', '#ffffff', 1380, 0, 140); jcFlash(w, jcK(s, 'anos30'), 0.35); },
    fn(t: number, u: number, s: Scene) {
      JC.desk.visible = false; jcLamp(1.2, [0, 0, -1], 5.5); JC.bench.visible = true; JC.bench.position.set(...jcS(0, 0, -1));
      const ak = jcK(s, 'anos30'); JC.gavel.visible = true; JC.gavel.position.set(...jcS(0.4, 1.42, -1.3)); JC.gavel.pose(t < ak - 0.25 ? -0.9 + 0.1 * Math.sin(t * 3) : t < ak ? -0.9 + 0.9 * p3Clamp((t - (ak - 0.25)) / 0.25) : 0.05 * Math.exp(-(t - ak) * 8) * Math.sin((t - ak) * 40));
      jcLook(jcS(p3Lerp(1.6, 1.0, u), p3Lerp(1.3, 1.6, u), p3Lerp(2.4, 1.5, u)), jcS(0.4, 1.5, -1.6), 40, t, -0.04, t > ak && t < ak + 0.2 ? 0.02 : 0);
    } },
  // March 2020: the gate opens again at dawn
  { id: 'libre', html(w: World, s: Scene) { jcTag(w, 'MARZO 2020', jcK(s, 'marzo'), '#ffffff', '#15161c', 1250, 0, 84); jcTag(w, 'LIBRE', jcK(s, 'libre'), '#3fc47a', '#15161c', 1380, 0, 170); jcFlash(w, jcK(s, 'libre'), 0.3, '#ffe2b0'); },
    fn(t: number, u: number, s: Scene) {
      jcDawn(p3Ramp(t, s.t0, jcK(s, 'libre'))); const lk = jcK(s, 'libre'), g = (q: number) => 7.2 * p3Ramp(q, s.t0 + 0.3, lk); jcGateMove(t, g(t), g(t) - g(t - 1 / 30));
      jcManAt(t, [0, 0, p3Lerp(-15, -5, u)], 0, 1);
      jcLook([p3Lerp(-1.5, -0.5, u), p3Lerp(0.6, 1.0, u), 6], [0, p3Lerp(3, 2, u), -9], 40, t);
    } },
  // the counter rolls from 209 to 10
  { id: 'cuenta', fn(t: number, u: number, s: Scene) {
      const a = jcK(s, 'n209'), b = jcK(s, 'n10'), k = p3Ramp(t, a + 0.2, b), n = Math.round(209 - 199 * k); JC.countTex.paint(String(n));
      JC.desk.visible = false; jcLamp(1, [0, 0, -1], 4.5); JC.count.visible = true; JC.count.position.set(...jcS(0, 1.6, -1)); JC.count.scale.setScalar(1 + 0.08 * (t > b ? Math.exp(-(t - b) * 6) : 0));
      jcLook(jcS(p3Lerp(-0.4, 0, u), 1.6, p3Lerp(3.6, 2.6, u)), jcS(0, 1.6, -1), 40, t, p3Lerp(-0.05, 0, u));
    } },
  // the scale: justice or escape?
  { id: 'final', html(w: World, s: Scene) { jcTag(w, '¿JUSTICIA…', jcK(s, 'justicia'), '#ffffff', '#15161c', 1250, 0, 92, -3); jcTag(w, '…O ESCAPE?', jcK(s, 'escape'), '#e5484d', '#ffffff', 1390, 0, 92, 3); jcTag(w, 'DÍMELO EN LOS COMENTARIOS', jcK(s, 'comenta'), '#ffd23a', '#15161c', 1540, 0, 54); },
    fn(t: number, u: number, s: Scene) {
      JC.desk.visible = false; jcLamp(1.1, [0, 0, -1], 5.5); JC.scale.visible = true; JC.scale.position.set(...jcS(0, 0, -1));
      const jk = jcK(s, 'justicia'), ek = jcK(s, 'escape'); JC.scale.pose(t < ek ? 0.22 * p3Ramp(t, jk, jk + 0.5) : 0.22 - 0.44 * p3Ramp(t, ek, ek + 0.5) + 0.06 * Math.sin((t - ek) * 2.2) * p3Ramp(t, ek + 0.5, ek + 1.2));
      jcCash(18, [JC.scale.pans[1].getWorldPosition(new THREE.Vector3()).x - 0.2, JC.scale.pans[1].getWorldPosition(new THREE.Vector3()).y - 0.84, JC.scale.pans[1].getWorldPosition(new THREE.Vector3()).z - 0.1], 3);
      JC.gavel.visible = true; const lp = JC.scale.pans[0].getWorldPosition(new THREE.Vector3()); JC.gavel.position.set(lp.x, lp.y - 0.84, lp.z + 0.6); JC.gavel.scale.setScalar(0.45); JC.gavel.pose(0);
      const a = p3Lerp(-0.4, 0.4, u); jcLook(jcS(Math.sin(a) * 5.6, p3Lerp(2.3, 2.0, u), Math.cos(a) * 5.6 - 1), jcS(0, 1.6, -1), 40, t);
    } },
  // back to the gate at night: follow
  { id: 'cta', html(w: World, s: Scene) { jcCta(w, jcK(s, 'sigueme'), jcK(s, 'sigueme') + 0.5); },
    fn(t: number, u: number, s: Scene) {
      JC.gate.position.x = 7.2; jcManAt(t, [0.3, 0, p3Lerp(-6, -16, u)], Math.PI, 1);
      jcLook([p3Lerp(1.5, 0.5, u), p3Lerp(1.4, 3.0, u), p3Lerp(5, 8, u)], [0, 3.0, -10], 42, t);
      jcRain(t, [0, 0, -2]);
    } },
];
jcShots(JC_SHOTS, (t, u, shot, s) => { jcRest(t); jcNight(); JC.spot.color.set('#fff1d6'); shot.fn(t, u, s); });
