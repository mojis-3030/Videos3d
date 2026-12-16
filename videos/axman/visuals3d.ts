// Scenes of "El Hombre del Hacha": each one only assembles the world (world3d.ts). Every shot moves the camera.

// ---- HTML on top of the 3D
const axEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const axPill = (bg: string, fg: string, txt: string, size = 96, font = AX_FONT) => `<div style="font:900 ${size}px/1 ${font};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.5);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const axBox = (w: World, top: number, inner: string) => axEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0`, inner);
const axTag = (w: World, txt: string, at: number, top = 1080, bg = '#f2c14e', fg = '#141210', until = 0, size = 84, rot = -2) => {
  const b = axBox(w, top, axPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const axStamp = (w: World, txt: string, at: number, top = 1040, col = '#d9262f', size = 104, until = 0) => {
  const b = axEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 ${AX_FONT};letter-spacing:3px;color:${col};border:10px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(12,10,8,0.6);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -7, duration: 0.17, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
// a big serif date / word, like a documentary card
const axCard = (w: World, big: string, small: string, at: number, top = 620, until = 0) => {
  const b = axEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;color:#f4e6c4;text-shadow:0 6px 30px rgba(0,0,0,0.9)`,
    `<div style="font:900 190px/1 ${AX_SERIF};letter-spacing:4px">${big}</div><div style="font:800 46px/1.2 ${AX_FONT};letter-spacing:10px;color:#f2c14e;margin-top:10px">${small}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.25, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'power3.out' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.3 }, until);
};
const axFlash = (w: World, at: number, op = 0.6, col = '#ffffff') => {
  const f = axEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.4 }, at + 0.04);
};
const axBlack = (w: World, a: number, b: number, op = 1) => { const f = axEl(w, 'position:absolute;inset:0;background:#000;opacity:0'); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: b - a, ease: 'power1.in' }, a); return f; };
const axBigLabel = () => { if (document.getElementById('ax-style')) return; const st = document.createElement('style'); st.id = 'ax-style';
  st.textContent = `.label { font-size: 34px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(12,10,8,0.75) !important; color: #f2c14e !important; border: 3px solid #f2c14e; letter-spacing: 6px !important; font-family: ${AX_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.9); } .ax-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 66px/1.12 ${AX_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .ax-cap span { display:inline-block; margin: 0 9px; }
  .ax-cap .num { color:#f2c14e }`; document.head.appendChild(st); };
// subtitles: the scene's words in chunks of up to 3 (breaking at punctuation); the word being said lights up
const AX_HOT = /^(jazz|carta|hacha|asesino|música|musica|miedo|injusticia|nadie|nunca|identidad|confesión|broma|libertad|perdonar|rosie|cortimiglia)$/i;
const axCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  axBigLabel(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = axEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]/g, ''), num = /\d/.test(clean); return `<span class="${num ? 'num' : ''}${AX_HOT.test(clean) ? ' num' : ''}">${x.w.replace(/^¿/, '¿')}</span>`; }).join(' ')); e.className = 'ax-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); });
};
const axK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const axSc = (id: string) => (SCENES.scenes as Scene[]).find((x) => x.id === id)!;
const axE = (t: number, t0: number, d = 0.5) => p3Ramp(t, t0, t0 + d);
const axCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38) => axLook(axMix(a, b, p3Smooth(u)), axMix(ta, tb, p3Smooth(u)), fov, t);
const axGray = (k: number) => (AX.st.grade.uniforms.uGray.value = k);
// the street at night: lamps lit, fog, a little drizzle, the lamp lights near the camera
const axNight = (t: number, z = -10, fog = 1, rain = 0.5) => { axFogAt(t, z, fog); axRain(t, [0, 0, z + 12], rain); };

const AX_SHOTS = [
  // 1 — the hook: a family at the lit window; at "desconocido" the camera pans to the end of the street where a figure appears
  { id: 'q1', html(w: World, s: Scene) { axCaptions(w, s);
      const b = axBox(w, 1060, axPill('#f2c14e', '#141210', '¿JAZZ PARA SOBREVIVIR?', 76) + axPill('#d9262f', '#ffffff', 'CASO REAL · 1919', 60));
      w.tl.fromTo(b, { scale: 1.25, opacity: 1, rotation: -5 }, { scale: 1, opacity: 1, rotation: -2, duration: 0.22, ease: 'back.out(1.8)' }, 0); w.tl.to(b, { opacity: 0, y: -40, duration: 0.3 }, axK(s, 'desconocido') - 0.1); },
    fn(t: number, u: number, s: Scene) { const kd = axK(s, 'desconocido'), pan = axE(t, kd - 0.25, 0.7); axHome(t); axNight(t, -14, 1, 0.6);
      axKillerAt(t, [0.6, 0, -30 + 2 * p3Ramp(t, kd, s.t1)], axE(t, kd, 0.6), 0.4, 0);
      axLook([-0.6 + 0.6 * u, 2.3, 15 - 2.5 * u], axMix([-6.2, 2.0, 6.5], [0.4, 1.6, -30], pan), p3Lerp(36, 26, pan), t); } },
  // 2 — the gramophone: the needle drops at "poniendo", the record spins; behind the window, the dark street
  { id: 'q2', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { const kp = axK(s, 'poniendo'), play = axE(t, kp, 0.35); AX.gram.pose(t - kp, play); AX.clock.pose(t, '11:58');
      axAt(AX.fam[1], axRm(1.0, 0, -1.9), -0.7, { aL: [p3Lerp(0.2, 0.9, axE(t, kp - 0.8, 0.6)) * (1 - axE(t, kp + 0.4, 0.5)), 0.2, 0.9], head: [0.25, 0] });
      axAt(AX.rmKiller, axRm(2.25, 1.25, -2.92), 0); axNotes(t, axRm(-0.45, 1.3, -1.2), axE(t, axK(s, 'musica'), 0.5), 1.4);
      axCam(t, axRm(0.9, 1.35, 1.0), axRm(1.6, 1.7, 2.4), axRm(-0.5, 1.15, -1.2), axRm(0.4, 1.6, -2.2), u, 40); } },
  // 3 — March 1919: a crane up over the foggy street
  { id: 'marzo', html(w: World, s: Scene) { axCaptions(w, s); axCard(w, '1919', 'NUEVA ORLEANS', axK(s, 'n1919') - 0.15, 600); },
    fn(t: number, u: number, s: Scene) { axNight(t, -18, 1.1, 0.4); axCam(t, [1.5, 2.2, 8], [0.5, 11, 14], [0, 2, -20], [0, 1, -30], u, 42); } },
  // 4 — a letter arrives at a newsroom: the envelope drops on the desk under the lamp
  { id: 'carta', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { const kc = axK(s, 'carta'), f = p3Clamp((t - (kc - 0.6)) / 0.6);
      axFlat(AX.env, axNr(-0.35, 1.01, -2.3), -0.25 + 0.3 * (1 - f), (1 - f * f) * 1.4); AX.env.rotation.x = -Math.PI / 2 + (1 - f) * 0.8;
      axAt(AX.journos[0], axNr(0.9, 0, -3.5), -0.5, { head: [0.3, -0.3 * axE(t, kc, 0.4)], aR: [0.3, 0, 0.5] }); axAt(AX.journos[1], axNr(-4.6, 0, 0.4), 2.6, { t, walk: 0 });
      axCam(t, axNr(1.8, 2.6, 2.0), axNr(0.4, 1.9, -0.6), axNr(-0.2, 1.2, -2.3), axNr(-0.35, 1.0, -2.3), u, 40); } },
  // 5 — the letter: it unfolds and the camera slides to the signature "The Axeman"
  { id: 'autor', html(w: World, s: Scene) { axCaptions(w, s); axStamp(w, 'EL HOMBRE DEL HACHA', axK(s, 'hombre'), 1060, '#d9262f', 78); },
    fn(t: number, u: number, s: Scene) { axFlat(AX.letter, axNr(-0.3, 1.01, -2.4), 0.04); AX.letter.scale.set(1, p3Lerp(0.3, 1, axE(t, s.t0, 0.5)), 1); axFlat(AX.env, axNr(0.5, 1.012, -1.9), -0.6);
      axOp(AX.letterGlow, 0.3); AX.letterGlow.position.set(...axNr(-0.3, 1.2, -2.0));
      axCam(t, axNr(-0.3, 1.9, -2.55), axNr(-0.15, 1.65, -1.95), axNr(-0.3, 1.0, -2.75), axNr(-0.2, 1.0, -1.95), u, 36); } },
  // 6 — fear among families, Italian grocers: shuttered shops, a silhouette crossing in the fog, neighbors at the door
  { id: 'miedo', html(w: World, s: Scene) { axCaptions(w, s); axTag(w, 'COMERCIANTES ITALIANOS', axK(s, 'italianos'), 1080, '#1f3a2a', '#f4e6c4', 0, 64); },
    fn(t: number, u: number, s: Scene) { axNight(t, -16, 1, 0.5); axKillerAt(t, [p3Lerp(-3, 4, u), 0, -24], 1, 1, Math.PI / 2);
      axAt(AX.crowd[0], [-5.6, 0.62, -12.6], Math.PI / 2, { head: [0, 0.6] }); axAt(AX.crowd[1], [-5.6, 0.62, -13.4], Math.PI / 2, { head: [0, 0.5], aL: [0.4, 0.2, 1.2] });
      axAt(AX.police[0], [3.2, 0.16, -8 - 3 * u], Math.PI, { t, walk: 1 });
      axCam(t, [2.6, 3.4, -4], [1.2, 2.2, -7], [-5, 4.0, -14], [-2, 1.6, -18], u, 40); } },
  // 7 — since May 1918: the investigation table, the calendar, two 1918 newspapers
  { id: 'mayo', html(w: World, s: Scene) { axCaptions(w, s); axCard(w, 'MAYO', '1918', axK(s, 'mayo') - 0.1, 560); },
    fn(t: number, u: number, s: Scene) { axInvLamp(1); AX.cal.visible = true; AX.cal.position.set(...axIn(0.9, 1.06, 0.3)); AX.cal.rotation.set(-Math.PI / 2, 0, 0.15); AX.calTex.paint('MAYO|1918');
      axFlat(AX.paper18, axIn(-0.6, 1.05, 0.1), 0.2); axFlat(AX.paper18b, axIn(0.2, 1.055, -0.3), -0.25, 0.004);
      axCam(t, axIn(0.6, 3.4, 1.6), axIn(0.1, 2.7, 1.1), axIn(0, 1.0, 0), axIn(0.3, 1.0, 0.1), u, 40); } },
  // 8 — at least six dead: a 1918 map with red pins, one by one
  { id: 'seis', html(w: World, s: Scene) { axCaptions(w, s); axStamp(w, 'AL MENOS 6 MUERTOS', axK(s, 'seis') + 0.1, 1060, '#d9262f', 76); },
    fn(t: number, u: number, s: Scene) { axInvLamp(1); axFlat(AX.map, axIn(0, 1.05, 0), 0.05); const ka = axK(s, 'ataques'), ks = axK(s, 'seis');
      const P: number[][] = [[-0.55, -0.5], [0.15, -0.35], [0.6, 0.05], [-0.3, 0.2], [0.35, 0.55], [-0.65, 0.5]];
      AX.mapPins.forEach((p: any, i: number) => { const ti = p3Lerp(ka, ks, i / 5), k = t < ti ? 0 : p3Spring(t, ti, 300, 14); p.visible = k > 0.01; p.position.set(...axIn(P[i][0], 1.06 + 0.3 * (1 - p3Clamp(k)), P[i][1])); p.scale.setScalar(Math.max(0.01, k) * 1.4);
        const g = AX.pinGlow[i]; axOp(g, 0.8 * p3Clamp(k)); g.position.set(...axIn(P[i][0], 1.2, P[i][1])); });
      axCam(t, axIn(0.2, 3.6, 1.6), axIn(0, 2.9, 1.2), axIn(0, 1.0, 0.05), axIn(0, 1.0, 0.05), u, 40); } },
  // 9 — he entered homes and vanished: the silhouette walks down the street and dissolves in the fog
  { id: 'entraba', html(w: World, s: Scene) { axCaptions(w, s); axTag(w, 'NADIE LO IDENTIFICÓ', axK(s, 'desaparecia') + 0.8, 1080, '#141210', '#f4e6c4', 0, 66); },
    fn(t: number, u: number, s: Scene) { const kd = axK(s, 'desaparecia'); axNight(t, -6, 1.3, 0.6); const z = p3Lerp(-12, -18, u);
      axKillerAt(t, [-2.2 + u * 1.2, 0, z], 1 - axE(t, kd, 1.2), 1, Math.PI + 0.2); AX.killer.traverse((c: any) => { if (c.isMesh) c.material.transparent = false; });
      axCam(t, [0.8, 0.6, -3], [0.2, 0.9, -5.5], [-1.6, 1.6, -14], [-1.2, 1.7, -19], u, 36); } },
  // 10 — another detail: not every attack could be tied to the same man (files, a magnifier, "?")
  { id: 'detalle1', html(w: World, s: Scene) { axCaptions(w, s); axTag(w, '¿EL MISMO HOMBRE?', axK(s, 'certeza') + 0.1, 1080, '#f2c14e', '#141210', 0, 76); },
    fn(t: number, u: number, s: Scene) { axInvLamp(1); axDocsSpread(t, axIn(0, 1.05, 0), p3Clamp(u * 1.4), 24, 1.3); axFlat(AX.paper18, axIn(-0.7, 1.09, 0.35), 0.4, 0.02); axFlat(AX.paper18b, axIn(0.75, 1.09, 0.25), -0.3, 0.02);
      AX.mag.visible = true; AX.mag.position.set(...axIn(-0.4 + 0.9 * p3Smooth(u), 1.25, 0.1 + 0.2 * Math.sin(u * 3))); AX.mag.rotation.set(-Math.PI / 2 + 0.2, 0, 0.5);
      const kc = axK(s, 'certeza'); axQ(t, 0, axIn(0.6, 1.7, 0.1), axE(t, kc, 0.3)); axQ(t, 1, axIn(-0.5, 1.8, -0.1), axE(t, kc + 0.2, 0.3), 0.4);
      axCam(t, axIn(0.4, 2.4, 2.2), axIn(-0.2, 2.0, 1.5), axIn(0, 1.05, 0), axIn(0.1, 1.1, 0), u, 40); } },
  // 11 — a condition nobody imagined: the dark newsroom, only the letter glows
  { id: 'condicion', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { const kc = axK(s, 'condicion'); AX.nLights.forEach((l: THREE.PointLight) => (l.intensity = 12 * (1 - 0.85 * axE(t, kc - 0.6, 0.5)))); axFlat(AX.letter, axNr(-0.3, 1.01, -2.4), 0.04);
      axOp(AX.letterGlow, 0.25 + 0.55 * axE(t, kc - 0.3, 0.5)); AX.letterGlow.position.set(...axNr(-0.3, 1.15, -2.4)); AX.letterGlow.scale.setScalar(2.2);
      axCam(t, axNr(2.6, 2.2, 1.4), axNr(0.6, 1.7, -0.9), axNr(-0.3, 1.0, -2.4), axNr(-0.3, 1.0, -2.4), u, 40); },
    after(t: number) { AX.nLights.forEach((l: THREE.PointLight) => (l.intensity = 12)); } },
  // 12 — March 16, the Times-Picayune prints it: the press spins, papers fly, one spins into camera
  { id: 'picayune', html(w: World, s: Scene) { axCaptions(w, s); axCard(w, '16 MARZO', 'THE TIMES-PICAYUNE', axK(s, 'n16') - 0.1, 560, axK(s, 'carta') - 0.4); },
    fn(t: number, u: number, s: Scene) { const kc = axK(s, 'carta'); AX.rollers.forEach((r: any, i: number) => (r.rotation.x = t * 6 * (i ? -1 : 1))); axFly(t, axNr(7, 0, -2.2), s.t0, 5, 60);
      const sp = p3Clamp((t - kc + 1.2) / 1.6), P = axMix(axNr(7, 2.4, -2), axNr(2.2, 2.2, 1.8), p3Smooth(sp)); AX.paper.visible = true; AX.paper.position.set(...P); AX.paper.rotation.set(0, (1 - p3Smooth(sp)) * Math.PI * 6, (1 - sp) * 0.6);
      axCam(t, axNr(3.2, 2.6, 6.5), axNr(2.2, 2.2, 4.6), axNr(6, 1.6, -2), axNr(2.2, 2.2, 1.8), p3Ramp(t, kc - 1.4, kc + 0.6), 40); } },
  // 13 — 12:15 on the night of March 19: across the letter's lines, then the clock
  { id: 'hora', html(w: World, s: Scene) { axCaptions(w, s); axCard(w, '12:15', 'MADRUGADA', axK(s, 'n12') + 0.05, 560, axK(s, 'n19') - 0.2); axTag(w, '19 DE MARZO · SAN JOSÉ', axK(s, 'n19'), 1060, '#f2c14e', '#141210', 0, 66); },
    fn(t: number, u: number, s: Scene) { const k12 = axK(s, 'n12'); AX.clock.pose(t, t < k12 ? '12:05' : '12:15');
      if (t < k12 - 0.1) { axFlat(AX.letter, axNr(-0.3, 1.01, -2.4), 0.04); const v = p3Clamp((t - s.t0) / (k12 - s.t0)); axLook(axNr(-0.55 + 0.35 * v, 1.55, -2.75 + 0.3 * v), axNr(-0.3 + 0.1 * v, 1.0, -2.6 + 0.3 * v), 34, t); }
      else { const v = p3Clamp((t - k12) / (s.t1 - k12)); axLook(axRm(-3.6 + 0.1 * v, 1.75, -1.4 - 0.5 * v), axRm(-3.6, 1.62, -2.55), p3Lerp(30, 24, v), t); } } },
  // 14 — "he promised to spare any house where jazz was playing": the line, a flash, a trumpet bell
  { id: 'perdonar', html(w: World, s: Scene) { axCaptions(w, s); axFlash(w, axK(s, 'jazz') - 0.05, 0.85, '#ffe3a8'); axCard(w, 'JAZZ', 'PERDONARÍA ESA CASA', axK(s, 'jazz') + 0.05, 600); },
    fn(t: number, u: number, s: Scene) { const kj = axK(s, 'jazz');
      if (t < kj) { axFlat(AX.letter, axNr(-0.3, 1.01, -2.4), 0.04); axOp(AX.letterGlow, 0.35); AX.letterGlow.position.set(...axNr(-0.3, 1.15, -2.1)); const v = p3Clamp((t - s.t0) / (kj - s.t0));
        axLook(axNr(-0.4, 1.62 - 0.12 * v, -1.95 + 0.05 * v), axNr(-0.38, 1.0, -2.2 + 0.04 * v), 32, t); }
      else { const v = p3Clamp((t - kj) / (s.t1 - kj)); axNotes(t, axJz(-0.6, 1.8, -2.4), 1, 2); axLook(axJz(-0.2 - 0.4 * v, 2.2, -1.2 + 1.5 * v), axJz(-0.6, 2.25, -2.7), 34, t); } } },
  // 15 — yes, jazz: a band in full swing; crane over the dance floor
  { id: 'sijazz', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { axDance(t, 8); axNotes(t, axJz(0, 1.5, -3), 1, 6); axCam(t, axJz(3, 5, 8), axJz(-1.5, 2.6, 5), axJz(0, 1.5, -2), axJz(-0.5, 1.8, -3.2), u, 42); } },
  // 16 — would you play music if a killer could be listening from the street? (over the silhouette's shoulder, the lit window)
  { id: 'tu', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { axHome(t); axNight(t, -4, 0.8, 0.5); axNotes(t, axAdd(AX_HOME, 0.9, 2.0, 0), axE(t, s.t0 + 0.6, 0.6), 1.2);
      axKillerAt(t, [-1.0, 0, 9.4], 1, 0, -Math.PI / 2 - 0.35); AX.killer.head.rotation.set(0, 0, 0);
      axCam(t, [2.6, 1.75, 12.4], [1.6, 1.8, 11.2], [-4.5, 2.1, 6.8], [-5.6, 2.2, 6.6], u, 34); } },
  // 17 — the news spread, cafés and salons filled: papers through the street, people walking to the music
  { id: 'noticia', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { axNight(t, -14, 0.7, 0.3); axFly(t, [0, -0.6, -6], s.t0 - 0.3, 6, 50);
      for (let i = 0; i < 8; i++) axAt(AX.crowd[i], [-3 + (i % 4) * 2 + Math.sin(i) * 0.4, 0, -4 - Math.floor(i / 4) * 3 - (t - s.t0) * 1.3], Math.PI, { t: t + i * 0.3, walk: 1, head: [0, 0.2 * Math.sin(i)] });
      AX.winLit.forEach((w2: any, i: number) => (w2.glass.material.emissiveIntensity = (i % 3 !== 2) ? 1.4 : 0));
      axCam(t, [1.4, 1.3, 4], [0.6, 2.4, 2.5], [0, 1.5, -14], [0, 1.7, -16], u, 40); } },
  // 18 — parties, music in their homes: the street's windows light up one by one, notes rise
  { id: 'fiestas', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { axNight(t, -18, 0.6, 0.2); const kf = axK(s, 'fiestas');
      AX.winLit.forEach((w2: any, i: number) => { const ti = kf - 0.8 + i * 0.09; w2.glass.material.emissiveIntensity = t > ti ? 1.6 : 0.0; });
      axNotes(t, [0, 3, -14], axE(t, kf, 0.6), 12); axCam(t, [0, 6, 10], [0, 10, 6], [0, 2, -16], [0, 1.2, -26], u, 42); } },
  // 19 — that night, no attack: the packed salon goes on
  { id: 'ninguno', html(w: World, s: Scene) { axCaptions(w, s); axStamp(w, 'NINGÚN ATAQUE', axK(s, 'ningun') + 0.1, 1040, '#2f9e5b', 96); },
    fn(t: number, u: number, s: Scene) { axDance(t, 12); axNotes(t, axJz(0, 1.8, -2), 1, 7); axCam(t, axJz(-4, 4.2, 9.5), axJz(3, 4.6, 9.5), axJz(0, 1.4, -2), axJz(0, 1.5, -2.5), u, 40); } },
  // 20 — the detail that changes the story: blackout, then one lamp over the investigation table
  { id: 'giro', html(w: World, s: Scene) { axCaptions(w, s); const kd = axK(s, 'detalle'); const f = axEl(w, 'position:absolute;inset:0;background:#000;opacity:1'); w.tl.set(f, { opacity: 1 }, s.t0); w.tl.to(f, { opacity: 0, duration: 0.25 }, kd); },
    fn(t: number, u: number, s: Scene) { const kd = axK(s, 'detalle'); axInvLamp(axE(t, kd, 0.12) * (0.85 + 0.15 * Math.sin(t * 40) * (1 - axE(t, kd + 0.3, 0.3))));
      axFlat(AX.letter, axIn(0, 1.05, 0.1), 0.06); axCam(t, axIn(0.5, 2.6, 2.0), axIn(0.2, 2.0, 1.3), axIn(0, 1.05, 0.1), axIn(0, 1.05, 0.1), p3Ramp(t, kd, s.t1), 40); } },
  // 21 — nobody proved the letter was the real killer's: close on the signature, stamp
  { id: 'nadie', html(w: World, s: Scene) { axCaptions(w, s); axStamp(w, 'NO DEMOSTRADO', axK(s, 'verdadero') + 0.15, 1040, '#d9262f', 96); },
    fn(t: number, u: number, s: Scene) { axInvLamp(1); axFlat(AX.letter, axIn(0, 1.05, 0.1), 0.06); axFlat(AX.env, axIn(0.7, 1.052, 0.5), -0.4);
      axCam(t, axIn(0.05, 1.9, -0.2), axIn(0.15, 1.5, 0.75), axIn(0.0, 1.05, -0.15), axIn(0.1, 1.05, 0.55), u, 34); } },
  // 22 — a confession? a sick joke? (question marks rise over the letter)
  { id: 'confesion', html(w: World, s: Scene) { axCaptions(w, s); axTag(w, '¿CONFESIÓN?', axK(s, 'confesion'), 640, '#f2c14e', '#141210', 0, 86, -3); axTag(w, '¿BROMA MACABRA?', axK(s, 'broma'), 790, '#d9262f', '#ffffff', 0, 80, 2); },
    fn(t: number, u: number, s: Scene) { axInvLamp(1); axFlat(AX.letter, axIn(0, 1.05, 0.1), 0.06); axQ(t, 0, axIn(-0.5, 1.6, 0.1), axE(t, axK(s, 'confesion'), 0.3)); axQ(t, 1, axIn(0.55, 1.7, 0.0), axE(t, axK(s, 'broma'), 0.3));
      axCam(t, axIn(-0.6, 2.4, 2.0), axIn(0.6, 2.3, 1.8), axIn(0, 1.2, 0.1), axIn(0, 1.2, 0.1), u, 40); } },
  // 23 — or someone was exploiting a whole city's terror: an anonymous black hand writes
  { id: 'aprovechando', html(w: World, s: Scene) { axCaptions(w, s); axTag(w, '¿ALGUIEN MÁS?', axK(s, 'terror'), 1060, '#141210', '#f4e6c4', 0, 76); },
    fn(t: number, u: number, s: Scene) { axInvLamp(0.7); axFlat(AX.letter, axIn(0, 1.05, 0.1), 0.06); const hx = -0.2 + 0.3 * axFr((t - s.t0) * 0.6), hz = 0.1 + 0.25 * Math.floor((t - s.t0) * 0.6) / 3;
      AX.hand.visible = true; AX.hand.position.set(...axIn(hx + 0.08, 1.12, hz + 0.05)); AX.hand.rotation.set(0, -0.5, 0); AX.pen.visible = true; AX.pen.position.set(...axIn(hx, 1.16 + 0.01 * Math.sin(t * 30), hz)); AX.pen.rotation.set(0.5, 0, -0.4);
      axQ(t, 2, axIn(0.6, 1.7, -0.2), axE(t, axK(s, 'terror'), 0.3)); axCam(t, axIn(0.6, 1.8, 1.4), axIn(0.3, 1.6, 0.9), axIn(0, 1.08, 0.15), axIn(0, 1.08, 0.2), u, 36); } },
  // 24 — and the fear caused another injustice: the courtroom, the gavel strikes
  { id: 'injusticia', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { const ki = axK(s, 'injusticia'); axGray(0.55); axAt(AX.judge, axCt(0, 1.45, -5.1), 0, { sit: 1, aR: [1.0 + 0.6 * Math.max(0, Math.sin((t - ki + 0.4) * 9)) * (t > ki - 0.4 && t < ki + 0.2 ? 1 : 0), 0, 0.5] });
      AX.gavel.visible = true; AX.gavel.position.set(...axCt(0.8, 2.32, -4.3)); AX.gavel.pose(t > ki - 0.25 && t < ki ? -0.9 * (1 - (ki - t) / 0.25) : (t >= ki && t < ki + 0.15 ? -0.9 : -0.3));
      AX.defs.forEach((d: any, i: number) => axAt(d, axCt(1.6 + i * 1.2, 0, 0.1), Math.PI, { sit: 1 }));
      axCam(t, axCt(0.5, 2.9, 10), axCt(0.3, 2.9, 3.2), axCt(0, 2.5, -4.6), axCt(0.4, 2.6, -4.6), p3Ramp(t, s.t0, ki), 42); } },
  // 25 — the Cortimiglia case: the file and a candle, nothing graphic
  { id: 'cortimiglia', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { axGray(0.45); AX.cFiles.forEach((f: any, i: number) => axFlat(f, axCt(1.4 + i * 0.85, 1.0, -0.8), (i - 1) * 0.12, i * 0.002)); AX.cFiles[1].visible = AX.cFiles[2].visible = false;
      AX.candle.visible = true; AX.candle.position.set(...axCt(2.35, 1.0, -1.15)); axOp(AX.candleGlow, 0.7 + 0.1 * Math.sin(t * 13)); AX.candleGlow.position.set(...axCt(2.35, 1.26, -1.15));
      axCam(t, axCt(1.4, 2.2, 0.3), axCt(1.4, 1.75, -0.1), axCt(1.4, 1.0, -0.8), axCt(1.6, 1.05, -0.9), u, 36); } },
  // 26 — two neighbors were accused: two men at the defense table under a hard light
  { id: 'acusados', html(w: World, s: Scene) { axCaptions(w, s); axStamp(w, 'ACUSADOS', axK(s, 'acusados'), 1040, '#d9262f', 96); },
    fn(t: number, u: number, s: Scene) { axGray(0.5); AX.defs.forEach((d: any, i: number) => axAt(d, axCt(1.6 + i * 1.2, 0, 0.1), Math.PI, { sit: 1, head: [0.25, 0], aR: [0.6, 0, 0.9], aL: [0.6, 0, 0.9] }));
      AX.key.intensity = 35; AX.key.position.set(...axCt(2.2, 5, -1)); AX.key.target.position.set(...axCt(2.2, 1, 0.1));
      axCam(t, axCt(5.4, 2.3, -2.9), axCt(4.9, 2.1, -2.3), axCt(2.2, 1.2, 0.1), axCt(2.2, 1.25, 0.1), u, 40); } },
  // 27 — Rosie Cortimiglia first said she couldn't identify the attacker
  { id: 'rosie', html(w: World, s: Scene) { axCaptions(w, s); axTag(w, 'NO PODÍA IDENTIFICARLO', axK(s, 'identificar') + 0.2, 1060, '#f2c14e', '#141210', 0, 64); },
    fn(t: number, u: number, s: Scene) { axGray(0.45); axAt(AX.rosie, axCt(-3.8, 0, -3.35), 0.35, { head: [0.15, -0.2 * Math.sin(t * 0.8)], aL: [0.3, 0.1, 1.1], aR: [0.3, -0.1, 1.1] });
      axAt(AX.judge, axCt(0, 1.45, -5.1), 0.4, { sit: 1, aR: [1.0, 0, 0.5] });
      axCam(t, axCt(-1.6, 2.1, 1.6), axCt(-2.4, 2.0, 0.4), axCt(-3.8, 1.6, -3.35), axCt(-3.8, 1.65, -3.35), u, 40); } },
  // 28 — then she pointed at her neighbors
  { id: 'senalo', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { axGray(0.5); const ks = axK(s, 'senalo'), up = axE(t, ks - 0.2, 0.35);
      axAt(AX.rosie, axCt(-3.8, 0, -3.35), 0.35 + 0.5 * up, { aR: [1.45 * up, -0.2 * up, 0.1], head: [0, 0.2 * up] }); AX.defs.forEach((d: any, i: number) => axAt(d, axCt(1.6 + i * 1.2, 0, 0.1), Math.PI - 0.6, { sit: 1 }));
      axCam(t, axCt(-5.0, 2.1, -4.6), axCt(-4.7, 2.0, -4.9), axCt(0.5, 1.4, -0.4), axCt(1.8, 1.2, 0.1), u, 40); } },
  // 29 — later she recanted and said she had been pressured: the statement, stamped
  { id: 'retracto', html(w: World, s: Scene) { axCaptions(w, s); axTag(w, 'LA HABÍAN PRESIONADO', axK(s, 'retracto') + 0.8, 1060, '#d9262f', '#ffffff', 0, 64); },
    fn(t: number, u: number, s: Scene) { axGray(0.35); axFlat(AX.cFiles[1], axCt(2.2, 1.0, -0.8), 0.05); axCam(t, axCt(2.2, 2.4, 0.2), axCt(2.2, 1.85, -0.35), axCt(2.2, 1.0, -0.75), axCt(2.2, 1.0, -0.95), u, 38); } },
  // 30 — December 1920, both men freed: the doors open onto light, they walk out
  { id: 'libertad', html(w: World, s: Scene) { axCaptions(w, s); axCard(w, '1920', 'LIBRES', axK(s, 'libertad') - 0.1, 560); },
    fn(t: number, u: number, s: Scene) { const kl = axK(s, 'libertad'), op = axE(t, s.t0 + 0.4, 1.2); axGray(0.55 * (1 - axE(t, kl, 0.6)));
      const D = axCt(6.5, 0, -6.8); AX.doorL.visible = AX.doorR.visible = AX.doorLight.visible = true; AX.doorLight.position.set(D[0], 1.5, D[2] - 0.05);
      AX.doorL.position.set(D[0] - 0.6 - 0.5 * op, 1.5, D[2] + 0.5 * op); AX.doorL.rotation.y = 1.3 * op; AX.doorR.position.set(D[0] + 0.6 + 0.5 * op, 1.5, D[2] + 0.5 * op); AX.doorR.rotation.y = -1.3 * op;
      AX.defs.forEach((d: any, i: number) => axAt(d, axMix(axCt(4.2 + i * 1.0, 0, -1.5), axCt(6.0 + i * 0.9, 0, -6.0), p3Clamp((t - s.t0) / (s.t1 - s.t0) * 1.1)), Math.PI - 0.35, { t: t + i * 0.4, walk: 1 }));
      AX.key.intensity = 80 * op; AX.key.position.set(D[0], 3, D[2] - 1.5); AX.key.target.position.set(D[0], 0, D[2] + 4);
      axCam(t, axCt(2.2, 1.9, 2.6), axCt(3.4, 1.8, 0.8), axCt(6, 1.5, -6), axCt(6.3, 1.5, -6.5), u, 40); } },
  // 31 — so who was the Axman? a file with no photograph
  { id: 'quien', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { axInvLamp(1); axFlat(AX.folder, axIn(0.1, 1.06, 0.15), 0.05, 0.004); axQ(t, 0, axIn(0.55, 1.55, -0.1), axE(t, axK(s, 'quien'), 0.4), 0.45);
      axCam(t, axIn(0.3, 2.3, 1.3), axIn(0.35, 1.75, 0.75), axIn(0.15, 1.05, 0.05), axIn(0.32, 1.06, -0.05), u, 36); } },
  // 32 — and who wrote the letter? it rises from the table, question marks around it
  { id: 'escribio', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { axInvLamp(1); axDocsSpread(t, axIn(0, 1.05, 0), 1, 14, 1.4); const lift = axE(t, axK(s, 'carta') - 0.2, 1.4); AX.letter.visible = true; AX.letter.position.set(...axIn(0, 1.07 + 0.55 * lift, 0.1)); AX.letter.rotation.set(-Math.PI / 2 + 1.25 * lift, 0, 0.06 * (1 - lift));
      axOp(AX.letterGlow, 0.4 * lift); AX.letterGlow.position.set(...axIn(0, 1.6, 0.05)); for (let i = 0; i < 4; i++) axQ(t, i, axIn(Math.cos(t * 0.6 + i * 1.57) * 0.75, 1.55 + 0.15 * i, 0.1 + Math.sin(t * 0.6 + i * 1.57) * 0.5), axE(t, axK(s, 'carta') + i * 0.3, 0.3), 0.35);
      axCam(t, axIn(1.2, 1.9, 2.4), axIn(-0.6, 1.8, 2.3), axIn(0, 1.5, 0.1), axIn(0, 1.6, 0.1), u, 40); } },
  // 33 — identity never established, the letter never proven his: documents spread across the table
  { id: 'identidad', html(w: World, s: Scene) { axCaptions(w, s); axStamp(w, 'NO IDENTIFICADO', axK(s, 'nunca') + 0.1, 980, '#d9262f', 90, axK(s, 'tampoco') - 0.1); axStamp(w, 'NO PROBADO', axK(s, 'tampoco') + 0.1, 980, '#d9262f', 100); },
    fn(t: number, u: number, s: Scene) { axInvLamp(1); axDocsSpread(t, axIn(0, 1.05, 0), u, 36, 2.0); AX.photos.visible = true; for (let i = 0; i < 16; i++) { const a = i * 2.4 + 1, r = 0.4 + 1.3 * axFr(i * 0.618) * p3Smooth(u); AX.photos.put(i, ...axIn(Math.cos(a) * r * 1.3, 1.1 + i * 0.002, Math.sin(a) * r * 0.7), 1, 1, 1, -Math.PI / 2, 0, a); } AX.photos.done();
      axFlat(AX.folder, axIn(0.1, 1.12, 0.1), 0.15); axCam(t, axIn(0.2, 2.6, 1.6), axIn(0, 4.6, 1.0), axIn(0, 1.05, 0.05), axIn(0, 1.0, 0), u, 42); } },
  // 34 — the threat even inspired a song: the sheet music on the piano, the band playing
  { id: 'cancion', html(w: World, s: Scene) { axCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { const P = AX.piano.position; AX.sheet.visible = true; AX.sheet.position.set(P.x + 0.12, P.y + 1.18, P.z + 0.35); AX.sheet.rotation.set(-0.25, 0.35, 0); axNotes(t, axJz(-3.2, 1.8, -3.6), 1, 1.6);
      const SP: Vec3 = [P.x + 0.12, P.y + 1.18, P.z + 0.35]; axCam(t, axAdd(SP, 1.5, 0.45, 1.1), axAdd(SP, 0.9, 0.25, 0.75), SP, axAdd(SP, 0, -0.02, 0), u, 36); } },
  // 35 — more than a century later, the question is still open: the empty street, fog
  { id: 'siglo', html(w: World, s: Scene) { axCaptions(w, s); axCard(w, '+100', 'AÑOS DESPUÉS', s.t0 + 0.3, 560); },
    fn(t: number, u: number, s: Scene) { axNight(t, -10, 1.3, 0.3); AX.winLit.forEach((w2: any) => (w2.glass.material.emissiveIntensity = 0)); axCam(t, [0, 1.5, 6], [0, 1.6, -2], [0, 1.6, -30], [0, 1.6, -40], u, 38); } },
  // 36 — the ending: the band keeps playing as the camera pulls away; outside, a silhouette fades into the fog; title, silence
  { id: 'final', html(w: World, s: Scene) { const last = WORDS[WORDS.length - 1].t1; axCaptions(w, s, s.t0, last + 0.5); axBlack(w, last + 0.1, last + 0.9, 0.86);
      const ttl = axEl(w, `position:absolute;left:0;top:700px;width:1080px;text-align:center;opacity:0;color:#f4e6c4`,
        `<div style="font:900 118px/1.02 ${AX_SERIF};letter-spacing:2px;text-shadow:0 8px 40px rgba(0,0,0,1)">EL HOMBRE<br>DEL HACHA</div><div style="width:420px;height:4px;background:#f2c14e;margin:34px auto"></div><div style="font:800 50px/1.25 ${AX_FONT};letter-spacing:3px;color:#f2c14e">UNA CIUDAD ENTERA<br>TOCÓ JAZZ<br>PARA SOBREVIVIR</div>`);
      w.tl.fromTo(ttl, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, last + 0.35); },
    fn(t: number, u: number, s: Scene) { const mid = 153.2; if (t < mid) { const v = p3Clamp((t - s.t0) / (mid - s.t0)); axDance(t, 6); axNotes(t, axJz(0, 1.5, -3), 1, 6); axLook(axMix(axJz(0, 2.0, 1.5), axJz(0, 3.4, 9.5), p3Smooth(v)), axJz(0, 1.7, -3), 40, t); }
      else { const v = p3Clamp((t - mid) / (s.t1 - mid)); axHome(t, 1); axNotes(t, axAdd(AX_HOME, 0.9, 2.0, 0), 1, 1.2); axNight(t, -16, 1.4, 0.4); axKillerAt(t, [1.2, 0, -26 - 3 * v], 1 - p3Clamp((v - 0.15) / 0.35), 1, Math.PI);
        axLook([0.5 - 0.5 * v, 2.0 + 1.5 * v, 9 + 4 * v], [-0.8, 1.9, -20], 36, t); } } },
];
axShots(AX_SHOTS as any[], (t, u, shot: any, s) => { axRest(t); AX.nLights.forEach((l: THREE.PointLight) => (l.intensity = 12)); AX.winLit.forEach((w: any) => (w.glass.material.emissiveIntensity = w.lit ? 1.1 : 0)); shot.fn(t, u, s); });
