// Scenes of "El Paso Dyatlov": each one only assembles the world (world3d.ts). Every shot moves the camera.
// ---- HTML on top of the 3D
const dyEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const dyPill = (bg: string, fg: string, txt: string, size = 96, font = DY_FONT) => `<div style="font:900 ${size}px/1 ${font};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.5);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const dyBox = (w: World, top: number, inner: string) => dyEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0`, inner);
const dyTag = (w: World, txt: string, at: number, top = 1080, bg = '#f2c14e', fg = '#141210', until = 0, size = 84, rot = -2) => {
  const b = dyBox(w, top, dyPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const dyStamp = (w: World, txt: string, at: number, top = 1040, col = '#d9262f', size = 104, until = 0) => {
  const b = dyEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 ${DY_FONT};letter-spacing:3px;color:${col};border:10px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(12,10,8,0.6);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -7, duration: 0.17, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
// a big serif date / word, like a documentary card
const dyCard = (w: World, big: string, small: string, at: number, top = 620, until = 0, size = 190) => {
  const b = dyEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;color:#f4e6c4;text-shadow:0 6px 30px rgba(0,0,0,0.9)`,
    `<div style="font:900 ${size}px/1 ${DY_SERIF};letter-spacing:4px">${big}</div><div style="font:800 46px/1.2 ${DY_FONT};letter-spacing:10px;color:#f2c14e;margin-top:10px">${small}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.25, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'power3.out' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.3 }, until);
};
const dyFlash = (w: World, at: number, op = 0.6, col = '#ffffff') => {
  const f = dyEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.4 }, at + 0.04);
};
const dyBlack = (w: World, a: number, b: number, op = 1) => { const f = dyEl(w, 'position:absolute;inset:0;background:#000;opacity:0'); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: b - a, ease: 'power1.in' }, a); return f; };
const dyBigLabel = () => { if (document.getElementById('dy-style')) return; const st = document.createElement('style'); st.id = 'dy-style';
  st.textContent = `.label { font-size: 34px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(12,10,8,0.75) !important; color: #f2c14e !important; border: 3px solid #f2c14e; letter-spacing: 6px !important; font-family: ${DY_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.9); } .dy-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 66px/1.12 ${DY_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .dy-cap span { display:inline-block; margin: 0 9px; }
  .dy-cap .num { color:#f2c14e }`; document.head.appendChild(st); };
// subtitles: the scene's words in chunks of up to 3 (breaking at punctuation); the word being said lights up
const dyCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  dyBigLabel(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = dyEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]/g, ''), num = /\d/.test(clean); return `<span class="${num ? 'num' : ''}${DY_HOT.test(clean) ? ' num' : ''}">${x.w.replace(/^¿/, '¿')}</span>`; }).join(' ')); e.className = 'dy-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); });
};
const dyK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const dySc = (id: string) => (SCENES.scenes as Scene[]).find((x) => x.id === id)!;
const dyE = (t: number, t0: number, d = 0.5) => p3Ramp(t, t0, t0 + d);
const dyCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38) => dyLook(dyMix(a, b, p3Smooth(u)), dyMix(ta, tb, p3Smooth(u)), fov, t);
const dyGray = (k: number) => (DY.st.grade.uniforms.uGray.value = k);
// a discreet counter chip: from a to b (integers) between t0 and t1, formatted by fmt
const dyCounter = (w: World, t0: number, t1: number, a: number, b: number, fmt: (n: number) => string, top = 330, until = 0, size = 58, col = '#f2c14e') => {
  const e = dyEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`, `<div style="font:900 ${size}px/1 ${DY_MONO};color:${col};background:rgba(10,8,6,0.72);border:3px solid ${col};border-radius:12px;padding:10px 26px">${fmt(a)}</div>`);
  const d = e.firstChild as HTMLElement, o = { n: a }; w.tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t0 - 0.2);
  w.tl.fromTo(o, { n: a }, { n: b, duration: t1 - t0, ease: 'power1.in', onUpdate: () => { d.textContent = fmt(Math.round(o.n)); } }, t0); if (until) w.tl.to(e, { opacity: 0, duration: 0.25 }, until); };
const DY_HOT = /^(dyatlov|nueve|9|10|cortada|dentro|descalzos|calcetines|cedro|fogata|mayo|avalancha|placa|nadie|irresistible|teoría|prueba|yudin|igor)$/i;
const dyTheory = (w: World, txt: string, at: number, top = 1060, until = 0) => dyTag(w, `TEORÍA: ${txt}`, at, top, '#6a3aa8', '#ffffff', until, 66);
const dyName = (w: World, name: string, sub: string, at: number, top = 1000, until = 0) => {
  const b = dyEl(w, `position:absolute;left:90px;top:${top}px;width:900px;opacity:0`, `<div style="display:inline-block;background:rgba(8,10,16,0.82);border-left:12px solid #f2c14e;padding:18px 30px 20px"><div style="font:900 72px/1 ${DY_FONT};color:#fff">${name}</div><div style="font:800 38px/1.3 ${DY_FONT};color:#f2c14e;letter-spacing:3px;margin-top:8px">${sub}</div></div>`);
  w.tl.fromTo(b, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out' }, at); if (until) w.tl.to(b, { opacity: 0, duration: 0.25 }, until); };
// the hiker who leaves the tent: sweater, socks
const DY_COLD = { coat: false, boots: false };
// position along the line of 10 standing for the camera (scene 'diez')
const dyRow = (i: number): Vec3 => dyS(-4.95 + i * 1.1, 6 + (i % 2) * 0.3);
const DY_FOLD: Vec3 = [DY_OF[0] - 0.15, 0.985, -1.2], DY_REP: Vec3 = [DY_OF[0] + 0.55, 0.985, -1.0];
// a pale spotlight halo on one person (who the narration names)
const dySpot = (t: number, p: Vec3, k: number) => { const h = DY.qmarks[3]; dyOp(h, 0); DY.key.intensity = 90 * k; DY.key.angle = 0.18; DY.key.position.set(p[0], p[1] + 8, p[2] + 2); DY.key.target.position.set(p[0], p[1] + 1, p[2]); };
const DY_SHOTS = [
  // 1 — hook: night, the lit tent with three cuts, wind; the question at frame 0
  { id: 'intro', html(w: World, s: Scene) { dyCaptions(w, s);
      const b = dyBox(w, 1000, dyPill('#f2c14e', '#141210', '¿QUÉ LOS HIZO', 96) + dyPill('#b3121c', '#ffffff', 'HUIR?', 120));
      w.tl.fromTo(b, { scale: 1.3, opacity: 1, rotation: -5 }, { scale: 1, opacity: 1, rotation: -2, duration: 0.22, ease: 'back.out(1.8)' }, 0); w.tl.to(b, { opacity: 0, y: -40, duration: 0.3 }, 3.1);
      dyTag(w, '9 EXCURSIONISTAS', 3.35, 1000, '#f4e6c4', '#141210', 0, 72); },
    fn(t: number, u: number, s: Scene) { DY.tent.set({ lit: 1, cut: 1, t }); dyWind(t, [0, 0, 4], 1); dyFogAt(t, [0, 0, -6], 0.5, 0.25);
      dyCam(t, dyS(7, 17, 4.2), dyS(3.2, 9, 2.4), dyS(0, 0, 1.4), dyS(0, 0, 0.9), u, 40); } },
  // 2 — a slashed tent and a night nobody could explain: crane up, the starry night
  { id: 'noche', html(w: World, s: Scene) { dyCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { DY.tent.set({ lit: 1, cut: 1, t }); dyWind(t, [0, 0, 4], 0.8);
      dyCam(t, dyS(2.4, 5, 1.3), dyS(9, 22, 9), dyS(0, 0, 0.8), dyS(0, -6, 4), u, 42); } },
  // 3 — what would make you leave your tent at -30? someone steps out through the cut into the snow
  { id: 'pregunta', html(w: World, s: Scene) { dyCaptions(w, s); dyCounter(w, dyK(s, 'n30') - 0.8, dyK(s, 'n30'), 0, -30, (n) => `🌡 ${n} °C`, 1020, 0, 84, '#9ad0ff'); },
    fn(t: number, u: number, s: Scene) { DY.tent.set({ lit: 1, cut: 1, t }); dyWind(t, [0, 0, 3], 1); const k = dyE(t, dyK(s, 'salieras') - 0.3, 2.2);
      dyOn(DY.hikers[3], 0.1 + 0.3 * k, p3Lerp(0.6, 2.8, k), 0.1, { t, walk: k < 1 ? 1 : 0, ...(k >= 1 ? DY_HUG : {}) }, DY_COLD);
      dyCam(t, dyS(3.4, 7.5, 1.9), dyS(2.6, 6.6, 1.6), dyS(0.2, 1.2, 1.0), dyS(0.3, 2.6, 1.0), u, 40); } },
  // 4 — without a coat and without shoes: low, by the feet in socks
  { id: 'sin', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'SIN ABRIGO', dyK(s, 'abrigo'), 640, '#f4e6c4', '#141210', 0, 80, -3); dyTag(w, 'SIN ZAPATOS', dyK(s, 'zapatos'), 800, '#b3121c', '#ffffff', 0, 80, 2); },
    fn(t: number, u: number, s: Scene) { dyWind(t, [0, 0, 3], 1.2); DY.tent.set({ lit: 1, cut: 1, t });
      dyOn(DY.hikers[3], 0.4, 2.8, 0.3, { t, ...DY_HUG, head: [0.3, 0] }, DY_COLD); dyOn(DY.hikers[5], -0.8, 2.4, -0.2, { t, ...DY_HUG, head: [0.2, 0.3] }, DY_COLD);
      dyCam(t, dyS(2.4, 8.8, 1.5), dyS(1.8, 8.2, 1.7), dyS(-0.2, 2.6, 0.5), dyS(-0.2, 2.6, 0.8), u, 40); } },
  // 5 — Ural Mountains, Soviet Union, February 1959: dusk over the range
  { id: 'urales', html(w: World, s: Scene) { dyCaptions(w, s); dyCard(w, '1959', 'FEBRERO · MONTES URALES', dyK(s, 'n1959') - 0.15, 560); },
    fn(t: number, u: number, s: Scene) { dySky('dusk'); DY.tent.visible = false; dyLine(t, 10, -14 - u * 3, 14, { t, ski: 1 }, { skis: true, poles: true, pack: true });
      dyCam(t, dyS(6, 40, 3), dyS(3, 34, 6), dyS(-6, 8, 3), dyS(-4, -6, 7), u, 44); } },
  // 6 — a group of young people, mostly students, a very difficult ski route: tracking the line
  { id: 'grupo', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'ESTUDIANTES', dyK(s, 'estudiantes'), 1000, '#f2c14e', '#141210', 0, 80); dyTag(w, 'RUTA MUY DIFÍCIL', dyK(s, 'dificil'), 860, '#b3121c', '#ffffff', 0, 74, 2); },
    fn(t: number, u: number, s: Scene) { dySky('dusk'); DY.tent.visible = false; const x0 = -6 - u * 7; dyLine(t, 10, x0, 14, { t, ski: 1 }, { skis: true, poles: true, pack: true });
      dyLook(dyS(x0 + 9, 25, 2.6), dyS(x0 + 8, 14, 1.0), 44, t); } },
  // 7 — led by Igor Dyatlov, 23: close on the first in line
  { id: 'igor', html(w: World, s: Scene) { dyCaptions(w, s); dyName(w, 'IGOR DYATLOV', '23 AÑOS · EL LÍDER', dyK(s, 'igor') - 0.1, 1000); },
    fn(t: number, u: number, s: Scene) { dySky('dusk'); DY.tent.visible = false; const x0 = -13 - u * 2.5; dyLine(t, 4, x0, 14, { t, ski: 1 }, { skis: true, poles: true, pack: true });
      const P = dyS(x0, 14); dyLook([P[0] - 3.4 + u * 0.4, P[1] + 1.7, P[2] + 2.6], [P[0] + 0.4, P[1] + 1.35, P[2]], 38, t); } },
  // 8 — they were experts: the line climbs steadily
  { id: 'expertos', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'EXPERTOS', dyK(s, 'expertos'), 1000, '#2f9e5b', '#ffffff', 0, 90); },
    fn(t: number, u: number, s: Scene) { dySky('dusk'); DY.tent.visible = false; for (let i = 0; i < 10; i++) dyOn(DY.hikers[i], 1.2 * Math.sin(i), 6 + i * 2.2 - u * 2.5, Math.PI, { t: t + i * 0.4, ski: 1 }, { skis: true, poles: true, pack: true });
      dyCam(t, dyS(3.5, 30, 3.0), dyS(2.5, 28, 2.4), dyS(0, 10, 1), dyS(0, 7, 1.4), u, 42); } },
  // 9 — at first they were 10; Yuri Yudin fell ill and had to go back
  { id: 'diez', html(w: World, s: Scene) { dyCaptions(w, s); dyCounter(w, dyK(s, 'n10') - 0.5, dyK(s, 'n10'), 1, 10, (n) => `${n} EXCURSIONISTAS`, 380, dyK(s, 'yudin') - 0.2, 64, '#f2c14e');
      dyName(w, 'YURI YUDIN', 'SE ENFERMÓ · REGRESÓ', dyK(s, 'yudin') - 0.1, 1000); },
    fn(t: number, u: number, s: Scene) { dySky('day'); DY.tent.visible = false; const ky = dyK(s, 'yudin'), kr = dyK(s, 'regresar');
      for (let i = 0; i < 10; i++) { if (i === 1) continue; const p = dyRow(i); dyAt(DY.hikers[i], p, 0, { t, head: [0, i < 1 ? 0.5 : 0] }, { pack: true }); }
      const back = dyE(t, kr - 0.2, 2.0), p = dyRow(1); dyAt(DY.hikers[1], [p[0] - back * 1.2, dyH(p[0], p[2] - back * 4), p[2] - back * 4], back > 0.01 ? Math.PI : 0, { t, walk: back > 0.01 && back < 1 ? 0.8 : 0, head: [0.35 * dyE(t, ky - 0.3, 0.4), 0] }, { pack: true });
      dySpot(t, p, dyE(t, ky - 0.2, 0.3)); dyCam(t, dyS(0, 19, 3.2), dyS(-0.8, 17.5, 2.8), dyS(0, 6, 1.1), dyS(-1.2, 6, 1.2), u, 40); } },
  // 10 — that goodbye saved his life: Yudin goes downhill alone, the others wave
  { id: 'despedida', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'LE SALVÓ LA VIDA', dyK(s, 'salvo'), 1000, '#f2c14e', '#141210', 0, 80); },
    fn(t: number, u: number, s: Scene) { dySky('day'); DY.tent.visible = false; dyOn(DY.hikers[1], -2 + u * 1.5, 10 + u * 4, 0.15, { t, ski: 1 }, { skis: true, poles: true, pack: true });
      for (let i = 2; i < 6; i++) dyOn(DY.hikers[i], -6 + i * 1.4, 2 + (i % 2) * 0.6, 0.2, { t, ...(i % 2 ? DY_WAVE : {}), aR: i % 2 ? [2.5 + 0.3 * Math.sin(t * 8 + i), 0.35, 0.3] : [0, 0, 0] }, { pack: true });
      dyCam(t, dyS(-1, 20, 2.4), dyS(-0.6, 18.5, 2.2), dyS(-1, 7, 1.4), dyS(-0.8, 8, 1.4), u, 42); } },
  // 11 — the other nine never came back: they walk uphill into the fog
  { id: 'nueve', html(w: World, s: Scene) { dyCaptions(w, s); dyCard(w, '9', 'NUNCA VOLVIERON', dyK(s, 'n9') - 0.1, 560, 0, 240); },
    fn(t: number, u: number, s: Scene) { dySky('dusk'); DY.tent.visible = false; for (let i = 0; i < 10; i++) { if (i === 1) continue; dyOn(DY.hikers[i], 1.0 * Math.sin(i * 1.3), -2 - i * 1.8 - u * 3, Math.PI, { t: t + i * 0.4, ski: 1 }, { skis: true, poles: true, pack: true }); }
      dyFogAt(t, [0, 0, -10], 1, 0.5, 26); dyCam(t, dyS(1.5, 9, 2.2), dyS(1.0, 7, 2.4), dyS(0, -6, 1.2), dyS(0, -10, 1.5), u, 40); } },
  // 12 — when the searchers reached the slope they found the tent half buried in snow
  { id: 'busqueda', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'MEDIO ENTERRADA', dyK(s, 'tienda') + 0.4, 1000, '#f4e6c4', '#141210', 0, 74); },
    fn(t: number, u: number, s: Scene) { dySky('day'); DY.tent.set({ snow: 1, cut: 1, t }); dyWind(t, [0, 0, 6], 0.5);
      DY.search.forEach((p: any, i: number) => dyOn(p, -3 + i * 2 + Math.sin(i) * 0.5, 9 - u * 4 + (i % 2) * 1.5, Math.PI + 0.15 * Math.sin(i), { t: t + i, walk: 0.8 }, { probe: true }));
      dyCam(t, dyS(4, 22, 3.2), dyS(3, 17, 2.6), dyS(0, 4, 1.2), dyS(0, 1, 0.8), u, 42); } },
  // 13 — and here is the first disturbing detail: the camera closes on the tent
  { id: 'detalle', html(w: World, s: Scene) { dyCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { dySky('day'); DY.tent.set({ snow: 1, cut: 0, t }); dyWind(t, [0, 0, 4], 0.4);
      DY.search.forEach((p: any, i: number) => dyOn(p, [-4.6, -3.0, 3.2, 4.8][i], 3.0 + (i % 2) * 0.8, Math.PI, { t, aR: [0.4, 0, 0.3] }, { probe: true }));
      dyCam(t, dyS(4.5, 14, 3.4), dyS(2.6, 9.5, 2.6), dyS(0, 0, 0.7), dyS(0, 0.4, 0.6), u, 40); } },
  // 14 — the canvas was cut from the inside: the three cuts open, one after another
  { id: 'cortada', html(w: World, s: Scene) { dyCaptions(w, s); dyStamp(w, 'CORTADA DESDE DENTRO', dyK(s, 'dentro') + 0.05, 1000, '#d9262f', 76); },
    fn(t: number, u: number, s: Scene) { dySky('day'); DY.tent.set({ snow: 1, cut: dyE(t, s.t0 + 0.3, dyK(s, 'cortada') - s.t0 + 0.2), t });
      dyCam(t, dyS(2.6, 5.4, 2.3), dyS(1.8, 4.2, 1.9), dyS(0, 0, 0.8), dyS(0.1, 0.3, 0.7), u, 40); } },
  // 15 — boots, food and coats were still inside: inside the tent, in the light of the cuts
  { id: 'botas', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'BOTAS', dyK(s, 'botas'), 640, '#f2c14e', '#141210', 0, 78, -3); dyTag(w, 'COMIDA', dyK(s, 'comida'), 780, '#f2c14e', '#141210', 0, 78, 2); dyTag(w, 'ABRIGOS', dyK(s, 'abrigos'), 920, '#f2c14e', '#141210', 0, 78, -2); },
    fn(t: number, u: number, s: Scene) { dySky('day'); DY.tent.set({ lit: 0.55, snow: 0, t }); DY.inside.set(dyE(t, dyK(s, 'botas') - 0.3, dyK(s, 'abrigos') - dyK(s, 'botas') + 0.6));
      dyCam(t, [1.75, 0.8, 0.05], [1.6, 0.7, 0.0], [-1.0, 0.3, -0.1], [-0.8, 0.2, -0.2], u, 62); } },
  // 16 — the footprints showed they walked down the mountain: the camera follows them
  { id: 'huellas', html(w: World, s: Scene) { dyCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { dySky('day'); DY.tent.set({ snow: 1, cut: 1, t }); dyTracks(1); const a = dyTrackPt(0.04 + u * 0.3);
      dyLook([a[0] + 2.6, a[1] + 2.4, a[2] - 2.6], dyTrackPt(0.12 + u * 0.35), 44, t); } },
  // 17 — many barefoot or only in socks: down at the prints
  { id: 'descalzos', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'DESCALZOS O EN CALCETINES', dyK(s, 'descalzos'), 1000, '#b3121c', '#ffffff', 0, 62); },
    fn(t: number, u: number, s: Scene) { dySky('day'); dyTracks(1); const a = dyTrackPt(0.2 + u * 0.03), b = dyTrackPt(0.13);
      dyLook([a[0] + 0.5, a[1] + 0.55 - u * 0.1, a[2]], [b[0], b[1], b[2]], 40, t); } },
  // 18 — but the worst had not happened yet: night, the camera slides down the slope toward the forest
  { id: 'peor', html(w: World, s: Scene) { dyCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { DY.tent.set({ lit: 0.6, cut: 1, t }); dyTracks(1, 0.9); dyWind(t, dyS(0, 10 + u * 10), 0.6);
      dyCam(t, dyS(-1.5, -3, 2.6), dyS(1, 14, 1.6), dyS(0, 12, 0), dyS(1, 42, 2), u, 44); } },
  // 19 — near a cedar, by the remains of a small fire
  { id: 'cedro', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'UN CEDRO', dyK(s, 'cedro'), 1000, '#f4e6c4', '#141210', 0, 76); dyTag(w, 'RESTOS DE UNA FOGATA', dyK(s, 'fogata') - 0.1, 860, '#e86a1a', '#ffffff', 0, 66, 2); },
    fn(t: number, u: number, s: Scene) { DY.fire.set(0.5 + 0.5 * dyE(t, dyK(s, 'fogata') - 0.6, 0.5), t); dyWind(t, dyFo(0, 0, 4), 0.4);
      dyCam(t, dyFo(7, 2.0, 12), dyFo(4.5, 1.6, 7.5), dyFo(0.5, 3.4, -1.5), dyFo(1.2, 1.4, 0), u, 44); } },
  // 20 — others between the tree and the tent, as if they had tried to go back: red flags up the slope
  { id: 'otros', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'COMO SI QUISIERAN VOLVER', dyK(s, 'volver') - 0.1, 1000, '#f4e6c4', '#141210', 0, 60); },
    fn(t: number, u: number, s: Scene) { DY.tent.set({ lit: 0, cut: 1, t }); dyTracks(1, 0.7);
      [0.75, 0.55, 0.36].forEach((v, i) => { const k = dyE(t, s.t0 + 0.4 + i * 0.6, 0.35), f = DY.flags[i], p = dyTrackPt(v); f.visible = k > 0.01; f.position.set(p[0] + 0.9, p[1] - 0.02, p[2]); f.scale.set(1, Math.max(0.01, k), 1); f.rotation.y = -0.6; });
      const kv = dyE(t, dyK(s, 'volver') - 0.5, 1.2); dyCam(t, dyS(4, 52, 3.2), dyS(3, 44, 2.6), dyS(0, 30, 1), dyS(0, 5 - 2 * kv, 1), u, 42); } },
  // 21 — the last four were not found until May, in a ravine under the snow
  { id: 'mayo', html(w: World, s: Scene) { dyCaptions(w, s); dyCard(w, 'MAYO', 'LOS ÚLTIMOS 4', dyK(s, 'mayo') - 0.15, 520, 0, 170); },
    fn(t: number, u: number, s: Scene) { dySky('may'); DY.search.forEach((p: any, i: number) => dyAt(p, dyRv(3.6 + (i % 2) * 0.8, -0.0, -1 - i * 2.2), -Math.PI / 2 - 0.3, { t, aR: [0.4, 0, 0.3], head: [0.4, 0] }, { probe: true }));
      dyCam(t, dyRv(0.8, 0.4, 12), dyRv(0.4, 0.0, 8), dyRv(0, -2.6, -8), dyRv(0, -2.6, -4), u, 42); } },
  // 22 — some had very serious injuries, like those of a huge blow: the forensic report (text only)
  { id: 'heridas', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'COMO UN GOLPE ENORME', dyK(s, 'golpe') - 0.1, 1000, '#b3121c', '#ffffff', 0, 66); },
    fn(t: number, u: number, s: Scene) { dySky('in'); DY.folder.visible = false; dyFlat(DY.report, DY_REP, -0.05); dyKey(DY_REP, 55, [-0.4, 1.4, 0.2], 0.5);
      dyCam(t, [DY_REP[0] + 0.2, 2.75, DY_REP[2] + 0.75], [DY_REP[0] + 0.1, 2.35, DY_REP[2] + 0.45], [DY_REP[0], 0.99, DY_REP[2]], [DY_REP[0], 0.99, DY_REP[2] - 0.1], u, 40); } },
  // 23 — but no marks on the outside
  { id: 'marcas', html(w: World, s: Scene) { dyCaptions(w, s); dyStamp(w, 'SIN MARCAS POR FUERA', dyK(s, 'marcas') + 0.1, 1000, '#d9262f', 76); },
    fn(t: number, u: number, s: Scene) { dySky('in'); DY.folder.visible = false; dyFlat(DY.report, DY_REP, -0.05); dyKey(DY_REP, 55, [-0.4, 1.4, 0.2], 0.5);
      dyCam(t, [DY_REP[0] + 0.05, 2.1, DY_REP[2] + 0.5], [DY_REP[0], 1.95, DY_REP[2] + 0.45], [DY_REP[0], 0.99, DY_REP[2] + 0.12], [DY_REP[0], 0.99, DY_REP[2] + 0.12], u, 40); } },
  // 24 — the Soviet investigation closed the case: the folder shuts, stamped
  { id: 'cierre', html(w: World, s: Scene) { dyCaptions(w, s); dyStamp(w, 'CASO CERRADO', dyK(s, 'cerro') + 0.1, 1000, '#d9262f', 100); },
    fn(t: number, u: number, s: Scene) { dySky('in'); dyKey(DY_FOLD, 55); dyFlat(DY.report, DY_REP, -0.05); dyFolder(DY_FOLD, 1 - dyE(t, dyK(s, 'cerro') - 0.45, 0.4), 'FUERZA NATURAL|IRRESISTIBLE|');
      dyCam(t, dyOf(1.2, 2.3, 1.4), dyOf(0.7, 1.9, 0.6), dyOf(-0.1, 1.0, -1.2), dyOf(-0.15, 0.99, -1.2), u, 40); } },
  // 25 — "an irresistible natural force": the folder open, the quote; what did that mean?
  { id: 'fuerza', html(w: World, s: Scene) { dyCaptions(w, s); dyCard(w, '«FUERZA NATURAL<br>IRRESISTIBLE»', 'INVESTIGACIÓN SOVIÉTICA · 1959', dyK(s, 'fuerza') - 0.2, 330, dyK(s, 'que') - 0.2, 90);
      dyTag(w, '¿QUÉ SIGNIFICABA?', dyK(s, 'que'), 900, '#f2c14e', '#141210', 0, 84); },
    fn(t: number, u: number, s: Scene) { dySky('in'); dyKey(DY_FOLD, 60, [-0.4, 1.4, 0.1], 0.5); dyFolder(DY_FOLD, 1, 'FUERZA NATURAL|IRRESISTIBLE|CASO CERRADO');
      dyCam(t, dyOf(-0.1, 2.75, -0.2), dyOf(-0.15, 2.4, -0.5), [DY_FOLD[0], 0.99, DY_FOLD[2]], [DY_FOLD[0], 0.99, DY_FOLD[2] - 0.05], u, 38); } },
  // 26 — over the years, all kinds of theories: the board
  { id: 'teorias', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'TEORÍAS', dyK(s, 'teorias'), 1000, '#6a3aa8', '#ffffff', 0, 90); },
    fn(t: number, u: number, s: Scene) { dySky('in'); dyKey(dyOf(1.75, 2.4, -3.8), 45, [0.3, 1.4, 3.2], 0.7);
      dyCam(t, dyOf(0.7, 2.6, 0.4), dyOf(2.0, 2.4, 0.8), dyOf(0.6, 2.6, -3.8), dyOf(2.9, 2.4, -3.8), u, 42); } },
  // 27 — military, secret tests: a rocket climbing over the ridge
  { id: 'militares', html(w: World, s: Scene) { dyCaptions(w, s); dyTheory(w, 'MILITARES', s.t0 + 0.05, 1000); dyTheory(w, 'PRUEBAS SECRETAS', dyK(s, 'pruebas'), 860); },
    fn(t: number, u: number, s: Scene) { DY.tent.visible = false; dyRocket(0.15 + 0.85 * u); dyWind(t, dyS(0, 6), 0.5);
      dyCam(t, dyS(1, 10, 1.6), dyS(0, 7, 1.6), [-20, 25, -260], [-5, 40, -260], u, 46); } },
  // 28 — lights in the sky, even mountain creatures: three lights over the ridge, then a giant footprint
  { id: 'luces', html(w: World, s: Scene) { dyCaptions(w, s); dyTheory(w, 'LUCES EN EL CIELO', dyK(s, 'luces'), 1000, dyK(s, 'criaturas') - 0.3); dyTheory(w, 'CRIATURAS', dyK(s, 'criaturas'), 1000); },
    fn(t: number, u: number, s: Scene) { DY.tent.visible = false; dyOrbs(t, dyE(t, dyK(s, 'luces') - 0.3, 0.5)); const kc = dyE(t, dyK(s, 'criaturas') - 0.6, 0.9);
      DY.bigFoot.visible = true; DY.bigFoot.position.set(...dyS(0.4, 5, 0.03)); DY.bigFoot.rotation.set(-Math.PI / 2 + Math.atan(0.2), 0, 0.3);
      dyLook(dyMix(dyS(0.6, 9, 1.6), dyS(0.8, 7.6, 2.4), kc), dyMix([0, 34, -240], dyS(0.4, 5, 0), kc), 46, t); } },
  // 29 — a theory is one thing, a proof is another: the theory cards get crossed out
  { id: 'prueba', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'TEORÍA', dyK(s, 'teoria') - 0.1, 860, '#6a3aa8', '#ffffff', 0, 84, -3); dyTag(w, '≠ PRUEBA', dyK(s, 'prueba'), 1000, '#2f9e5b', '#ffffff', 0, 84, 2); },
    fn(t: number, u: number, s: Scene) { dySky('in'); dyKey(dyOf(2.95, 2.45, -3.8), 50, [0.3, 1.4, 3.0], 0.6); const k0 = dyK(s, 'teoria'), k1 = dyK(s, 'prueba');
      DY.xs.forEach((x: any, i: number) => { const ti = p3Lerp(k0, k1, i / 3); dyOp(x, t > ti ? 0.95 : 0); x.scale.setScalar(0.5 * (t > ti ? Math.min(1, 0.6 + (t - ti) * 4) : 1)); });
      dyCam(t, dyOf(2.95, 2.45, -0.6), dyOf(2.95, 2.45, -1.4), dyOf(2.95, 2.45, -3.8), dyOf(2.95, 2.45, -3.8), u, 42); } },
  // 30 — in 2020, Russian prosecutors reviewed the case: the 2020 folder on the desk
  { id: 'fiscalia', html(w: World, s: Scene) { dyCaptions(w, s); dyCard(w, '2020', 'LA FISCALÍA RUSA REVISA EL CASO', dyK(s, 'n2020') - 0.15, 330, 0, 170); },
    fn(t: number, u: number, s: Scene) { dySky('in'); dyFolder(DY_FOLD, 0); dyFlat(DY.f2020, dyOf(0.6, 0.99, -1.1), -0.1); dyKey(dyOf(0.6, 0.99, -1.1), 60, [-0.4, 1.6, 0.3], 0.5);
      dyCam(t, dyOf(1.4, 2.0, 0.6), dyOf(0.9, 1.8, 0.1), dyOf(0.4, 1.0, -1.1), dyOf(0.6, 0.99, -1.1), u, 40); } },
  // 31 — a slab avalanche: a block of snow that slides at once onto the tent
  { id: 'avalancha', html(w: World, s: Scene) { dyCaptions(w, s); dyStamp(w, 'CONCLUSIÓN OFICIAL', dyK(s, 'avalancha') + 0.1, 1000, '#2f9e5b', 72); dyTag(w, 'AVALANCHA DE PLACA', dyK(s, 'bloque') - 0.2, 860, '#f4e6c4', '#141210', 0, 70); },
    fn(t: number, u: number, s: Scene) { const kb = dyK(s, 'bloque'), kg = dyK(s, 'golpe'); DY.tent.set({ lit: 0.8, t }); dySlabAt(t, dyE(t, kb - 0.6, 0.6), dyE(t, kg - 0.9, 1.0)); dyWind(t, [0, 0, 0], 0.6);
      dyLook(dyS(8.5 - u, 9.5, 3.8), dyS(0, -2.8, 0.5), 42, t, 0, 0.04 * dyE(t, kg - 0.1, 0.1) * (1 - dyE(t, kg + 0.3, 0.4))); } },
  // 32 — in 2021 a scientific study showed how it could happen on that slope: the layered model
  { id: 'estudio', html(w: World, s: Scene) { dyCaptions(w, s); dyCard(w, '2021', 'ESTUDIO CIENTÍFICO', dyK(s, 'n2021') - 0.15, 380, dyK(s, 'pendiente') - 1.2, 160); dyTag(w, 'EN ESA PENDIENTE', dyK(s, 'pendiente'), 1000, '#2f9e5b', '#ffffff', 0, 72); },
    fn(t: number, u: number, s: Scene) { dySky('in'); dyKey(dyMd(0, 1, 0), 70, [-1, 4, 3], 0.6); const v = dyE(t, dyK(s, 'estudio') + 0.3, 2.2); DY.mSlab.visible = true; DY.mSlab.position.set(...dyMd(p3Lerp(-1.6, 0.45, v), p3Lerp(1.5, 1.08, v), 0));
      DY.mArrow.visible = true; DY.mArrow.position.set(...dyMd(-1.4, 2.1, 0.4)); DY.mArrow.rotation.set(0, 0, -0.223); dyCam(t, dyMd(-0.8, 2.6, 9.5), dyMd(0.6, 2.2, 7.5), dyMd(0, 1.2, 0), dyMd(0.3, 1.2, 0), u, 36); } },
  // 33 — even so, many still don't accept that answer: question marks over the board
  { id: 'aunasi', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, 'MUCHOS NO LO ACEPTAN', dyK(s, 'muchos'), 1000, '#b3121c', '#ffffff', 0, 70); },
    fn(t: number, u: number, s: Scene) { dySky('in'); dyKey(dyOf(1.75, 2.4, -3.8), 45, [0.3, 1.4, 3.2], 0.7); DY.xs.forEach((x: any) => dyOp(x, 0.95)); for (let i = 0; i < 4; i++) dyQ(t, i, dyOf(0.4 + i * 1.0, 2.0 + (i % 2) * 0.9, -3.4), dyE(t, s.t0 + 0.3 + i * 0.35, 0.3), 0.55);
      dyCam(t, dyOf(1.75, 2.4, 2.6), dyOf(1.75, 2.4, 1.6), dyOf(1.75, 2.4, -3.8), dyOf(1.75, 2.4, -3.8), u, 44); } },
  // 34 — nine young people cut their own tent to escape something in the middle of the night: far, from above
  { id: 'nueve2', html(w: World, s: Scene) { dyCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { DY.tent.set({ lit: 1, cut: 1, t }); dyWind(t, [0, 0, 6], 1); dyTracks(0.05 + u * 0.2, 0.8);
      for (let i = 0; i < 10; i++) { if (i === 1) continue; const v = p3Clamp(u * 1.1 - i * 0.03) * 0.25, p = dyTrackPt(v); dyOn(DY.hikers[i], p[0] + ((i % 3) - 1) * 0.6, p[2] + 0.4 * (i % 3), 0, { t: t + i * 0.3, walk: 1 }, DY_COLD); }
      dyCam(t, dyS(-2.5, -5, 4.2), dyS(-1.5, -3, 3.4), dyS(0, 6, 0.4), dyS(0.4, 9, 0.6), u, 44); } },
  // 35 — was it the snow, or something else? the slab rests above the tent, the lights over the ridge
  { id: 'nieve', html(w: World, s: Scene) { dyCaptions(w, s); dyTag(w, '¿LA NIEVE?', dyK(s, 'nieve') - 0.1, 860, '#9ad0ff', '#141210', 0, 90, -3); dyTag(w, '¿O OTRA COSA?', dyK(s, 'cosa') - 0.15, 1000, '#b3121c', '#ffffff', 0, 90, 2); },
    fn(t: number, u: number, s: Scene) { DY.tent.set({ lit: 1, cut: 1, t }); dySlabAt(t, 1, 0); dyOrbs(t, dyE(t, dyK(s, 'cosa') - 0.5, 0.6) * 0.8); dyWind(t, [0, 0, 4], 0.7);
      dyCam(t, dyS(6, 14, 3.4), dyS(5, 13, 4.4), dyS(0, -3, 1.2), dyS(-1, -6, 4), u, 44); } },
  // 36 — and if it was an avalanche, why was almost nobody convinced? the lit tent alone; the camera pulls away; the title
  { id: 'final', html(w: World, s: Scene) { const last = WORDS[WORDS.length - 1].t1; dyCaptions(w, s, s.t0, last + 0.4); dyBlack(w, last + 0.15, last + 0.9, 0.7);
      const ttl = dyEl(w, `position:absolute;left:0;top:620px;width:1080px;text-align:center;opacity:0;color:#eef4ff`,
        `<div style="font:900 118px/1.02 ${DY_SERIF};letter-spacing:2px;text-shadow:0 8px 40px rgba(0,0,0,1)">EL PASO<br>DYATLOV</div><div style="width:420px;height:4px;background:#b3121c;margin:34px auto"></div><div style="font:800 56px/1.2 ${DY_FONT};color:#f2c14e">¿QUÉ PASÓ<br>AQUELLA NOCHE?</div><div style="font:700 34px/1.3 ${DY_FONT};color:#c9d4e8;margin-top:28px;letter-spacing:4px">FEBRERO DE 1959 · 9 VIDAS</div>`);
      w.tl.fromTo(ttl, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, last + 0.35); },
    fn(t: number, u: number, s: Scene) { DY.tent.set({ lit: 1, cut: 1, t }); dyWind(t, [0, 0, 4], 0.8); dyFogAt(t, [0, 0, -6], 0.6, 0.25);
      const v = p3Smooth(u); dyLook(dyMix(dyS(2.5, 6, 1.4), dyS(10, 30, 14), v), dyMix(dyS(0, 0, 0.9), dyS(0, -4, 2), v), p3Lerp(40, 46, v), t); } },
];
dyShots(DY_SHOTS as any[], (t, u, shot: any, s) => { dyRest(t); shot.fn(t, u, s); });
