// Scenes of "El Hombre de Somerton": each one only assembles the world (world3d.ts). Every shot moves the camera.
// ---- HTML on top of the 3D
const smEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const smPill = (bg: string, fg: string, txt: string, size = 96, font = SM_FONT) => `<div style="font:900 ${size}px/1 ${font};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.5);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const smBox = (w: World, top: number, inner: string) => smEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0`, inner);
const smTag = (w: World, txt: string, at: number, top = 1080, bg = '#f2c14e', fg = '#141210', until = 0, size = 84, rot = -2) => {
  const b = smBox(w, top, smPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const smStamp = (w: World, txt: string, at: number, top = 1040, col = '#d9262f', size = 104, until = 0) => {
  const b = smEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 ${SM_FONT};letter-spacing:3px;color:${col};border:10px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(12,10,8,0.6);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -7, duration: 0.17, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
// a big serif date / word, like a documentary card
const smCard = (w: World, big: string, small: string, at: number, top = 620, until = 0, size = 190) => {
  const b = smEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;color:#f4e6c4;text-shadow:0 6px 30px rgba(0,0,0,0.9)`,
    `<div style="font:900 ${size}px/1 ${SM_SERIF};letter-spacing:4px">${big}</div><div style="font:800 46px/1.2 ${SM_FONT};letter-spacing:10px;color:#f2c14e;margin-top:10px">${small}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.25, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'power3.out' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.3 }, until);
};
const smFlash = (w: World, at: number, op = 0.6, col = '#ffffff') => {
  const f = smEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.4 }, at + 0.04);
};
const smBlack = (w: World, a: number, b: number, op = 1) => { const f = smEl(w, 'position:absolute;inset:0;background:#000;opacity:0'); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: b - a, ease: 'power1.in' }, a); return f; };
const smBigLabel = () => { if (document.getElementById('sm-style')) return; const st = document.createElement('style'); st.id = 'sm-style';
  st.textContent = `.label { font-size: 34px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(12,10,8,0.75) !important; color: #f2c14e !important; border: 3px solid #f2c14e; letter-spacing: 6px !important; font-family: ${SM_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.9); } .sm-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 66px/1.12 ${SM_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .sm-cap span { display:inline-block; margin: 0 9px; }
  .sm-cap .num { color:#f2c14e }`; document.head.appendChild(st); };
// subtitles: the scene's words in chunks of up to 3 (breaking at punctuation); the word being said lights up
const smCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  smBigLabel(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = smEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]/g, ''), num = /\d/.test(clean); return `<span class="${num ? 'num' : ''}${SM_HOT.test(clean) ? ' num' : ''}">${x.w.replace(/^¿/, '¿')}</span>`; }).join(' ')); e.className = 'sm-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); });
};
const smK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const smSc = (id: string) => (SCENES.scenes as Scene[]).find((x) => x.id === id)!;
const smE = (t: number, t0: number, d = 0.5) => p3Ramp(t, t0, t0 + d);
const smCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38) => smLook(smMix(a, b, p3Smooth(u)), smMix(ta, tb, p3Smooth(u)), fov, t);
const smGray = (k: number) => (SM.st.grade.uniforms.uGray.value = k);
// a discreet counter chip: from a to b (integers) between t0 and t1, formatted by fmt
const smCounter = (w: World, t0: number, t1: number, a: number, b: number, fmt: (n: number) => string, top = 330, until = 0, size = 58, col = '#f2c14e') => {
  const e = smEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`, `<div style="font:900 ${size}px/1 ${SM_MONO2};color:${col};background:rgba(10,8,6,0.72);border:3px solid ${col};border-radius:12px;padding:10px 26px">${fmt(a)}</div>`);
  const d = e.firstChild as HTMLElement, o = { n: a }; w.tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t0 - 0.2);
  w.tl.fromTo(o, { n: a }, { n: b, duration: t1 - t0, ease: 'power1.in', onUpdate: () => { d.textContent = fmt(Math.round(o.n)); } }, t0); if (until) w.tl.to(e, { opacity: 0, duration: 0.25 }, until); };
const SM_MONO2 = "'DejaVu Sans Mono', monospace";
const SM_HOT = /^(somerton|tamam|shud|fin|etiquetas|nadie|veneno|maleta|código|codigo|espías|espias|enfermera|webb|carl|rubaiyat)$/i;
const smName = (w: World, name: string, sub: string, note: string, at: number, top = 1000) => {
  const b = smEl(w, `position:absolute;left:90px;top:${top}px;width:900px;opacity:0`, `<div style="display:inline-block;background:rgba(8,10,16,0.85);border-left:12px solid #2f9e5b;padding:18px 30px 20px"><div style="font:900 80px/1 ${SM_FONT};color:#fff">${name}</div><div style="font:800 36px/1.3 ${SM_FONT};color:#f2c14e;letter-spacing:2px;margin-top:8px">${sub}</div><div style="font:700 28px/1.3 ${SM_FONT};color:#9fd8b0;letter-spacing:3px;margin-top:6px">${note}</div></div>`);
  w.tl.fromTo(b, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out' }, at); };
const SM_CASE: Vec3 = [SM_ST[0] + 0.3, 1.11, -1.15], SM_REP: Vec3 = [SM_OF[0] + 0.55, 0.985, -1.0], SM_POCK: Vec3 = [SM_OF[0] - 0.35 + 0.13 * Math.cos(0.2) - 0.36 * Math.sin(0.2), 1.02, -1.2 - 0.36 * Math.cos(0.2) - 0.13 * Math.sin(0.2)];
const smBeachWide = (t: number, u: number, a: Vec3, b: Vec3) => smCam(t, a, b, [0, 1.0, 2.6], [0, 0.9, 2.8], u, 40);
const SM_SHOTS = [
  // 1 — hook: dawn on Somerton beach, the man far away against the wall; the question at frame 0
  { id: 'intro', html(w: World, s: Scene) { smCaptions(w, s);
      const b = smBox(w, 620, smPill('#f2c14e', '#141210', '¿QUIÉN ERA', 100) + smPill('#b3121c', '#ffffff', 'ESTE HOMBRE?', 96));
      w.tl.fromTo(b, { scale: 1.3, opacity: 1, rotation: -5 }, { scale: 1, opacity: 1, rotation: -2, duration: 0.22, ease: 'back.out(1.8)' }, 0); w.tl.to(b, { opacity: 0, y: -40, duration: 0.3 }, s.t1 - 0.4); },
    fn(t: number, u: number, s: Scene) { smManAt(); smFogAt(t, [0, 0, -10], 0.6, 0.25); smBeachWide(t, u, [10, 3.4, -15], [7, 2.6, -11]); } },
  // 2 — a hidden scrap and two words: the paper unrolls, Tamám Shud
  { id: 'papel', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'DOS PALABRAS', smK(s, 'dos'), 1000, '#f2c14e', '#141210', smK(s, 'tamam') - 0.2, 80); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_SCRAP, 60, [-0.3, 1.2, 0.2], 0.4); smScrapAt(smE(t, smK(s, 'papel'), smK(s, 'tamam') - smK(s, 'papel'))); smDust(t, SM_SCRAP, 0.4, 0.6);
      smCam(t, [SM_SCRAP[0] + 0.05, 1.42, SM_SCRAP[2] + 0.3], [SM_SCRAP[0] + 0.02, 1.3, SM_SCRAP[2] + 0.2], SM_SCRAP, SM_SCRAP, u, 36); } },
  // 3 — a man with no name, no documents: from the top of the wall, behind him
  { id: 'sinnombre', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'SIN NOMBRE', smK(s, 'nombre'), 640, '#f4e6c4', '#141210', 0, 80, -3); smTag(w, 'SIN DOCUMENTOS', smK(s, 'documentos'), 800, '#b3121c', '#ffffff', 0, 76, 2); },
    fn(t: number, u: number, s: Scene) { smManAt(); smCam(t, [5.2, 1.7, -3.2], [4.2, 1.5, -2.3], [0, 0.8, 3.3], [0, 0.8, 3.3], u, 36); } },
  // 4 — and all the labels torn from his clothes
  { id: 'etiquetas', html(w: World, s: Scene) { smCaptions(w, s); smStamp(w, 'ETIQUETAS ARRANCADAS', smK(s, 'arrancadas') + 0.05, 1000, '#d9262f', 70); },
    fn(t: number, u: number, s: Scene) { smSky('in'); SM.case.set(1); smKey(SM_CASE, 60, [-0.4, 1.4, 0.4], 0.5); smCam(t, smSt(1.2, 2.25, 0.0), smSt(0.95, 2.05, -0.25), [SM_CASE[0], 1.16, SM_CASE[2] + 0.05], [SM_CASE[0] - 0.05, 1.16, SM_CASE[2] + 0.05], u, 38); } },
  // 5 — Adelaide, Australia, 1 December 1948: the beach, crane up
  { id: 'adelaida', html(w: World, s: Scene) { smCaptions(w, s); smCard(w, '1948', '1 DE DICIEMBRE · ADELAIDA', smK(s, 'n1948') - 0.15, 520); },
    fn(t: number, u: number, s: Scene) { smManAt(); smFogAt(t, [0, 0, -10], 0.5, 0.2); smCam(t, [-12, 1.2, -16], [-14, 7, -24], [0, 1.2, 2], [0, 1.0, 2], u, 42); } },
  // 6 — on Somerton beach some walkers saw a man resting against the wall
  { id: 'playa', html(w: World, s: Scene) { smCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { smManAt(); const k = smE(t, smK(s, 'muro') - 0.6, 0.8); smAt(SM.walkers[0], [-7 + 4 * u, 0, -3.2], Math.PI / 2, { t, walk: 1 - k * 0.6, head: [0, -1.1 * k] }); smAt(SM.walkers[1], [-7.7 + 4 * u, 0, -2.6], Math.PI / 2, { t: t + 0.5, walk: 1 - k * 0.6, head: [0, -1.0 * k] });
      smCam(t, [-9, 1.7, -11], [-6.5, 1.6, -10], [-4, 1.0, -2], [-1.5, 0.9, 0.8], u, 40); } },
  // 7 — well dressed, suit and tie: from above, behind him
  { id: 'vestido', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'TRAJE', smK(s, 'traje'), 760, '#f4e6c4', '#141210', 0, 80, -3); smTag(w, 'CORBATA', smK(s, 'corbata'), 900, '#f4e6c4', '#141210', 0, 80, 2); },
    fn(t: number, u: number, s: Scene) { smManAt(); smCam(t, [-3.4, 1.5, 1.2], [-2.6, 1.3, 1.7], [0, 0.7, 3.3], [0, 0.65, 3.35], u, 36); } },
  // 8 — he seemed asleep; he wasn't: slow push, the color drains
  { id: 'dormido', html(w: World, s: Scene) { smCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { smManAt(); SM.st.grade.uniforms.uGray.value = 0.7 * smE(t, smK(s, 'no') - 0.2, 0.6); smCam(t, [0.6, 6.2, 4.4], [0.2, 4.8, 4.1], [0, 0.5, 2.9], [0, 0.5, 3.1], u, 36); } },
  // 9 — no wallet, no passport: the police by the wall
  { id: 'cartera', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'SIN CARTERA', smK(s, 'cartera'), 860, '#b3121c', '#ffffff', 0, 76, -3); smTag(w, 'SIN PASAPORTE', smK(s, 'pasaporte'), 1000, '#b3121c', '#ffffff', 0, 76, 2); },
    fn(t: number, u: number, s: Scene) { smManAt(); smAt(SM.cops[0], [1.5, 0, 2.0], -2.3, { aR: [0.5, 0, 0.7], lean: 0.25, head: [0.4, 0] }); smAt(SM.cops[1], [-1.6, 0, 1.6], 2.5, { head: [0.3, 0] }); smAt(SM.det, [0.2, 0, 0.6], Math.PI, { aR: [0.9, 0, 1.4], aL: [0.9, 0, 1.4], head: [0.4, 0] });
      smCam(t, [6, 2.4, -7], [4.6, 2.1, -6], [0, 1.0, 2.2], [0, 1.0, 2.4], u, 40); } },
  // 10 — and here comes the first strange detail: his clothes under the lamp
  { id: 'detalle', html(w: World, s: Scene) { smCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(smOf(-0.35, 0.99, -1.2), 60, [-0.4, 1.6, 0.3], 0.5); smDust(t, smOf(-0.3, 1.0, -1.2), 0.7);
      smCam(t, smOf(0.8, 2.4, 1.2), smOf(0.2, 2.0, 0.2), smOf(-0.3, 1.0, -1.2), smOf(-0.3, 0.99, -1.2), u, 40); } },
  // 11 — someone had cut the labels off his clothes
  { id: 'cortado', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'ALGUIEN LAS CORTÓ', smK(s, 'cortado'), 1000, '#b3121c', '#ffffff', 0, 76); },
    fn(t: number, u: number, s: Scene) { smSky('in'); SM.case.set(1); smKey(SM_CASE, 70, [-0.3, 1.2, 0.3], 0.4); smCam(t, [SM_CASE[0] + 0.15, 2.1, SM_CASE[2] + 0.75], [SM_CASE[0] + 0.05, 1.9, SM_CASE[2] + 0.6], [SM_CASE[0], 1.16, SM_CASE[2] + 0.02], [SM_CASE[0] - 0.05, 1.16, SM_CASE[2]], u, 38); } },
  // 12 — nobody recognised him, no country claimed him: the board, the unknown man
  { id: 'nadie', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'NADIE LO RECONOCIÓ', smK(s, 'nadie'), 860, '#f4e6c4', '#141210', 0, 66, -3); smTag(w, 'NINGÚN PAÍS LO RECLAMÓ', smK(s, 'pais') - 0.15, 1000, '#b3121c', '#ffffff', 0, 62, 2); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM.hub, 50, [0.3, 1.2, 2.8], 0.5); smCam(t, smOf(0.6, 2.5, -1.2), smOf(0.6, 2.55, -2.0), SM.hub, SM.hub, u, 40); } },
  // 13 — the doctors could not say for certain what he died of: the medical report
  { id: 'medicos', html(w: World, s: Scene) { smCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smFlat(SM.report, SM_REP, -0.06); smKey(SM_REP, 55, [-0.4, 1.4, 0.2], 0.5);
      smCam(t, [SM_REP[0] + 0.2, 2.6, SM_REP[2] + 0.7], [SM_REP[0] + 0.1, 2.3, SM_REP[2] + 0.4], [SM_REP[0], 0.99, SM_REP[2]], [SM_REP[0], 0.99, SM_REP[2] - 0.02], u, 40); } },
  // 14 — they suspected poison, but never found it
  { id: 'veneno', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, '¿VENENO?', smK(s, 'veneno'), 860, '#f2c14e', '#141210', 0, 90); smStamp(w, 'NUNCA LO ENCONTRARON', smK(s, 'nunca') + 0.1, 1000, '#d9262f', 66); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smFlat(SM.report, SM_REP, -0.06); smKey(SM_REP, 55, [-0.4, 1.4, 0.2], 0.5);
      smCam(t, [SM_REP[0] + 0.05, 1.85, SM_REP[2] + 0.45], [SM_REP[0], 1.7, SM_REP[2] + 0.4], [SM_REP[0], 0.99, SM_REP[2] + 0.12], [SM_REP[0], 0.99, SM_REP[2] + 0.12], u, 38); } },
  // 15 — weeks later, at the railway station, a suitcase he had left: the cloakroom
  { id: 'maleta', html(w: World, s: Scene) { smCaptions(w, s); smCard(w, 'ESTACIÓN', 'ADELAIDE · ENERO 1949', smK(s, 'estacion') - 0.15, 420, smK(s, 'maleta') + 0.8, 120); smTag(w, 'UNA MALETA', smK(s, 'maleta'), 1000, '#f2c14e', '#141210', 0, 80); },
    fn(t: number, u: number, s: Scene) { smSky('in'); SM.stClock.set('11:05'); smAt(SM.clerk, smSt(-0.6, 0, -2.1), 0.2, { aR: [0.7, 0, 0.9], head: [0.3, 0] }); smKey(SM_CASE, 40, [-0.5, 2.0, 0.6], 0.5);
      smCam(t, smSt(2.6, 2.4, 3.6), smSt(1.4, 1.9, 1.4), smSt(0, 1.6, -1.6), SM_CASE, u, 40); } },
  // 16 — inside, more clothes, also without labels: it opens
  { id: 'dentro', html(w: World, s: Scene) { smCaptions(w, s); smStamp(w, 'TAMBIÉN SIN ETIQUETAS', smK(s, 'sin') + 0.1, 1000, '#d9262f', 66); },
    fn(t: number, u: number, s: Scene) { smSky('in'); SM.case.set(smE(t, s.t0 + 0.1, 1.0)); smKey(SM_CASE, 60, [-0.4, 1.4, 0.4], 0.5);
      smCam(t, smSt(1.5, 2.3, 0.6), smSt(1.0, 2.1, -0.05), [SM_CASE[0], 1.2, SM_CASE[2]], [SM_CASE[0], 1.15, SM_CASE[2] + 0.02], u, 40); } },
  // 17 — but then the police found something tiny: the trousers and the magnifier
  { id: 'policia', html(w: World, s: Scene) { smCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_POCK, 60, [-0.3, 1.4, 0.3], 0.45); SM.mag.visible = true; SM.mag.position.set(SM_POCK[0] + 0.35 - 0.3 * u, 1.18, SM_POCK[2] + 0.1); SM.mag.rotation.set(-1.25, 0, 0.5);
      smCam(t, smOf(0.4, 2.2, 0.5), smOf(0, 1.75, -0.4), SM_POCK, SM_POCK, u, 40); } },
  // 18 — a secret pocket with a rolled paper: the fob pocket glows, the tiny roll
  { id: 'bolsillo', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'BOLSILLO SECRETO', smK(s, 'bolsillo'), 1000, '#f2c14e', '#141210', 0, 76); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_POCK, 60, [-0.3, 1.2, 0.3], 0.4); SM.trousers.set(smE(t, smK(s, 'bolsillo') - 0.3, 0.4) * (0.75 + 0.25 * Math.sin(t * 5)));
      const kp = smE(t, smK(s, 'papel') - 0.3, 0.5); SM.roll.visible = kp > 0.01; SM.roll.position.set(SM_POCK[0] + 0.08 * kp, SM_POCK[1] + 0.005 + 0.02 * kp, SM_POCK[2] + 0.05 * kp); SM.roll.rotation.set(Math.PI / 2, 0, 0.2); SM.roll.scale.setScalar(Math.max(0.01, kp));
      smCam(t, [SM_POCK[0] + 0.15, 1.75, SM_POCK[2] + 0.75], [SM_POCK[0] + 0.08, 1.5, SM_POCK[2] + 0.45], SM_POCK, [SM_POCK[0] + 0.04, SM_POCK[1], SM_POCK[2] + 0.03], u, 36); } },
  // 19 — Tamám Shud: it means "finished", "the end"
  { id: 'tamam', html(w: World, s: Scene) { smCaptions(w, s); smCard(w, '«EL FIN»', 'TERMINADO', smK(s, 'fin') - 0.5, 380, 0, 150); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_SCRAP, 65, [-0.3, 1.2, 0.2], 0.35); smScrapAt(smE(t, s.t0, smK(s, 'tamam') - s.t0 + 0.3)); smDust(t, SM_SCRAP, 0.4, 0.6);
      smCam(t, [SM_SCRAP[0] + 0.02, 1.36, SM_SCRAP[2] + 0.22], [SM_SCRAP[0] + 0.02, 1.27, SM_SCRAP[2] + 0.16], SM_SCRAP, SM_SCRAP, u, 34); } },
  // 20 — the last page of a book of Persian poems, the Rubaiyat of Omar Khayyam
  { id: 'rubaiyat', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'RUBAIYAT · OMAR JAYAM', smK(s, 'rubaiyat') - 0.1, 1000, '#2f6a4a', '#f4e6c4', 0, 62); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_BOOK, 60, [-0.3, 1.4, 0.3], 0.45); smBookAt(smE(t, smK(s, 'persa') - 0.2, 1.2)); smDust(t, SM_BOOK, 0.5, 0.7);
      smCam(t, [SM_BOOK[0] + 0.25, 1.6, SM_BOOK[2] + 0.55], [SM_BOOK[0] + 0.12, 1.45, SM_BOOK[2] + 0.35], [SM_BOOK[0] + 0.07, 1.0, SM_BOOK[2]], [SM_BOOK[0] + 0.05, 1.0, SM_BOOK[2]], u, 36); } },
  // 21 — and here is the detail that turned the case into a legend: the esplanade at night
  { id: 'leyenda', html(w: World, s: Scene) { smCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { smSky('night'); smFogAt(t, [0, 2.6, 14], 0.6, 0.2); smCam(t, [8, 3.6, 4.2], [4, 3.5, 5.0], [-6, 3.4, 10], [-6, 3.4, 9], u, 42); } },
  // 22 — months later someone handed the police a copy of that book, found in a car
  { id: 'coche', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'MESES DESPUÉS', s.t0 + 0.1, 860, '#f4e6c4', '#141210', 0, 70, -3); smTag(w, 'EN UN COCHE', smK(s, 'coche'), 1000, '#f2c14e', '#141210', 0, 80, 2); },
    fn(t: number, u: number, s: Scene) { smSky('night'); smAt(SM.cops[0], [-3.4, 2.6, 9.4], -Math.PI / 2, { aR: [0.6, 0, 0.6], head: [0.25, 0] }); smCam(t, [4, 5.2, 1.6], [2.5, 4.9, 2.4], [-6, 3.2, 9], [-6, 3.2, 9], u, 40); } },
  // 23 — it was missing exactly that page
  { id: 'pagina', html(w: World, s: Scene) { smCaptions(w, s); smStamp(w, 'FALTA LA ÚLTIMA PÁGINA', smK(s, 'pagina') + 0.05, 1000, '#d9262f', 62); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_BOOK, 60, [-0.3, 1.4, 0.3], 0.45); smBookAt(1); smCam(t, [SM_BOOK[0] + 0.14, 1.65, SM_BOOK[2] + 0.5], [SM_BOOK[0] + 0.1, 1.5, SM_BOOK[2] + 0.38], [SM_BOOK[0] + 0.07, 1.0, SM_BOOK[2]], [SM_BOOK[0] + 0.07, 1.0, SM_BOOK[2] - 0.02], u, 36); } },
  // 24 — on the back cover, five lines of meaningless letters and a phone number
  { id: 'codigo', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, '5 LÍNEAS DE LETRAS', smK(s, 'cinco'), 860, '#f2c14e', '#141210', 0, 70, -3); smTag(w, 'UN TELÉFONO', smK(s, 'telefono'), 1000, '#b3121c', '#ffffff', 0, 76, 2); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_BOOK, 60, [-0.3, 1.4, 0.3], 0.45); smBookAt(0, SM_BOOK, true);
      smCam(t, [SM_BOOK[0] + 0.07, 1.48, SM_BOOK[2] + 0.18], [SM_BOOK[0] + 0.07, 1.38, SM_BOOK[2] + 0.12], [SM_BOOK[0] + 0.07, 1.0, SM_BOOK[2] + 0.01], [SM_BOOK[0] + 0.07, 1.0, SM_BOOK[2]], u, 36); } },
  // 25 — a code? a spy message? the board
  { id: 'espias', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, '¿UN CÓDIGO?', smK(s, 'codigo') - 0.1, 860, '#f2c14e', '#141210', 0, 84, -3); smTag(w, '¿ESPÍAS?', smK(s, 'espias') - 0.1, 1000, '#b3121c', '#ffffff', 0, 84, 2); },
    fn(t: number, u: number, s: Scene) { smSky('in'); const P = SM.cardP[3]; smKey(P, 50, [0.2, 1.2, 2.6], 0.4); smCam(t, [P[0] - 0.4, P[1] + 0.2, -1.6], [P[0] - 0.2, P[1] + 0.1, -2.2], P, P, u, 40); } },
  // 26 — cryptographers tried for decades; nobody cracked it: the magnifier over the letters
  { id: 'cripto', html(w: World, s: Scene) { smCaptions(w, s); smStamp(w, 'SIN DESCIFRAR', smK(s, 'nadie') + 0.05, 1000, '#d9262f', 90); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_BOOK, 60, [-0.3, 1.4, 0.3], 0.45); smBookAt(0, SM_BOOK, true); SM.mag.visible = true; SM.mag.position.set(SM_BOOK[0] + 0.02 + 0.12 * Math.sin(t * 0.8), 1.12, SM_BOOK[2] - 0.02 + 0.04 * Math.cos(t * 0.6)); SM.mag.rotation.set(-1.4, 0, 0.4);
      smCam(t, [SM_BOOK[0] + 0.12, 1.6, SM_BOOK[2] + 0.4], [SM_BOOK[0] + 0.1, 1.55, SM_BOOK[2] + 0.3], [SM_BOOK[0] + 0.07, 1.0, SM_BOOK[2]], [SM_BOOK[0] + 0.07, 1.0, SM_BOOK[2]], u, 36); } },
  // 27 — the number led to a nurse who lived near the beach: a lit window at night
  { id: 'enfermera', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'UNA ENFERMERA', smK(s, 'enfermera'), 1000, '#f4e6c4', '#141210', 0, 80); },
    fn(t: number, u: number, s: Scene) { smSky('night'); SM.windows.forEach((m: any, i: number) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = i === 8 ? 3 : 0.25)); smAt(SM.walkers[1], [-0.9, 2.6, 17.7], Math.PI, { aR: [0.2, 0, 0.3], head: [0.1, 0.15] }); smCam(t, [6, 3.8, 4.4], [4, 3.9, 6.2], [-2, 4.6, 18.5], [-2, 4.6, 18.5], u, 40); } },
  // 28 — she said she didn't know the man; but her reaction…
  { id: 'dijo', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, '"NO LO CONOZCO"', smK(s, 'conocer'), 1000, '#f4e6c4', '#141210', 0, 76); },
    fn(t: number, u: number, s: Scene) { smSky('night'); SM.windows.forEach((m: any, i: number) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = i === 8 ? 3 : 0.2)); smAt(SM.walkers[1], [-0.4, 2.6, 17.6], 0, { aR: [0.2, 0, 0.3], head: [-0.1, 0.1] }); smCam(t, [0.2, 4.0, 9.0], [-0.3, 4.1, 11.0], [-1.2, 4.1, 18.2], [-1.2, 4.1, 18.2], u, 36); } },
  // 29 — according to investigators, convinced nobody: the board, the nurse's card
  { id: 'reaccion', html(w: World, s: Scene) { smCaptions(w, s); smStamp(w, 'NO CONVENCIÓ', smK(s, 'nadie') + 0.05, 1000, '#d9262f', 90); },
    fn(t: number, u: number, s: Scene) { smSky('in'); const P = SM.cardP[4]; smKey(P, 50, [0.2, 1.2, 2.6], 0.4); smCam(t, [P[0] + 0.3, P[1] + 0.3, -1.4], [P[0] + 0.1, P[1] + 0.2, -2.2], P, P, u, 40); } },
  // 30 — more than 70 years went by: the empty beach at dawn
  { id: 'setenta', html(w: World, s: Scene) { smCaptions(w, s); smCard(w, '+70', 'AÑOS DESPUÉS', smK(s, 'n70') - 0.2, 520, 0, 200); },
    fn(t: number, u: number, s: Scene) { smFogAt(t, [0, 0, -10], 0.7, 0.25); smCam(t, [6, 2, -10], [9, 4, -14], [0, 1, 3], [0, 1.4, 3], u, 42); } },
  // 31 — in 2021 the body was exhumed to analyse his DNA: the helix builds
  { id: 'adn', html(w: World, s: Scene) { smCaptions(w, s); smCard(w, '2021', 'ANÁLISIS DE ADN', smK(s, 'n2021') - 0.15, 340, 0, 170); },
    fn(t: number, u: number, s: Scene) { smSky('in'); SM.helix.set(t, smE(t, s.t0 + 0.3, 3.0)); smCam(t, smLb(1.6, 2.4, 3.6), smLb(0.8, 2.1, 2.2), smLb(-0.3, 1.9, -1.4), smLb(-0.3, 2.0, -1.4), u, 40); } },
  // 32 — in 2022 researchers announced they finally had a name: the screen
  { id: 'anuncio', html(w: World, s: Scene) { smCaptions(w, s); smCard(w, '2022', 'UN EQUIPO DE INVESTIGADORES', smK(s, 'n2022') - 0.15, 340, 0, 170); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smCam(t, smLb(-0.6, 2.2, 1.6), smLb(0.2, 2.1, 0.6), smLb(1.0, 2.0, -3.85), smLb(1.0, 2.0, -3.85), u, 40); } },
  // 33 — Carl Webb, an electrical engineer from Melbourne: the name card on the board
  { id: 'webb', html(w: World, s: Scene) { smCaptions(w, s); smName(w, 'CARL WEBB', 'INGENIERO ELÉCTRICO · MELBOURNE', 'SEGÚN INVESTIGADORES (2022)', smK(s, 'carl'), 330); },
    fn(t: number, u: number, s: Scene) { smSky('in'); const k = smE(t, smK(s, 'carl') - 0.2, 0.3); SM.hubName.visible = k > 0.01; SM.hubName.scale.setScalar(0.3 + 0.7 * k); smKey(SM.hub, 55, [0.2, 1.2, 2.6], 0.45);
      smCam(t, smOf(0.6, 2.15, -1.6), smOf(0.6, 2.15, -2.1), smOf(0.6, 2.15, -3.8), smOf(0.6, 2.15, -3.8), u, 40); } },
  // 34 — the man has a name; but the mystery isn't over: back to the beach
  { id: 'misterio', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, 'EL MISTERIO SIGUE', smK(s, 'misterio'), 1000, '#b3121c', '#ffffff', 0, 76); },
    fn(t: number, u: number, s: Scene) { smManAt(); smFogAt(t, [0, 0, -10], 0.5, 0.25); smBeachWide(t, u, [-7, 2.4, -10], [-5, 2.0, -7]); } },
  // 35 — why tear off the labels? what do the letters mean? the board with question marks
  { id: 'preguntas', html(w: World, s: Scene) { smCaptions(w, s); smTag(w, '¿LAS ETIQUETAS?', smK(s, 'etiquetas') - 0.1, 860, '#f2c14e', '#141210', 0, 76, -3); smTag(w, '¿LAS LETRAS?', smK(s, 'letras') - 0.1, 1000, '#b3121c', '#ffffff', 0, 76, 2); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(smOf(0.6, 2.4, -3.8), 45, [0.3, 1.4, 3.2], 0.7); SM.hubName.visible = true; [1, 3].forEach((c, i) => smQ(t, i, [SM.cardP[c][0], SM.cardP[c][1] + 0.45, -3.5], smE(t, smK(s, i ? 'letras' : 'etiquetas') - 0.2, 0.3), 0.45));
      smCam(t, smOf(0.6, 2.4, 2.4), smOf(0.6, 2.4, 1.6), smOf(0.6, 2.4, -3.8), smOf(0.6, 2.4, -3.8), u, 44); } },
  // 36 — and why would someone keep, hidden… the rolled scrap under the lamp
  { id: 'guardaria', html(w: World, s: Scene) { smCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_POCK, 60, [-0.3, 1.2, 0.3], 0.35); SM.trousers.set(0.6 + 0.3 * Math.sin(t * 4)); smDust(t, SM_POCK, 0.4, 0.6);
      smCam(t, [SM_POCK[0] - 0.3, 1.9, SM_POCK[2] + 0.9], [SM_POCK[0] - 0.1, 1.6, SM_POCK[2] + 0.55], SM_POCK, SM_POCK, u, 36); } },
  // 37 — a paper that only said "the end"? it unrolls; the camera rises; the title
  { id: 'final', html(w: World, s: Scene) { const last = WORDS[WORDS.length - 1].t1; smCaptions(w, s, s.t0, last + 0.4); smBlack(w, last + 0.15, last + 0.9, 0.75);
      const ttl = smEl(w, `position:absolute;left:0;top:640px;width:1080px;text-align:center;opacity:0;color:#f4e6c4`,
        `<div style="font:900 108px/1.02 ${SM_SERIF};letter-spacing:2px;text-shadow:0 8px 40px rgba(0,0,0,1)">EL HOMBRE<br>DE SOMERTON</div><div style="width:420px;height:4px;background:#b3121c;margin:34px auto"></div><div style="font:800 54px/1.2 ${SM_FONT};color:#f2c14e">¿POR QUÉ<br>«EL FIN»?</div><div style="font:700 34px/1.3 ${SM_FONT};color:#c9bfa8;margin-top:28px;letter-spacing:4px">ADELAIDA · 1948</div>`);
      w.tl.fromTo(ttl, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, last + 0.35); },
    fn(t: number, u: number, s: Scene) { smSky('in'); smKey(SM_SCRAP, 60, [-0.3, 1.2, 0.2], 0.4); smScrapAt(smE(t, s.t0 + 0.2, smK(s, 'fin') - s.t0)); smDust(t, SM_SCRAP, 0.5, 0.6);
      const v = p3Smooth(u); smLook(smMix([SM_SCRAP[0] + 0.02, 1.3, SM_SCRAP[2] + 0.18], smOf(1.4, 2.6, 1.6), v), smMix(SM_SCRAP, smOf(0, 1.0, -1.3), v), p3Lerp(34, 42, v), t); } },
];
smShots(SM_SHOTS as any[], (t, u, shot: any, s) => { smRest(t); shot.fn(t, u, s); });
