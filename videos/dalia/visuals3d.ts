// Scenes of "La Dalia Negra": each one only assembles the world (world3d.ts). Every shot moves the camera.

// ---- HTML on top of the 3D
const dlEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const dlPill = (bg: string, fg: string, txt: string, size = 96, font = DL_FONT) => `<div style="font:900 ${size}px/1 ${font};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.5);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const dlBox = (w: World, top: number, inner: string) => dlEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0`, inner);
const dlTag = (w: World, txt: string, at: number, top = 1080, bg = '#f2c14e', fg = '#141210', until = 0, size = 84, rot = -2) => {
  const b = dlBox(w, top, dlPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const dlStamp = (w: World, txt: string, at: number, top = 1040, col = '#d9262f', size = 104, until = 0) => {
  const b = dlEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 ${DL_FONT};letter-spacing:3px;color:${col};border:10px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(12,10,8,0.6);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -7, duration: 0.17, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
// a big serif date / word, like a documentary card
const dlCard = (w: World, big: string, small: string, at: number, top = 620, until = 0, size = 190) => {
  const b = dlEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;color:#f4e6c4;text-shadow:0 6px 30px rgba(0,0,0,0.9)`,
    `<div style="font:900 ${size}px/1 ${DL_SERIF};letter-spacing:4px">${big}</div><div style="font:800 46px/1.2 ${DL_FONT};letter-spacing:10px;color:#f2c14e;margin-top:10px">${small}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.25, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'power3.out' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.3 }, until);
};
const dlFlash = (w: World, at: number, op = 0.6, col = '#ffffff') => {
  const f = dlEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.4 }, at + 0.04);
};
const dlBlack = (w: World, a: number, b: number, op = 1) => { const f = dlEl(w, 'position:absolute;inset:0;background:#000;opacity:0'); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: b - a, ease: 'power1.in' }, a); return f; };
const dlBigLabel = () => { if (document.getElementById('dl-style')) return; const st = document.createElement('style'); st.id = 'dl-style';
  st.textContent = `.label { font-size: 34px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(12,10,8,0.75) !important; color: #f2c14e !important; border: 3px solid #f2c14e; letter-spacing: 6px !important; font-family: ${DL_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.9); } .dl-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 66px/1.12 ${DL_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .dl-cap span { display:inline-block; margin: 0 9px; }
  .dl-cap .num { color:#f2c14e }`; document.head.appendChild(st); };
// subtitles: the scene's words in chunks of up to 3 (breaking at punctuation); the word being said lights up
const DL_HOT = /^(56|minutos|elizabeth|short|carta|anónima|anonima|fbi|nunca|desconocido|asesino|asesinó|dalia|negra|huellas|nadie)$/i;
const dlCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  dlBigLabel(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = dlEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]/g, ''), num = /\d/.test(clean); return `<span class="${num ? 'num' : ''}${DL_HOT.test(clean) ? ' num' : ''}">${x.w.replace(/^¿/, '¿')}</span>`; }).join(' ')); e.className = 'dl-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); });
};
const dlK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const dlSc = (id: string) => (SCENES.scenes as Scene[]).find((x) => x.id === id)!;
const dlE = (t: number, t0: number, d = 0.5) => p3Ramp(t, t0, t0 + d);
const dlCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38) => dlLook(dlMix(a, b, p3Smooth(u)), dlMix(ta, tb, p3Smooth(u)), fov, t);
const dlGray = (k: number) => (DL.st.grade.uniforms.uGray.value = k);
// the street at night: lamps lit, fog, a little drizzle, the lamp lights near the camera
const dlNight = (t: number, z = -10, fog = 1, rain = 0.3) => { dlFogAt(t, z, fog); dlRain(t, [0, 0, z + 12], rain); };
// a discreet counter chip: from a to b (integers) between t0 and t1, formatted by fmt
const dlCounter = (w: World, t0: number, t1: number, a: number, b: number, fmt: (n: number) => string, top = 330, until = 0, size = 58, col = '#f2c14e') => {
  const e = dlEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`, `<div style="font:900 ${size}px/1 ${DL_MONO};color:${col};background:rgba(10,8,6,0.72);border:3px solid ${col};border-radius:12px;padding:10px 26px">${fmt(a)}</div>`);
  const d = e.firstChild as HTMLElement, o = { n: a }; w.tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t0 - 0.2);
  w.tl.fromTo(o, { n: a }, { n: b, duration: t1 - t0, ease: 'power1.in', onUpdate: () => { d.textContent = fmt(Math.round(o.n)); } }, t0); if (until) w.tl.to(e, { opacity: 0, duration: 0.25 }, until); };


const DL_FOLD: Vec3 = [DL_OF[0] - 0.15, 0.985, -1.2];
const dlPageZ = (row: 'v' | 'k') => DL_FOLD[2] + (row === 'v' ? -0.155 : 0.095);
// the map on the board: LA -> Washington, a pulse travels with a dotted trail (u 0..1)
const DL_LA: Vec3 = [DL_BD[0] - 1.45 - 0.562, 2.75 - 0.199, -3.74], DL_DC: Vec3 = [DL_BD[0] - 1.45 + 0.513, 2.75 + 0.149, -3.74];
const dlWirePath = (u: number): Vec3 => { const p = dlMix(DL_LA, DL_DC, u); p[1] += Math.sin(u * Math.PI) * 0.22; return p; };
const dlWireTrail = (t: number, u: number) => { const D = DL.dust; D.visible = true; for (let i = 0; i < 160; i++) { const v = i / 159; if (v > u) { D.hide(i); continue; } const p = dlWirePath(v); D.put(i, p[0], p[1], p[2], 2.2); } D.done();
  const h = DL.flashes[0], p = dlWirePath(u); dlOp(h, 0.9); h.position.set(p[0], p[1], p[2] + 0.02); h.scale.setScalar(0.35 + 0.08 * Math.sin(t * 20)); };

const DL_SHOTS = [
  // 1 — hook: Los Angeles at night, a car's headlights coming through the fog; the question at frame 0
  { id: 'intro', html(w: World, s: Scene) { dlCaptions(w, s);
      const b = dlBox(w, 1030, dlPill('#f2c14e', '#141210', '¿56 MINUTOS…', 92) + dlPill('#b3121c', '#ffffff', '…Y NUNCA SU ASESINO?', 66));
      w.tl.fromTo(b, { scale: 1.25, opacity: 1, rotation: -5 }, { scale: 1, opacity: 1, rotation: -2, duration: 0.22, ease: 'back.out(1.8)' }, 0); w.tl.to(b, { opacity: 0, y: -40, duration: 0.3 }, s.t1 - 0.45); },
    fn(t: number, u: number, s: Scene) { dlNight(t, -20, 1, 0.25); dlDrive(t, 2.6, -36 + 30 * u, 1);
      dlAt(DL.walkers[0], [-8.6, 0.16, -6 - 2 * u], Math.PI, { t, walk: 1 }); dlAt(DL.walkers[1], [8.4, 0.16, -14 + 2 * u], 0, { t: t + 1, walk: 1 });
      dlCam(t, [3.2, 4.6, 15], [1.6, 2.3, 9], [-1, 2.8, -26], [-0.5, 2.2, -20], u, 40); } },
  // 2 — how can the FBI identify a victim in 56 minutes? the office, the closed folder, a counter
  { id: 'q1', html(w: World, s: Scene) { dlCaptions(w, s); dlCounter(w, dlK(s, 'n56') - 0.9, dlK(s, 'n56'), 0, 56, (n) => `⏱ ${String(n).padStart(2, '0')} MIN`, 1060, 0, 74); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlDust(t, dlOf(0.4, 0.95, -1.5)); dlFolder(DL_FOLD, 0); DL.ofClock.set('09:10');
      dlCam(t, dlOf(1.7, 2.5, 2.4), dlOf(0.35, 1.8, 0.15), dlOf(-0.3, 1.1, -1.4), dlOf(-0.15, 0.99, -1.2), u, 40); } },
  // 3 — ... and almost 80 years without finding who killed her: the folder opens, the killer's box is empty
  { id: 'q2', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, 'CASI 80 AÑOS', dlK(s, 'n80'), 1060, '#f2c14e', '#141210', 0, 84); dlStamp(w, 'SIN IDENTIFICAR', dlK(s, 'asesino') + 0.1, 880, '#d9262f', 84); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); const op = dlE(t, s.t0 + 0.1, 0.8); dlFolder(DL_FOLD, op, '|?|'); dlDust(t, dlOf(0.2, 0.95, -1.3));
      dlCam(t, dlOf(0.1, 2.0, -0.2), dlOf(-0.1, 1.62, -0.55), dlOf(-0.3, 0.99, -1.2), dlOf(-0.15, 0.99, dlPageZ('k')), u, 38); } },
  // 4 — Los Angeles, January 1947: crane up over the street
  { id: 'la', html(w: World, s: Scene) { dlCaptions(w, s); dlCard(w, '1947', 'ENERO · LOS ÁNGELES', dlK(s, 'n1947') - 0.15, 560); },
    fn(t: number, u: number, s: Scene) { dlNight(t, -26, 0.9, 0.2); dlDrive(t, -2.6, 2 - 22 * u, -1); for (let i = 0; i < 4; i++) dlAt(DL.walkers[i], [(i % 2 ? 8.4 : -8.6), 0.16, -4 - i * 5 + (i % 2 ? 1 : -1) * 3 * u], i % 2 ? 0 : Math.PI, { t: t + i, walk: 1 });
      dlCam(t, [0.5, 1.3, 7], [0, 10, 13], [-1, 3, -30], [0, 1, -36], u, 42); } },
  // 5 — Elizabeth Short, 22, came to California with a dream: dusk, she walks past the cinema
  { id: 'eliz', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, '22 AÑOS', dlK(s, 'n22'), 1060, '#f2c14e', '#141210', 0, 84); dlTag(w, 'UN SUEÑO: HOLLYWOOD', dlK(s, 'hollywood') - 0.1, 900, '#f4e6c4', '#141210', 0, 64, 2); },
    fn(t: number, u: number, s: Scene) { dlSky('dusk'); const z = -16 + 7 * u, kh = dlE(t, dlK(s, 'hollywood') - 0.6, 1.2);
      dlAt(DL.eliz, [-8.3, 0.16, z], 0, { t, walk: 1, head: [-0.25 * kh, -0.6 * kh] }); dlAt(DL.walkers[2], [-8.7, 0.16, z - 6 + u], 0, { t: t + 0.4, walk: 1 }); dlAt(DL.walkers[3], [8.4, 0.16, -10 - 3 * u], Math.PI, { t: t + 1.3, walk: 1 });
      dlLook([-5.2 + 0.4 * u, 1.75 + 0.3 * kh, z + 4.6], [-8.3, 1.55 + 2.0 * kh, z - 1.5 - 1.5 * kh], 40, t); } },
  // 6 — January 15: the desk calendar, a newspaper lands
  { id: 'dia15', html(w: World, s: Scene) { dlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); DL.calTex.paint('15|ENERO|1947'); dlFlat(DL.cal, dlOf(0.45, 0.985, -1.0), -0.15); dlFolder(DL_FOLD, 0); const km = dlK(s, 'misterio'), f = p3Clamp((t - km + 0.5) / 0.6);
      const P = DL.papers[0]; P.visible = t > km - 0.5; P.position.set(...dlOf(-0.35, 0.99 + (1 - f * f) * 1.2 + 0.012, -1.1)); P.rotation.set(-Math.PI / 2 + (1 - f) * 0.9, 0, 0.12 + (1 - f) * 0.8);
      dlKey(dlOf(0.2, 0.98, -1.1), 25); dlCam(t, dlOf(0.6, 1.45, -0.55), dlOf(0.4, 2.4, 0.6), dlOf(0.45, 0.98, -1.0), dlOf(0.0, 0.98, -1.1), p3Smooth(u), 38); } },
  // 7 — her body was found in a vacant lot: seen only from across the street — officers, cars, reporters
  { id: 'hallazgo', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, 'UN TERRENO VACÍO', dlK(s, 'terreno'), 1060, '#141210', '#f4e6c4', 0, 66); },
    fn(t: number, u: number, s: Scene) { dlSky('day'); dlGray(0.45); DL.cops.forEach((c: any, i: number) => dlAt(c, dlLt(-5 + i * 3, 0.16, -2.4 - (i % 2) * 0.8), 0.3 * Math.sin(i * 2) + (i === 1 ? Math.PI : 0), { aR: [0.7, 0, 1.3], head: [0.25, 0.2 * Math.sin(t * 0.5 + i)] }));
      DL.press.forEach((p: any, i: number) => { dlAt(p, dlLt(4.5 + i * 1.6, 0.16, -0.9), Math.PI * 0.92, { aR: [1.25, 0, 1.4], aL: [1.25, 0, 1.4] }); const h = DL.flashes[i]; const fl = Math.max(0, 1 - 5 * dlFr(t * 0.55 + i * 0.47)); dlOp(h, fl); h.position.set(...dlLt(4.5 + i * 1.6, 1.75, -1.25)); h.scale.setScalar(2.4); });
      dlCam(t, dlLt(-3, 2.4, 18), dlLt(-1.5, 2.2, 15), dlLt(0, 1.2, -3), dlLt(0.5, 1.2, -3.5), u, 38); } },
  // 8 — the press gave her a nickname that eclipsed her name: the name card, a newspaper slides over it
  { id: 'prensa', html(w: World, s: Scene) { dlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlKey(dlOf(0, 0.98, -1.0), 30); dlFolder(DL_FOLD, 0); dlFly(t, dlOf(0, 0.4, -1.5), dlK(s, 'prensa') - 0.2, 4, 40);
      dlFlat(DL.nameCard, dlOf(0.15, 0.99, -0.75), 0.04, 0.03); const kd = dlK(s, 'dalia'), f = p3Smooth(p3Clamp((t - (dlK(s, 'nombre') - 0.3)) / (kd - dlK(s, 'nombre') + 0.4)));
      const P = DL.papers[1]; dlFlat(P, dlOf(p3Lerp(1.6, 0.15, f), 0.99, p3Lerp(-0.2, -0.85, f)), p3Lerp(-0.6, 0.05, f), 0.04);
      dlCam(t, dlOf(0.15, 1.75, 0.25), dlOf(0.15, 2.1, 0.45), dlOf(0.15, 0.99, -0.75), dlOf(0.15, 0.99, -0.85), u, 40); } },
  // 9 — before the killer, they needed to know who the victim was: detectives at the desk, VICTIM: ?
  { id: 'atencion', html(w: World, s: Scene) { dlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlFolder(DL_FOLD, 1, '?||'); const kv = dlK(s, 'victima');
      dlAt(DL.dets[0], dlOf(-0.6, 0, -2.4), 0.2, { head: [0.45, 0], aR: [0.5, 0, 1.2] }); dlAt(DL.dets[1], dlOf(1.5, 0, -1.9), -0.9, { aR: [2.4, 0.2, 2.2], head: [0.2, 0.4] });
      const z = p3Smooth(dlE(t, kv - 1.2, 1.4)); dlLook(dlMix(dlOf(2.4, 2.4, 2.6), dlOf(-0.15, 1.55, -0.65), z), dlMix(dlOf(0, 1.4, -1.6), [DL_FOLD[0], 0.99, dlPageZ('v')], z), p3Lerp(42, 36, z), t); } },
  // 10 — the fingerprints were sent to Washington by image transmission over cable: the drum, then the map
  { id: 'huellas', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, 'TRANSMISIÓN POR CABLE', dlK(s, 'transmision'), 1060, '#f2c14e', '#141210', 0, 66); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); const kw = dlK(s, 'washington') - 0.15;
      if (t < kw) { const v = p3Clamp((t - s.t0) / (kw - s.t0)); DL.drum.rotation.x = t * 5; DL.wHead.position.x = -0.25 + 0.5 * v; DL.wLamp.visible = Math.sin(t * 14) > 0; dlKey(dlFb(-2.0, 1.55, -1.1), 40, [0.6, 1.6, 0.8]);
        dlLook(dlFb(-1.35 - 0.2 * v, 1.85, -0.35), dlFb(-2.0, 1.58, -1.1), 36, t); }
      else { const v = p3Clamp((t - kw) / (s.t1 - 0.4 - kw)); dlKey(dlBd(-1.45, 2.75, -3.77), 45, [0.4, 0.8, 2.6], 0.4); dlWireTrail(t, p3Smooth(v));
        dlLook(dlBd(-1.45 + 0.2 * v, 2.7, -0.2 - 0.5 * v), dlBd(-1.45, 2.7, -3.77), 38, t); } } },
  // 11 — the FBI received blurry prints and identified her in 56 minutes: the lab, the comparison, the clock
  { id: 'fbi', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, 'IMPRESIONES BORROSAS', dlK(s, 'borrosas'), 1060, '#141210', '#f4e6c4', dlK(s, 'n56') - 0.3, 64);
      dlCounter(w, s.t0 + 0.6, dlK(s, 'n56'), 0, 56, (n) => `⏱ ${String(n).padStart(2, '0')} MIN`, 330, dlK(s, 'n56') + 0.1, 52); dlFlash(w, dlK(s, 'n56') - 0.03, 0.5); dlCard(w, '56', 'MINUTOS', dlK(s, 'n56'), 560, 0, 260); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); const k56 = dlK(s, 'n56'), m = Math.round(56 * p3Clamp((t - s.t0 - 0.6) / (k56 - s.t0 - 0.6))); DL.fbClock.set(`10:${String(2 + m).padStart(2, '0')}`);
      DL.drum.rotation.x = t * 2; dlFlat(DL.recv, dlFb(-0.75, 0.98, -0.85), 0.08); dlFlat(DL.arch, dlFb(0.15, 0.98, -0.9), -0.06); DL.mag.visible = true; DL.mag.position.set(...dlFb(-0.75 + 0.9 * dlFr(t * 0.18), 1.2, -0.75)); DL.mag.rotation.set(-1.25, 0, 0.3);
      dlAt(DL.techs[0], dlFb(-0.4, 0, -2.0), 0, { aR: [0.75, -0.1, 0.9], aL: [0.6, 0.1, 1.0], head: [0.45, 0.1 * Math.sin(t)], lean: 0.15 }); dlAt(DL.techs[1], dlFb(1.3, 0, -1.9), -0.4, { aR: [0.5, 0, 1.3], head: [0.35, 0.3] });
      dlKey(dlFb(-0.3, 0.98, -0.9), 30, [0, 2.2, 0.4]); dlCam(t, dlFb(1.4, 2.6, 2.6), dlFb(-0.1, 1.85, 0.7), dlFb(-0.6, 1.3, -1.7), dlFb(-0.3, 0.98, -0.9), u, 42); } },
  // 12 — her name was Elizabeth Short: the archive card, the name
  { id: 'nombre', html(w: World, s: Scene) { dlCaptions(w, s); dlCard(w, 'ELIZABETH SHORT', 'IDENTIFICADA', dlK(s, 'eliz') - 0.1, 600, 0, 96); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlFlat(DL.arch, dlFb(0.15, 0.98, -0.9), -0.06); dlFlat(DL.recv, dlFb(-0.65, 0.98, -0.85), 0.08); dlKey(dlFb(0.15, 0.98, -0.9), 40, [0, 2.0, 0.3]);
      dlCam(t, dlFb(0.15, 1.75, -0.35), dlFb(0.15, 1.5, -0.55), dlFb(0.15, 0.98, -0.9), dlFb(0.15, 0.98, -0.9), u, 36); } },
  // 13 — and here appears an unexpected detail: an archive drawer slides open with light
  { id: 'detalle', html(w: World, s: Scene) { dlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); const D = DL.drawer, o = dlE(t, dlK(s, 'detalle') - 0.5, 0.9); D.position.z = -4.8 + 0.85 * p3Smooth(o); dlOp(DL.drawerGlow, 0.7 * o); DL.drawerGlow.position.set(D.position.x, D.position.y + 0.15, D.position.z + 0.2);
      dlCam(t, dlFb(4.2, 2.1, -1.5), dlFb(3.7, 2.0, -2.2), dlFb(3.1, 1.5, -4.0), dlFb(3.1, 1.5, -3.8), u, 40); } },
  // 14 — her prints were already in the federal files, for two reasons: two cards rise from the drawer
  { id: 'archivos', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, '2 MOTIVOS', dlK(s, 'dos'), 1060, '#f2c14e', '#141210', 0, 84); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); const D = DL.drawer; D.position.z = -3.95; dlOp(DL.drawerGlow, 0.7); DL.drawerGlow.position.set(D.position.x, D.position.y + 0.15, D.position.z + 0.2);
      DL.idx.forEach((c: any, i: number) => { const k = p3Smooth(dlE(t, dlK(s, 'archivos') - 0.2 + i * 0.5, 1.0)); c.visible = true; c.position.set(D.position.x + (i ? 0.3 : -0.3) * k, D.position.y + 0.05 + 0.55 * k, D.position.z + 0.2 * k); c.rotation.set(-0.1 * (1 - k), (i ? -0.25 : 0.25) * k, 0); });
      dlCam(t, dlFb(3.1, 1.95, -2.3), dlFb(3.1, 1.95, -2.0), dlFb(3.1, 1.7, -3.9), dlFb(3.1, 1.85, -3.9), u, 40); } },
  // 15 — she had applied for work at a military installation: card 1 under the lamp
  { id: 'militar', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, '1 · INSTALACIÓN MILITAR', dlK(s, 'militar'), 1060, '#f2c14e', '#141210', 0, 64); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlFlat(DL.idx[0], dlFb(0.6, 0.98, -0.8), 0.05); dlFlat(DL.arch, dlFb(-0.2, 0.98, -0.95), -0.1); dlKey(dlFb(0.6, 0.98, -0.8), 40, [0, 2.0, 0.3]);
      dlCam(t, dlFb(0.9, 1.6, -0.2), dlFb(0.6, 1.45, -0.4), dlFb(0.65, 0.98, -0.8), dlFb(0.6, 0.98, -0.8), u, 36); } },
  // 16 — and later she was detained for drinking while underage: card 2
  { id: 'menor', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, '2 · BEBER SIENDO MENOR', dlK(s, 'detenida'), 1060, '#f2c14e', '#141210', 0, 64); dlTag(w, 'UN REGISTRO, NO UNA PISTA', dlK(s, 'menor'), 900, '#141210', '#f4e6c4', 0, 50, 1); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlFlat(DL.idx[0], dlFb(0.0, 0.98, -0.85), 0.12); dlFlat(DL.idx[1], dlFb(0.6, 0.985, -0.8), -0.04); dlKey(dlFb(0.6, 0.98, -0.8), 40, [0, 2.0, 0.3]);
      dlCam(t, dlFb(0.3, 1.55, -0.3), dlFb(0.55, 1.45, -0.4), dlFb(0.6, 0.98, -0.8), dlFb(0.6, 0.98, -0.8), u, 36); } },
  // 17 — the victim had a name, but the killer was still unknown: the folder, name filled, killer empty
  { id: 'nombre2', html(w: World, s: Scene) { dlCaptions(w, s); dlStamp(w, 'DESCONOCIDO', dlK(s, 'desconocido') + 0.05, 1000, '#d9262f', 96); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); const kn = dlK(s, 'nombre'), ka = dlK(s, 'asesino'); dlFolder(DL_FOLD, 1, t < kn ? '?||' : (t < ka ? 'ELIZABETH SHORT||' : 'ELIZABETH SHORT|?|')); dlDust(t, dlOf(-0.1, 0.95, -1.2), 0.8);
      const z = p3Smooth(dlE(t, ka - 0.4, 1.2)); dlLook(dlMix(dlOf(-0.15, 1.65, -0.85), dlOf(-0.15, 1.55, -0.45), z), [DL_FOLD[0], 0.99, p3Lerp(dlPageZ('v'), dlPageZ('k'), z)], 36, t); } },
  // 18 — the LAPD followed leads, interviewed people across the country: the board, the map, detectives
  { id: 'lapd', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, 'TODO EL PAÍS', dlK(s, 'pais'), 1060, '#f2c14e', '#141210', 0, 76); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlKey(dlBd(0, 2.3, -3.8), 40, [0.3, 1.6, 3.2], 0.7); dlAt(DL.dets[0], dlBd(-0.6, 0, -2.6), Math.PI + 0.2, { aR: [1.6, 0.1, 0.6], head: [-0.1, 0] }); dlAt(DL.dets[1], dlBd(1.6, 0, -1.6), Math.PI - 0.5, { aR: [2.4, 0.2, 2.2], head: [0, 0.3] });
      dlCam(t, dlBd(-2.2, 2.0, 1.8), dlBd(1.8, 2.1, 1.6), dlBd(-1.0, 2.3, -3.8), dlBd(0.8, 2.3, -3.8), u, 42); } },
  // 19 — they also checked the prints on an anonymous letter: the envelope, the brush, the magnifier
  { id: 'carta', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, 'CARTA ANÓNIMA', dlK(s, 'carta'), 1060, '#f2c14e', '#141210', 0, 84); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlKey(dlBd(0, 0.98, -0.3), 45, [-0.5, 2.0, 0.4]); dlFlat(DL.env, dlBd(-0.15, 0.98, -0.3), 0.12); dlFlat(DL.letter, dlBd(0.45, 0.98, -0.45), -0.1);
      DL.brush.visible = true; DL.brush.position.set(...dlBd(-0.05 + 0.08 * Math.sin(t * 3), 1.02, -0.25)); DL.brush.rotation.set(0, 0.6, -0.4); dlQ(t, 0, dlBd(0.3, 1.35, -0.4), dlE(t, dlK(s, 'responsable'), 0.3), 0.35);
      dlCam(t, dlBd(0.5, 1.7, 0.6), dlBd(0.1, 1.5, 0.3), dlBd(0.1, 0.98, -0.35), dlBd(0, 0.98, -0.3), u, 38); } },
  // 20 — but those prints didn't match the FBI's records: side by side, NO MATCH
  { id: 'nocoinc', html(w: World, s: Scene) { dlCaptions(w, s); dlStamp(w, 'NO COINCIDEN', dlK(s, 'coincidieron') + 0.1, 1000, '#d9262f', 104); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlKey(dlBd(0, 0.98, -0.3), 45, [0, 2.0, 0.4]); dlFlat(DL.cmpA, dlBd(-0.33, 0.98, -0.3), 0.02); dlFlat(DL.cmpB, dlBd(0.33, 0.98, -0.3), -0.02);
      DL.mag.visible = true; DL.mag.position.set(...dlBd(-0.33 + 0.66 * p3Smooth(u), 1.18, -0.2)); DL.mag.rotation.set(-1.25, 0, 0.3);
      dlCam(t, dlBd(0, 1.95, 0.35), dlBd(0, 1.65, 0.15), dlBd(0, 0.98, -0.3), dlBd(0, 0.98, -0.3), u, 40); } },
  // 21 — written by the killer, or by someone confusing the investigators? the letter rises, question marks
  { id: 'escribio', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, '¿EL ASESINO?', dlK(s, 'asesino'), 640, '#f2c14e', '#141210', 0, 86, -3); dlTag(w, '¿UN IMPOSTOR?', dlK(s, 'alguien'), 790, '#b3121c', '#ffffff', 0, 80, 2); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlKey(dlBd(0, 0.98, -0.3), 40, [-0.5, 2.0, 0.4]); dlFlat(DL.env, dlBd(-0.45, 0.98, -0.2), 0.3); const lift = dlE(t, s.t0 + 0.2, 1.6);
      DL.letter.visible = true; DL.letter.position.set(...dlBd(0.05, 1.0 + 0.5 * lift, -0.3)); DL.letter.rotation.set(-Math.PI / 2 + 1.3 * lift, 0, -0.1 * (1 - lift));
      for (let i = 0; i < 4; i++) dlQ(t, i, dlBd(Math.cos(t * 0.6 + i * 1.57) * 0.6, 1.45 + 0.12 * i, -0.3 + Math.sin(t * 0.6 + i * 1.57) * 0.35), dlE(t, dlK(s, 'asesino') + i * 0.5, 0.3), 0.3);
      dlCam(t, dlBd(0.9, 1.7, 1.6), dlBd(-0.7, 1.65, 1.5), dlBd(0.05, 1.45, -0.3), dlBd(0.05, 1.5, -0.3), u, 40); } },
  // 22 — nobody could prove it
  { id: 'nadie', html(w: World, s: Scene) { dlCaptions(w, s); dlStamp(w, 'SIN PRUEBAS', dlK(s, 'demostrar') + 0.05, 980, '#d9262f', 110); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlKey(dlBd(0.05, 1.5, -0.3), 40, [-0.5, 1.6, 0.8]); DL.letter.visible = true; DL.letter.position.set(...dlBd(0.05, 1.5, -0.3)); DL.letter.rotation.set(-Math.PI / 2 + 1.3, 0, 0);
      dlCam(t, dlBd(0.15, 1.55, 0.55), dlBd(0.05, 1.5, 0.35), dlBd(0.05, 1.5, -0.3), dlBd(0.05, 1.5, -0.3), u, 40); } },
  // 23 — suspects and theories, a national obsession: the board of faceless leads, papers flying
  { id: 'teorias', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, 'OBSESIÓN NACIONAL', dlK(s, 'obsesion'), 1060, '#b3121c', '#ffffff', 0, 70); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlKey(dlBd(0.8, 2.3, -3.8), 40, [0.3, 1.6, 3.2], 0.7); dlFly(t, dlBd(0.5, 0.6, -1.0), dlK(s, 'obsesion') - 0.3, 3.5, 40);
      dlCam(t, dlBd(1.6, 2.7, -1.2), dlBd(0.3, 2.3, -0.6), dlBd(1.4, 2.6, -3.8), dlBd(0.8, 2.3, -3.8), u, 40); } },
  // 24 — no investigation could conclusively identify the killer: every lead crossed out, the hub card empty
  { id: 'ninguna', html(w: World, s: Scene) { dlCaptions(w, s); dlStamp(w, 'SIN IDENTIFICAR', dlK(s, 'short') - 0.2, 980, '#d9262f', 92); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); dlKey(dlBd(0.95, 2.35, -3.8), 45, [0.3, 1.4, 3.0], 0.6); const k0 = dlK(s, 'ninguna'), k1 = dlK(s, 'identificar');
      DL.xs.forEach((x: any, i: number) => { const ti = p3Lerp(k0, k1, i / 4); dlOp(x, t > ti ? 0.95 : 0); x.scale.setScalar(0.4 * (t > ti ? Math.min(1, 0.6 + (t - ti) * 4) : 1)); });
      dlCam(t, dlBd(0.95, 2.35, -1.2), dlBd(0.95, 2.35, -2.6), dlBd(0.95, 2.35, -3.8), dlBd(0.95, 2.35, -3.8), u, 40); } },
  // 25 — and that is the most disturbing twist: blackout, then the lamp comes on over the folder
  { id: 'giro', html(w: World, s: Scene) { dlCaptions(w, s); const kg = dlK(s, 'giro'); const f = dlEl(w, 'position:absolute;inset:0;background:#000;opacity:1'); w.tl.set(f, { opacity: 1 }, s.t0); w.tl.to(f, { opacity: 0, duration: 0.25 }, kg - 0.3); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); const kg = dlK(s, 'giro'); DL.blindLight.intensity = 0; DL.deskLight.intensity = 0; dlKey(DL_FOLD, 70 * dlE(t, kg - 0.3, 0.12) * (0.85 + 0.15 * Math.sin(t * 40) * (1 - dlE(t, kg, 0.3))), [-0.4, 1.4, 0.1], 0.45);
      dlFolder(DL_FOLD, 1, 'ELIZABETH SHORT|?|'); dlDust(t, dlOf(-0.15, 1.0, -1.2), 0.6); dlCam(t, dlOf(0.4, 2.1, 0.3), dlOf(0.2, 1.8, -0.1), DL_FOLD, DL_FOLD, u, 40); } },
  // 26 — the FBI named the victim in under an hour; decades of investigation never named the killer
  { id: 'contraste', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, 'MENOS DE 1 HORA', dlK(s, 'hora') - 0.2, 1060, '#2f9e5b', '#ffffff', dlK(s, 'decadas') - 0.1, 76);
      dlCounter(w, dlK(s, 'decadas'), dlK(s, 'responsable') - 0.2, 1947, 2026, (n) => String(n), 560, 0, 150, '#f4e6c4'); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); const kd = dlK(s, 'decadas') - 0.15;
      if (t < kd) { const v = p3Clamp((t - s.t0) / (kd - s.t0)); DL.ofClock.set(`09:${String(Math.round(10 + 49 * v)).padStart(2, '0')}`); dlLook(dlOf(-2.4, 3.0, -2.6 + 0.25 * v), dlOf(-2.4, 3.0, -3.84), p3Lerp(34, 28, v), t); }
      else { const v = p3Clamp((t - kd) / (s.t1 - kd)); DL.calTex.paint('15|ENERO|1947'); dlFlat(DL.cal, dlOf(0.45, 0.985, -1.0), -0.15); dlPages(t, dlOf(0.45, 1.0, -1.0), kd + 0.2); dlFolder(DL_FOLD, 0);
        dlKey(dlOf(0.45, 0.98, -1.0), 30); dlLook(dlOf(1.2 + 0.4 * v, 1.7 + 0.5 * v, 0.2 + 0.6 * v), dlOf(0.6, 1.2, -1.0), 40, t); } } },
  // 27 — behind the nickname was a 22-year-old woman with a family and a Hollywood dream: dusk, the cinema
  { id: 'detras', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, '22 AÑOS', dlK(s, 'joven'), 700, '#f2c14e', '#141210', 0, 80); dlTag(w, 'UNA FAMILIA · UN SUEÑO', dlK(s, 'familia'), 560, '#f4e6c4', '#141210', 0, 62, 2); },
    fn(t: number, u: number, s: Scene) { dlSky('dusk'); dlAt(DL.eliz, [-8.2, 0.16, -10.2 - 1.6 * u], Math.PI, { t, walk: 1 }); dlAt(DL.walkers[4], [-8.6, 0.16, -18 + 4 * u], 0, { t, walk: 1 });
      dlLook([-4.6 - 0.3 * u, 1.7, -3.4 - 1.0 * u], [-8.3, 2.2 + 0.4 * u, -13], 38, t); } },
  // 28 — her story was buried under headlines, rumors and theories: newspapers rain over the night street
  { id: 'titulares', html(w: World, s: Scene) { dlCaptions(w, s); dlTag(w, 'TITULARES', dlK(s, 'titulares'), 600, '#f4e6c4', '#141210', 0, 76, -3); dlTag(w, 'RUMORES', dlK(s, 'rumores'), 740, '#b3121c', '#ffffff', 0, 76, 2); dlTag(w, 'TEORÍAS', dlK(s, 'teorias'), 880, '#f2c14e', '#141210', 0, 76, -2); },
    fn(t: number, u: number, s: Scene) { dlNight(t, -16, 0.8, 0.2); dlFly(t, [0, 1.5, -8], s.t0 + 0.2, 7, 80); dlCam(t, [1.5, 1.4, 6], [0.5, 2.6, 3.5], [-1, 3, -16], [-1, 1.5, -14], u, 42); } },
  // 29 — almost 80 years later, the case is still unsolved: the folder under the lamp, stamped
  { id: 'ochenta', html(w: World, s: Scene) { const dim = dlBlack(w, dlK(s, 'n80') - 0.15, dlK(s, 'n80') + 0.2, 0.6); w.tl.to(dim, { opacity: 0, duration: 0.3 }, dlK(s, 'resolver') - 0.3); dlCaptions(w, s); dlCard(w, '+79', 'AÑOS DESPUÉS', dlK(s, 'n80') - 0.1, 520, dlK(s, 'resolver') - 0.3); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); DL.blindLight.intensity = 25; const kr = dlK(s, 'resolver'); dlKey(DL_FOLD, 60, [-0.4, 1.4, 0.1], 0.5); dlFolder(DL_FOLD, 1, t < kr ? 'ELIZABETH SHORT|?|' : 'ELIZABETH SHORT|?|SIN RESOLVER');
      dlDust(t, dlOf(-0.15, 1.0, -1.2), 0.7); dlCam(t, dlOf(0.8, 1.9, 0.6), dlOf(-0.15, 1.75, -0.35), DL_FOLD, [DL_FOLD[0], 0.99, DL_FOLD[2] + 0.2], u, 38); } },
  // 30 — who killed the Black Dahlia? the name stays, the killer's box stays empty; the camera pulls away; the question; silence
  { id: 'final', html(w: World, s: Scene) { const last = WORDS[WORDS.length - 1].t1; dlCaptions(w, s, s.t0, last + 0.4); dlBlack(w, last + 0.15, last + 0.9, 0.84);
      const ttl = dlEl(w, `position:absolute;left:0;top:680px;width:1080px;text-align:center;opacity:0;color:#f4e6c4`,
        `<div style="font:900 120px/1.02 ${DL_SERIF};letter-spacing:2px;text-shadow:0 8px 40px rgba(0,0,0,1)">LA DALIA<br>NEGRA</div><div style="width:420px;height:4px;background:#b3121c;margin:34px auto"></div><div style="font:800 56px/1.2 ${DL_FONT};color:#f2c14e">¿QUIÉN FUE<br>EL ASESINO?</div><div style="font:700 34px/1.3 ${DL_FONT};color:#c9bfa8;margin-top:28px;letter-spacing:4px">ELIZABETH SHORT · 1924–1947</div>`);
      w.tl.fromTo(ttl, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, last + 0.35); },
    fn(t: number, u: number, s: Scene) { dlSky('in'); DL.blindLight.intensity = 40; dlKey(DL_FOLD, 50, [-0.4, 1.4, 0.1], 0.5); dlFolder(DL_FOLD, 1, 'ELIZABETH SHORT||'); dlDust(t, dlOf(-0.15, 1.0, -1.2), 0.7);
      const v = p3Smooth(u); dlLook(dlMix(dlOf(-0.15, 1.6, -0.75), dlOf(1.8, 3.4, 3.8), v), dlMix([DL_FOLD[0], 0.99, -1.15], dlOf(0, 1.4, -2.0), v), p3Lerp(38, 44, v), t); } },
];
dlShots(DL_SHOTS as any[], (t, u, shot: any, s) => { dlRest(t); if (DL.st.scene.background && t >= 0) dlGray(0.22); shot.fn(t, u, s); });
