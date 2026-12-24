// Scenes of «La noche que una sirena casi acaba el mundo»: each one only assembles the world (world3d.ts).
// Captions: one centered line of 2–4 words, the word being said in yellow; signs: yellow with navy outline, popping in.
const ptK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const ptW = (i: number) => WORDS[i].t0;
const ptCaps = (w: World, from: number, to: number) => { ptStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); if (cur.length >= 3 || cur.map((c) => c.w).join(' ').length >= 17 || /[,.?!:…]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.02 : Math.min(to, ch[ch.length - 1].t1 + 0.7);
    const e = document.createElement('div'); e.className = 'pt-c'; e.innerHTML = ch.map((x) => `<span>${x.w}</span>`).join(''); w.titles.appendChild(e);
    w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.12, ease: 'back.out(2)' }, Math.max(from, ch[0].t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const sp = e.querySelectorAll('span'); ch.forEach((x, k) => { w.tl.set(sp[k], { className: 'on' }, x.t0); if (k + 1 < ch.length) w.tl.set(sp[k], { className: '' }, ch[k + 1].t0); }); }); };
const ptSignT = (w: World, txt: string, at: number, until = 0, top = 300, size = 120) => { ptStyle(); const e = document.createElement('div'); e.className = 'pt-l'; e.style.cssText = `top:${top}px; font-size:${size}px`; e.textContent = txt; w.titles.appendChild(e);
  w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(3)' }, at); if (until) w.tl.to(e, { opacity: 0, scale: 0.85, duration: 0.15 }, until); };
const ptCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 40, shake = 0) => { const k = p3Smooth(p3Clamp(u)); const m = (x: Vec3, y: Vec3): Vec3 => [p3Lerp(x[0], y[0], k), p3Lerp(x[1], y[1], k), p3Lerp(x[2], y[2], k)];
  const p = m(a, b); PT.st.look([p[0] + Math.sin(t * 61) * shake + Math.sin(t * 0.7) * 0.012, p[1] + Math.cos(t * 53) * shake + Math.sin(t * 0.9) * 0.01, p[2]], m(ta, tb), fov, 0); };
const ptShake = (t: number, at: number, amt = 0.08) => Math.max(0, 1 - Math.abs(t - at - 0.04) / 0.22) * amt;
const ptB = (x: number, y: number, z: number) => ptAdd(PT_BK, x, y, z), ptM = (x: number, y: number, z: number) => ptAdd(PT_MP, x, y, z), ptS = (x: number, y: number, z: number) => ptAdd(PT_SN, x, y, z);
// missile arcs with their own start times (each flies over 1.6 s)
const ptArcsT = (t: number, starts: number[]) => PT.arcs.forEach((a: any, i: number) => { const on = i < starts.length && t >= starts[i] - 0.02; a.tube.visible = on; a.missile.visible = on; if (!on) return;
  const u = 0.05 + 0.85 * p3Smooth(p3Clamp((t - starts[i]) / 1.6)); a.missile.position.copy(a.curve.getPoint(u)); a.missile.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), a.curve.getTangent(u)); });
const PT_SOLD: Vec3 = [-0.2, 0, 0.9];
const PT_MAPCAM: [Vec3, Vec3] = [[-10.5, 6.5, 4.0], [0.5, 0.8, -2.4]];
ptShots3([
  // 1. "Sonó una sirena y en la pantalla se encendió una sola palabra: lanzamiento,"
  { id: 'sirena', html(w, s) { ptCaps(w, s.t0, s.t1); },
    fn(t, u, s) { const kl = ptK(s, 'lanza'); ptSunAt(PT_BK); ptDark(1); ptAlarm(t, ptE(t, s.t0, 0.5)); PT.scrT.paint(t < kl - 0.05 ? 'idle|0' : 'launch|1'); ptTilt(0.5, 0.15, 8);
      ptAt(PT.soldier, ptB(...PT_SOLD), Math.PI + 0.12, { t, look: [0, 0.3] }); ptCam(t, ptB(2.6, 2.5, 7.2), ptB(1.1, 1.95, 4.4), ptB(-0.3, 2.1, -1.5), ptB(-0.3, 1.9, -1.2), u, 44, ptShake(t, kl)); } },
  // 2. "el hombre que debía dar la alarma no se movió."
  { id: 'quieto', html(w, s) { ptCaps(w, s.t0, s.t1); },
    fn(t, u, s) { ptSunAt(PT_BK); ptDark(1); ptAlarm(t, 1); PT.scrT.paint('launch|1'); ptTilt(0.52, 0.12, 9); PT.front.visible = true; const head = ptB(PT_SOLD[0], 1.55, PT_SOLD[2]);
      ptAt(PT.soldier, ptB(...PT_SOLD), Math.PI + 0.12, { t, look: [0.05, 0.25], brow: 0.5, blink: ptE(t, ptK(s, 'nomovio'), 0.08) * (1 - ptE(t, ptK(s, 'nomovio') + 0.12, 0.08)) });
      ptCam(t, ptB(2.4, 1.95, 2.8), ptB(0.9, 1.75, -1.9), head, head, u, 42); } },
  // 3. "Si avisaba, su país dispararía sus misiles nucleares en cuestión de minutos."
  { id: 'riesgo', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, 'EN MINUTOS', ptW(32) - 0.05, 0, 300, 120); },
    fn(t, u, s) { ptSunAt(PT_MP); ptTilt(0.5, 0.12, 9); const k = ptE(t, ptK(s, 'misiles') - 0.3, 1.2);
      PT.rockets.forEach((r: any, i: number) => { r.rotation.z = k * (0.32 + (i % 3) * 0.04); r.position.y = 0.3 + k * 0.12 + Math.sin(t * 30 + i) * 0.01 * k; });
      ptCam(t, ptM(7.2, 2.4, 2.6), ptM(5.6, 2.0, 1.2), ptM(2.4, 1.0, -2.4), ptM(1.4, 1.1, -2.6), u, 44); } },
  // 4. "El satélite decía que desde Estados Unidos venía un misil, su orden era clara: informar"
  { id: 'satelite', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, '1 MISIL', ptK(s, 'misil1'), ptK(s, 'orden') - 0.1, 300, 140); ptSignT(w, 'ORDEN: INFORMAR', ptK(s, 'orden'), 0, 300, 100); },
    fn(t, u, s) { ptSpace(); ptSunAt(PT_MP); ptStarsAt(ptM(-2, 2.5, 0), 16, 7, -7); const sat = ptM(-3.6, 5.2, -1.2); PT.sat.visible = true; PT.sat.position.set(...sat); PT.sat.rotation.set(0.25, t * 0.25, 0.1);
      const km = ptK(s, 'misil1'); ptArcsT(t, [km]); ptTilt(0.5, 0.14, 8);
      if (t < km - 0.35) ptCam(t, ptM(-1.2, 4.4, 4.4), ptM(-2.0, 4.9, 3.4), sat, sat, (t - s.t0) / (km - s.t0), 40);
      else ptCam(t, ptM(-6.5, 7.5, 5.5), PT_MAPCAM[0].map((v, i) => v + PT_MP[i]) as Vec3, ptM(-3.2, 2.2, -1.4), PT_MAPCAM[1].map((v, i) => v + PT_MP[i]) as Vec3, (t - km + 0.35) / (s.t1 - km + 0.35), 44); } },
  // 5. "y no era una noche cualquiera. Tres semanas antes su país había derribado un avión de pasajeros, todos esperaban la guerra."
  { id: 'avion', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, '3 SEMANAS ANTES', ptK(s, 'semanas'), ptK(s, 'guerra') - 0.1, 300, 104); },
    fn(t, u, s) { ptNight(); ptSunAt(PT_SN); PT.sunObj.visible = false; PT.moon.visible = true; PT.moon.position.set(...ptS(-3.2, 5.0, -6.9)); ptStarsAt(ptS(0, 2.2, 0), 18, 6, -7.6); ptTilt(0.48, 0.14, 8);
      const kd = ptK(s, 'derribado'), fall = ptE(t, kd, 2.6); const x = p3Lerp(5.5, -0.6, p3Clamp((t - s.t0) / (kd - s.t0))) - fall * 1.6, y = 3.6 - fall * fall * 3.6;
      PT.plane.visible = true; PT.plane.scale.setScalar(1.4); PT.plane.position.set(...ptS(x, y, -2.2)); PT.plane.rotation.set(0, Math.PI, -fall * 0.9 + Math.sin(t * 2) * 0.03 + (t > kd ? Math.sin(t * 9) * 0.06 : 0));
      if (t > kd) { PT.fire.visible = true; PT.fire.position.set(...ptS(x - 0.2, y + 0.1, -2.1)); PT.fire.scale.setScalar(0.9 + 0.25 * Math.sin(t * 23));
        PT.smoke.forEach((b: any, i: number) => { const dt = (t - kd) - i * 0.14; if (dt < 0) return; const tt = p3Clamp((t - kd - i * 0.14) / 2.6); const fx = p3Lerp(5.5, -0.6, p3Clamp((kd - i * 0.14 - s.t0) / (kd - s.t0))) - p3Smooth(tt) * 1.6;
          b.visible = true; b.position.set(...ptS(Math.min(x + 0.3 + i * 0.22, fx + 0.3 + i * 0.2), y + 0.15 + i * 0.12 + dt * 0.08, -2.25)); b.scale.setScalar(0.6 + i * 0.12 + dt * 0.2); }); }
      ptCam(t, ptS(0.6, 2.4, 9.8), ptS(0.4, 2.2, 8.6), ptS(0.6, 2.6, -3), ptS(0.2, 2.2, -3), u, 42); } },
  // 6. "Entonces la pantalla cambió, dos misiles, tres, cuatro, cinco."
  { id: 'cinco', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, '2 MISILES', ptK(s, 'n2'), ptK(s, 'n3') - 0.05, 300, 140); ptSignT(w, '3 MISILES', ptK(s, 'n3'), ptK(s, 'n4') - 0.05, 300, 140); ptSignT(w, '4 MISILES', ptK(s, 'n4'), ptW(80) - 0.05, 300, 140); ptSignT(w, '5 MISILES', ptW(80), 0, 300, 150); },
    fn(t, u, s) { ptSpace(); ptSunAt(PT_MP); ptStarsAt(ptM(-2, 3.5, 0), 18, 7, -8); ptTilt(0.5, 0.12, 8);
      ptArcsT(t, [s.t0 - 2.0, ptK(s, 'n2'), ptK(s, 'n3'), ptK(s, 'n4'), ptW(80)]);
      ptCam(t, ptM(-10.5, 6.5, 4.0), ptM(-9.0, 7.0, 2.6), ptM(0.5, 0.8, -2.4), ptM(0.0, 1.2, -2.2), u, 44, ptShake(t, ptW(80), 0.06)); } },
  // 7. "La computadora marcaba fiabilidad alta, tenía minutos y nadie a quien preguntar."
  { id: 'fiab', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, 'FIABILIDAD: ALTA', s.t0 + 0.15, ptK(s, 'nadie') - 0.1, 300, 100); },
    fn(t, u, s) { ptSunAt(PT_BK); ptDark(1); ptAlarm(t, 1); PT.scrT.paint('launch|5'); ptTilt(0.52, 0.1, 10); const kn = ptK(s, 'nadie');
      const lx = t > kn ? Math.sin((t - kn) * 5) * 0.8 : 0.35; ptAt(PT.soldier, ptB(0, 0, 0.6), -0.2, { t, look: [lx, 0.1], sweat: 1, brow: 0.9, open: t > kn ? 0 : 1, turn: t > kn ? Math.sin((t - kn) * 5) * 0.25 : 0 });
      ptCam(t, ptB(-0.5, 1.52, 3.1), ptB(-0.35, 1.5, 2.35), ptB(0, 1.47, 0.6), ptB(0, 1.45, 0.6), u, 34); } },
  // 8. "Levantó el teléfono y dijo: falsa alarma."
  { id: 'telefono', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, 'FALSA ALARMA', ptK(s, 'falsa') + 0.05, 0, 300, 120); },
    fn(t, u, s) { const kf = ptK(s, 'falsa'); const off = ptE(t, kf, 0.3); ptSunAt(PT_BK); ptDark(1 - off * 0.15); ptAlarm(t, 1 - off); PT.scrT.paint(off > 0.5 ? 'calm|0' : 'launch|5'); ptTilt(0.5, 0.12, 9);
      const up = ptE(t, s.t0 + 0.2, 0.9); ptAt(PT.soldier, ptB(0.2, 0, 0.75), 0.6, { t, look: [0.3, -0.1], brow: 0.4 - off * 0.3, smile: off * 0.3, armR: [1.2 * up, 0.2 * up, 2.0 * up], tilt: 0.1 * up, sweat: 1 - off });
      PT.hs.position.set(-0.45 * up, 0.13 + 0.32 * up, 0.38 * up); PT.hs.rotation.set(0, -0.6 * up, 1.25 * up);
      ptCam(t, ptB(2.1, 1.85, 3.7), ptB(1.6, 1.7, 3.0), ptB(0.5, 1.35, 0.4), ptB(0.4, 1.45, 0.5), u, 38); } },
  // 9. "Pasaron los minutos, no cayó nada. ¿Se acabó?"
  { id: 'espera', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, '¿SE ACABÓ?', ptK(s, 'acabo'), 0, 300, 130); },
    fn(t, u, s) { ptSunAt(PT_BK); ptDark(0.85); PT.scrT.paint('calm|0'); ptTilt(0.46, 0.14, 8); ptClockAt(0.1 + u * 3.2);
      ptAt(PT.soldier, ptB(-1.4, 0, 0.3), Math.PI - 0.35, { t, look: [-0.2, 0.5], brow: 0.3, nod: -0.1 });
      ptCam(t, ptB(1.4, 2.0, 4.8), ptB(1.0, 2.1, 4.2), ptB(-1.8, 1.9, -1.3), ptB(-2.0, 2.2, -1.5), u, 44); } },
  // 10. "No, en lugar de una medalla lo regañaron por no anotar bien su guardia y nadie supo de él en 15 años."
  { id: 'regano', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, '15 AÑOS EN SECRETO', ptK(s, 'quince'), 0, 300, 92); },
    fn(t, u, s) { ptSunAt([0, 0, 0]); ptTilt(0.5, 0.13, 8); const km = ptK(s, 'medalla'), kr = ptK(s, 'regano');
      PT.desk.visible = true; PT.desk.position.set(0.6, 0.45, -0.9); PT.book.visible = true; PT.book.position.set(0.55, 0.915, -0.8); PT.bookT.paint(String(Math.round(ptE(t, kr + 0.15, 0.3) * 10) / 10));
      const point = ptE(t, kr - 0.15, 0.25); ptAt(PT.boss, [0.6, 0, -1.9], 0, { t, look: [0, -0.2], brow: -0.9, open: t > kr && t < kr + 1.4 ? 1 : 0, armR: [1.3 * point, 0.1, 0.2 * point], nod: 0.08 });
      ptAt(PT.soldier, [0.1, 0, 0.6], Math.PI - 0.15, { t, look: [0, -0.5], nod: 0.22 * ptE(t, kr, 0.4), brow: 0.6 });
      const mk = ptE(t, km - 0.1, 0.35), md = ptE(t, kr, 0.7); if (mk > 0 && md < 1) { PT.medal.visible = true; PT.medal.position.set(0.1, 2.4 - md * 2.2 + Math.sin(t * 3) * 0.03 * (1 - md), 0.75); PT.medal.rotation.set(0, t * 2, md * 2.5); PT.medal.scale.setScalar(mk); }
      ptCam(t, [1.0, 2.0, 3.2], [0.85, 1.85, 2.6], [0.45, 1.35, -1.2], [0.5, 1.4, -1.5], u, 40); } },
  // 11. "¿Por qué no avisó? Porque pensó: si de verdad nos atacaran no mandarían cinco misiles, mandarían cientos. Y tenía razón."
  { id: 'porque', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, '¿SOLO 5?', ptK(s, 'cinco'), ptK(s, 'cientos') - 0.05, 300, 140); ptSignT(w, 'CIENTOS', ptK(s, 'cientos'), ptK(s, 'razon') - 0.05, 300, 150); },
    fn(t, u, s) { ptSpace(); ptSunAt(PT_MP); ptStarsAt(ptM(-2, 3.5, 0), 18, 7, -8); ptTilt(0.5, 0.12, 8); const kc = ptK(s, 'cientos'), kr = ptK(s, 'razon');
      if (t < kr) { ptArcsT(t, [s.t0 - 3, s.t0 - 3, s.t0 - 3, s.t0 - 3, s.t0 - 3]); ptArcsMany(ptE(t, kc - 0.1, 0.9)); }
      ptCam(t, ptM(-9.5, 9.0, 6.5), ptM(-7.0, 10.5, 5.0), ptM(0, 0.4, -1.8), ptM(0, 0.2, -1.6), u, 46, ptShake(t, kr, 0.05)); } },
  // 12. "Aquellos misiles eran el sol reflejado en unas nubes."
  { id: 'sol', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, 'EL SOL EN LAS NUBES', ptK(s, 'sol') + 0.1, 0, 300, 96); },
    fn(t, u, s) { const sc = PT.st.scene; sc.background.set('#9fd0f0'); sc.fog.color.set('#bfe0f4'); sc.fog.near = 40; sc.fog.far = 120; ptSunAt(PT_SN); ptTilt(0.5, 0.13, 9);
      const ks = ptK(s, 'sol'), rise = ptE(t, ks - 0.5, 1.2); PT.sunObj.position.set(...ptS(1.5, 0.6 + rise * 3.0, -7)); PT.sunObj.rotation.z = t * 0.15;
      const g = ptE(t, ptW(157), 0.4); PT.glints.forEach((h: any, i: number) => { const c = PT.snClouds[i % 4]; h.visible = g > 0; h.position.set(c.position.x + (i % 2 ? 0.5 : -0.4), c.position.y + 0.55, c.position.z + 0.2); h.scale.setScalar(g * (1.0 + 0.3 * Math.sin(t * 6 + i))); });
      PT.sat.visible = true; PT.sat.position.set(...ptS(-3.0, 7.0, -3.5)); PT.sat.rotation.set(0.4, 0.6, 0.2); PT.sat.scale.setScalar(0.7);
      if (g > 0) { const a = new THREE.Vector3(...ptS(-3.0, 6.5, -3.5)), b = new THREE.Vector3(PT.snClouds[0].position.x - 0.4, PT.snClouds[0].position.y + 0.55, PT.snClouds[0].position.z + 0.2); PT.sight.visible = true; PT.sight.position.copy(a.clone().lerp(b, 0.5)); PT.sight.scale.set(1, a.distanceTo(b) * g, 1); PT.sight.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
      ptCam(t, ptS(0.2, 1.5, 10.0), ptS(0.0, 1.9, 10.6), ptS(0.4, 2.6, -3), ptS(-0.4, 3.4, -3.4), u, 42); } },
  // 13. "Se llamaba Stanislav Petrov y aquella noche sonó una sirena."
  { id: 'final', html(w, s) { ptCaps(w, s.t0, s.t1); ptSignT(w, 'STANISLAV PETROV', ptK(s, 'nombre') + 0.1, ptK(s, 'sirena') - 0.1, 270, 104); ptSignT(w, '1983', ptK(s, 'nombre') + 0.4, ptK(s, 'sirena') - 0.1, 400, 110); },
    fn(t, u, s) { PT.sat.scale.setScalar(1); const kz = ptK(s, 'sirena'); const al = ptE(t, kz, 0.2); ptSunAt(PT_BK); ptDark(0.85 + al * 0.15); ptAlarm(t, al); PT.scrT.paint(al > 0.3 ? 'launch|1' : 'calm|0'); ptTilt(0.52, 0.11, 9);
      ptAt(PT.soldier, ptB(0, 0, 0.6), -0.2, { t, look: [0.15, 0.05], smile: 0.6 * (1 - al), brow: 0.2 + al * 0.6, open: al > 0.5 ? 1 : 0 });
      ptCam(t, ptB(-0.3, 1.56, 3.3), ptB(-0.35, 1.5, 2.5), ptB(0, 1.47, 0.6), ptB(0, 1.45, 0.6), u, 36, ptShake(t, kz, 0.05)); } },
]);
