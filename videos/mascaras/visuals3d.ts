// Scenes of "Las Máscaras de Plomo": each one only assembles the world (world3d.ts). Every shot moves the camera.

// ---- HTML on top of the 3D
const mlEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const mlPill = (bg: string, fg: string, txt: string, size = 96, font = ML_FONT) => `<div style="font:900 ${size}px/1 ${font};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.5);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const mlBox = (w: World, top: number, inner: string) => mlEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0`, inner);
const mlTag = (w: World, txt: string, at: number, top = 1080, bg = '#f2c14e', fg = '#141210', until = 0, size = 84, rot = -2) => {
  const b = mlBox(w, top, mlPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const mlStamp = (w: World, txt: string, at: number, top = 1040, col = '#d9262f', size = 104, until = 0) => {
  const b = mlEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 ${ML_FONT};letter-spacing:3px;color:${col};border:10px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(12,10,8,0.6);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -7, duration: 0.17, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
// a big serif date / word, like a documentary card
const mlCard = (w: World, big: string, small: string, at: number, top = 620, until = 0, size = 190) => {
  const b = mlEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;color:#f4e6c4;text-shadow:0 6px 30px rgba(0,0,0,0.9)`,
    `<div style="font:900 ${size}px/1 ${ML_SERIF};letter-spacing:4px">${big}</div><div style="font:800 46px/1.2 ${ML_FONT};letter-spacing:10px;color:#f2c14e;margin-top:10px">${small}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.25, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'power3.out' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.3 }, until);
};
const mlFlash = (w: World, at: number, op = 0.6, col = '#ffffff') => {
  const f = mlEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.4 }, at + 0.04);
};
const mlBlack = (w: World, a: number, b: number, op = 1) => { const f = mlEl(w, 'position:absolute;inset:0;background:#000;opacity:0'); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: b - a, ease: 'power1.in' }, a); return f; };
const mlBigLabel = () => { if (document.getElementById('ml-style')) return; const st = document.createElement('style'); st.id = 'ml-style';
  st.textContent = `.label { font-size: 34px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(12,10,8,0.75) !important; color: #f2c14e !important; border: 3px solid #f2c14e; letter-spacing: 6px !important; font-family: ${ML_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.9); } .ml-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 66px/1.12 ${ML_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .ml-cap span { display:inline-block; margin: 0 9px; }
  .ml-cap .num { color:#f2c14e }`; document.head.appendChild(st); };
// subtitles: the scene's words in chunks of up to 3 (breaking at punctuation); the word being said lights up
const ML_HOT = /^(máscaras|máscara|plomo|cápsulas|señal|metales|metal|nota|nunca|causa|determinada|esperar|1966)$/i;
const mlCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  mlBigLabel(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = mlEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]/g, ''), num = /\d/.test(clean); return `<span class="${num ? 'num' : ''}${ML_HOT.test(clean) ? ' num' : ''}">${x.w.replace(/^¿/, '¿')}</span>`; }).join(' ')); e.className = 'ml-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); });
};
const mlK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const mlSc = (id: string) => (SCENES.scenes as Scene[]).find((x) => x.id === id)!;
const mlE = (t: number, t0: number, d = 0.5) => p3Ramp(t, t0, t0 + d);
const mlCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38) => mlLook(mlMix(a, b, p3Smooth(u)), mlMix(ta, tb, p3Smooth(u)), fov, t);
const mlGray = (k: number) => (ML.st.grade.uniforms.uGray.value = k);
// the street at night: lamps lit, fog, a little drizzle, the lamp lights near the camera
const mlNight = (t: number, z = -10, fog = 1, rain = 0.3) => { mlFogAt(t, z, fog); mlRain(t, [0, 0, z + 12], rain); };
// a discreet counter chip: from a to b (integers) between t0 and t1, formatted by fmt
const mlCounter = (w: World, t0: number, t1: number, a: number, b: number, fmt: (n: number) => string, top = 330, until = 0, size = 58, col = '#f2c14e') => {
  const e = mlEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`, `<div style="font:900 ${size}px/1 ${ML_MONO};color:${col};background:rgba(10,8,6,0.72);border:3px solid ${col};border-radius:12px;padding:10px 26px">${fmt(a)}</div>`);
  const d = e.firstChild as HTMLElement, o = { n: a }; w.tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t0 - 0.2);
  w.tl.fromTo(o, { n: a }, { n: b, duration: t1 - t0, ease: 'power1.in', onUpdate: () => { d.textContent = fmt(Math.round(o.n)); } }, t0); if (until) w.tl.to(e, { opacity: 0, duration: 0.25 }, until); };


const mlStorm = (t: number, k = 1, c: Vec3 = [0, 2, 0]) => { mlSky('storm'); mlFogAt(t, 12, k, 0, 1.6); mlRain(t, c, k); };
const mlMaskP = (i: number): Vec3 => { const m = ML.masks[i].position; return [m.x, m.y, m.z]; };
const ML_NOTE_T: Vec3 = [ML_PL[0], 0.99, -0.3]; const ML_NS = 2.4; // the notebook on the police table, scaled up
const mlTableNote = (n: number, hi = 0) => { mlKey(mlPl(0, 0.98, -0.3), 45, [-0.5, 1.8, 0.4]); mlNoteAt(ML_NOTE_T, n, hi, 0, ML_NS); };
const mlTableMasks = () => ML.masks.forEach((m: any, i: number) => { m.visible = true; m.position.set(...mlPl(-0.95 + i * 1.9, 0.995, 0.12)); m.rotation.set(0, i ? 0.4 : -0.4, 0); });
// a big handwritten line on screen (Spanish translation of the note's line)
const mlLine = (w: World, txt: string, at: number, top = 560, until = 0, col = '#f4e6c4') => { const e = mlEl(w, `position:absolute;left:60px;width:960px;top:${top}px;text-align:center;opacity:0;font:italic 800 74px/1.15 ${ML_SERIF};color:${col};text-shadow:0 6px 26px rgba(0,0,0,0.95)`, txt);
  w.tl.fromTo(e, { opacity: 0, filter: 'blur(10px)', y: 20 }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.5, ease: 'power2.out' }, at); if (until) w.tl.to(e, { opacity: 0, duration: 0.25 }, until); };

const ML_SHOTS = [
  // 1 — hook: a dark hill in the rain; the camera moves through the grass to two still shapes; the note; the masks
  { id: 'intro', html(w: World, s: Scene) { mlCaptions(w, s);
      const b = mlBox(w, 1030, mlPill('#f2c14e', '#141210', '¿QUÉ SEÑAL', 96) + mlPill('#b3121c', '#ffffff', 'ESTABAN ESPERANDO?', 74));
      w.tl.fromTo(b, { scale: 1.25, opacity: 1, rotation: -5 }, { scale: 1, opacity: 1, rotation: -2, duration: 0.22, ease: 'back.out(1.8)' }, 0); w.tl.to(b, { opacity: 0, y: -40, duration: 0.3 }, 3.0); },
    fn(t: number, u: number, s: Scene) { mlStorm(t, 1); mlFound(); const kn = mlK(s, 'nota') - 0.15, ks = mlK(s, 'senal') - 0.1;
      if (t < kn) { const v = p3Clamp(t / kn), cx = 3.6 - 1.2 * v, cz = 13 - 7 * v; mlLook([cx, mlHill(cx, cz) + 1.3 + 0.3 * v, cz], [0.6, mlHill(0.6, -1.2) + 0.4, -1.2], 40, t); }
      else if (t < ks) { const N = ML.note.position, L = mlLineAt([N.x, N.y, N.z], 4); ML.note.rotation.y = 0; ML.noteTex.paint('4|4'); mlTorch(0, [N.x + 0.8, N.y + 1.6, N.z + 0.6], [N.x, N.y, N.z]); mlLook([L[0] + 0.02, L[1] + 0.22, L[2] + 0.1], L, 34, t); }
      else { const v = p3Clamp((t - ks) / (s.t1 - ks)), M = mlMaskP(0); mlLook([M[0] + 0.0, M[1] + 0.85 - 0.15 * v, M[2] + 0.7 - 0.1 * v], [M[0] + 0.05, M[1], M[2] + 0.15], 36, t); } } },
  // 2 — what would you do if you found two men dead on a hill, in suits and raincoats, with lead masks?
  { id: 'q1', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'MÁSCARAS DE PLOMO', mlK(s, 'mascaras') + 0.05, 1060, '#f2c14e', '#141210', 0, 78); },
    fn(t: number, u: number, s: Scene) { mlSky('dusk'); mlFogAt(t, 8, 0.7, 0, 1.6); mlRain(t, [0, 2, 2], 0.4); mlFound(); const km = mlK(s, 'mascaras') - 0.2;
      if (t < km) { const v = p3Clamp((t - s.t0) / (km - s.t0)); mlLook([5.5 - 1.5 * v, 3.6 - 0.8 * v, 7.5 - 1.5 * v], [0.6, 1.4 + 0.3 * v, -1.2], 40, t); }
      else { const v = p3Clamp((t - km) / (s.t1 - km)), M = mlMaskP(1); mlLook([M[0] - 0.35, M[1] + 0.85 - 0.1 * v, M[2] + 0.6], [M[0] - 0.05, M[1], M[2] - 0.15], 36, t); } } },
  // 3 — and beside them a note: capsules, protect themselves with metal, wait for a signal
  { id: 'nota', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'CÁPSULAS', mlK(s, 'capsulas'), 1060, '#f2c14e', '#141210', 0, 84); mlTag(w, 'METAL', mlK(s, 'metal'), 900, '#cfd3da', '#141210', 0, 84, 2); mlTag(w, 'UNA SEÑAL', mlK(s, 'senal'), 740, '#b3121c', '#ffffff', 0, 84, -3); },
    fn(t: number, u: number, s: Scene) { mlStorm(t, 0.6); mlFound(); const N = ML.note.position; ML.noteTex.paint('4|0'); mlTorch(0, [N.x + 0.9, N.y + 1.7, N.z + 0.8], [N.x, N.y, N.z]);
      mlCam(t, [N.x + 0.5, N.y + 0.9, N.z + 0.8], [N.x + 0.1, N.y + 0.5, N.z + 0.35], [N.x, N.y, N.z], [N.x, N.y, N.z], u, 38); } },
  // 4 — Brazil, August 1966: dusk over the bay of Niterói, seen from the hill
  { id: 'brasil', html(w: World, s: Scene) { mlCaptions(w, s); mlCard(w, '1966', 'AGOSTO · BRASIL', mlK(s, 'n1966') - 0.15, 560); },
    fn(t: number, u: number, s: Scene) { mlSky('dusk'); mlFogAt(t, -20, 0.5, 0, 0); mlCam(t, [0, 3.2, 6], [-2, 5.5, 4], [0, -4, -60], [0, -6, -80], u, 44); } },
  // 5 — Miguel José Viana and Manoel Pereira da Cruz were electronics technicians: the radio and TV shop
  { id: 'hombres', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'MIGUEL JOSÉ VIANA', mlK(s, 'miguel'), 1060, '#f4e6c4', '#141210', 0, 62); mlTag(w, 'MANOEL PEREIRA DA CRUZ', mlK(s, 'manoel'), 900, '#f4e6c4', '#141210', 0, 58, 2); mlTag(w, 'TÉCNICOS EN ELECTRÓNICA', mlK(s, 'electronica'), 740, '#f2c14e', '#141210', 0, 58, -2); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); ML.men.forEach((p: any, i: number) => mlAt(p, mlSh(-0.7 + i * 1.3, 0, 0.35), Math.PI + (i ? 0.25 : -0.25), { aR: [0.9, 0, 0.9], head: [0.3, 0.15 * Math.sin(t * 0.6 + i)] }));
      mlAt(ML.clerk, mlSh(0.3, 0, -1.5), 0, { aR: [0.8, 0, 0.9], head: [0.2, 0] }); mlCam(t, mlSh(2.2, 1.9, 3.4), mlSh(1.2, 1.7, 2.5), mlSh(0, 1.3, -0.6), mlSh(0.2, 1.4, -0.4), u, 40); } },
  // 6 — they left home saying they'd buy equipment, but ended up on the Morro do Vintém, in Niterói
  { id: 'viaje', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'MORRO DO VINTÉM · NITERÓI', mlK(s, 'morro'), 1060, '#f2c14e', '#141210', 0, 60); },
    fn(t: number, u: number, s: Scene) { const km = mlK(s, 'morro') - 0.15;
      if (t < km) { mlSky('day'); const v = p3Clamp((t - s.t0) / (km - s.t0)); ML.men.forEach((p: any, i: number) => mlAt(p, mlBt(-4 + 4 * v + i * 0.8, 0.3, -3.0 - i * 0.3), Math.PI / 2, { t: t + i * 0.4, walk: 1 }));
        ML.trav.forEach((p: any, i: number) => mlAt(p, mlBt(-8 + i * 3, 0.3, -4.6 + (i % 2) * 0.4), i % 2 ? 0.3 : -0.4, {})); mlLook(mlBt(7 - 2 * v, 2.0, 6), mlBt(-1 + 2 * v, 1.6, -2.5), 42, t); }
      else { mlSky('dusk'); mlFogAt(t, 0, 0.6, 0, 1.0); const v = p3Clamp((t - km) / (s.t1 - km)); mlLook([-12 + 3 * v, 4, 16], [0, 1.5, -1], 40, t); } } },
  // 7 — days later their bodies were found together at the top; no visible wounds; suits and raincoats (seen from far)
  { id: 'cuerpos', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'SIN HERIDAS VISIBLES', mlK(s, 'heridas'), 1060, '#141210', '#f4e6c4', 0, 66); },
    fn(t: number, u: number, s: Scene) { mlStorm(t, 0.8); mlFound(); ML.cops.forEach((c: any, i: number) => { const x = 3 + i * 1.0, z = 1.2 + i * 0.6; mlAt(c, [x, mlHill(x, z), z], -2.3 + i * 0.2, { aR: [0.9, 0, 0.4], head: [0.3, 0] }); });
      mlTorch(0, [3.2, mlHill(3, 1.2) + 1.3, 1.4], [0.6, 0.6, -1.2]); mlTorch(1, [4.2, mlHill(4, 1.8) + 1.3, 1.9], [0.8, 0.5, -0.6]);
      mlCam(t, [7, 3.4, 9], [5.5, 3.0, 7.5], [0.8, 1.2, -1], [1.2, 1.2, -0.8], u, 40); } },
  // 8 — beside them: two lead masks, a water bottle, a notebook
  { id: 'objetos', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'DOS MÁSCARAS DE PLOMO', mlK(s, 'mascaras'), 1060, '#f2c14e', '#141210', 0, 66); mlTag(w, 'AGUA', mlK(s, 'botella'), 900, '#cfe2d8', '#141210', 0, 70, 2); mlTag(w, 'UNA LIBRETA', mlK(s, 'libreta'), 740, '#f4e6c4', '#141210', 0, 70, -2); },
    fn(t: number, u: number, s: Scene) { mlStorm(t, 0.5); mlFound(); const kb = mlK(s, 'botella') - 0.2, kl = mlK(s, 'libreta') - 0.2;
      if (t < kb) { const v = p3Clamp((t - s.t0) / (kb - s.t0)), A = mlMaskP(0), B = mlMaskP(1), C: Vec3 = [(A[0] + B[0]) / 2, A[1], (A[2] + B[2]) / 2]; mlLook([C[0] - 0.25, C[1] + 0.9 - 0.15 * v, C[2] + 0.7 - 0.1 * v], C, 36, t); }
      else if (t < kl) { const B = ML.bottle.position; mlLook([B.x - 0.55, B.y + 0.35, B.z + 0.25], [B.x, B.y + 0.03, B.z], 34, t); }
      else { const N = ML.note.position, v = p3Clamp((t - kl) / (s.t1 - kl)); mlTorch(0, [N.x + 0.9, N.y + 1.7, N.z + 0.8], [N.x, N.y, N.z]); mlLook([N.x + 0.05, N.y + 0.75 - 0.2 * v, N.z + 0.3 - 0.1 * v], [N.x, N.y, N.z], 36, t); } } },
  // 9 — the note looked like a fragment of a plan: the notebook on the dark police table, the magnifier
  { id: 'plan', html(w: World, s: Scene) { mlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlTableNote(4); ML.mag.visible = true; ML.mag.position.set(...mlPl(0.55, 1.2, -0.1)); ML.mag.rotation.set(-1.2, 0, 0.5);
      mlCam(t, mlPl(0.8, 1.9, 0.9), mlPl(0.3, 1.6, 0.4), mlPl(0, 0.99, -0.3), mlPl(0.1, 0.99, -0.3), u, 38); } },
  // 10-12 — the three instructions, line by line, under the magnifier
  { id: 'l1', html(w: World, s: Scene) { mlCaptions(w, s); mlLine(w, '16:30 — estar en el lugar indicado', mlK(s, 'hora') + 0.05, 600); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlTableNote(1, 1); const L = mlLineAt(ML_NOTE_T, 1, ML_NS); ML.mag.visible = true; ML.mag.position.set(L[0] - 0.05 + 0.25 * u, L[1] + 0.16, L[2] + 0.02); ML.mag.rotation.set(-1.45, 0, 0.3);
      mlLook([L[0] + 0.1 * u, L[1] + 0.55, L[2] + 0.42], [L[0] + 0.1 * u, L[1], L[2]], 36, t); } },
  { id: 'l2', html(w: World, s: Scene) { mlCaptions(w, s); mlLine(w, '18:30 — ingerir <span style="color:#f2c14e">cápsulas</span>', mlK(s, 'hora') + 0.05, 600); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlTableNote(2, 2); const L = mlLineAt(ML_NOTE_T, 2, ML_NS); ML.mag.visible = true; ML.mag.position.set(L[0] - 0.05 + 0.25 * u, L[1] + 0.16, L[2] + 0.02); ML.mag.rotation.set(-1.45, 0, 0.3);
      mlLook([L[0] + 0.1 * u, L[1] + 0.5, L[2] + 0.4], [L[0] + 0.1 * u, L[1], L[2]], 36, t); } },
  { id: 'l3', html(w: World, s: Scene) { mlCaptions(w, s); mlLine(w, 'después del efecto, proteger los metales', mlK(s, 'despues') + 0.05, 560); mlLine(w, '<span style="color:#f2c14e">esperar la señal</span> · máscara', mlK(s, 'senal') - 0.3, 760); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); const ks = mlK(s, 'senal') - 0.3; mlTableNote(t < ks ? 3 : 4, t < ks ? 3 : 4); const L = mlLineAt(ML_NOTE_T, t < ks ? 3 : 4, ML_NS); ML.mag.visible = true; ML.mag.position.set(L[0] + 0.05, L[1] + 0.16, L[2] + 0.02); ML.mag.rotation.set(-1.45, 0, 0.3);
      const z = t < ks ? u * 0.3 : 0.3; mlLook([L[0] + 0.05, L[1] + 0.5 - z * 0.2, L[2] + 0.38], [L[0] + 0.05, L[1], L[2]], 36, t); } },
  // 13 — a secret experiment? a ritual? or did someone bring them there? — hypotheses, not facts
  { id: 'hipotesis', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, '¿EXPERIENCIA SECRETA?', mlK(s, 'experiencia'), 560, '#f2c14e', '#141210', 0, 64, -3); mlTag(w, '¿UN RITUAL?', mlK(s, 'ritual'), 700, '#cfd3da', '#141210', 0, 68, 2); mlTag(w, '¿UNA CITA?', mlK(s, 'alguien'), 840, '#b3121c', '#ffffff', 0, 68, -2); mlTag(w, 'HIPÓTESIS, NO HECHOS', mlK(s, 'nunca'), 1060, '#141210', '#f4e6c4', 0, 50); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlKey(mlPl(0, 0.98, -0.3), 45, [-0.5, 1.8, 0.4]); mlFlat(ML.files[5], mlPl(0, 0.98, -0.35), 0.05); for (let i = 0; i < 3; i++) mlQ(t, i, mlPl(-0.45 + i * 0.45, 1.45 + 0.1 * (i % 2), -0.35), mlE(t, [mlK(s, 'experiencia'), mlK(s, 'ritual'), mlK(s, 'alguien')][i], 0.3), 0.3);
      mlCam(t, mlPl(0.5, 1.9, 0.9), mlPl(-0.3, 1.8, 0.8), mlPl(0, 1.1, -0.35), mlPl(0, 1.15, -0.35), u, 40); } },
  // 14 — the police investigated: officers around the table, the masks, a typewriter
  { id: 'policia', html(w: World, s: Scene) { mlCaptions(w, s); mlStamp(w, 'SIN EXPLICACIÓN CLARA', mlK(s, 'explicacion') + 0.1, 980, '#d9262f', 78); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlKey(mlPl(0, 0.98, -0.3), 50, [-0.5, 2.2, 0.4]); mlTableMasks(); mlNoteAt(mlPl(0.0, 0.99, -0.1), 4, 0, 0.2, 1.6);
      mlAt(ML.cops[0], mlPl(-0.5, 0, -1.4), 0.2, { head: [0.5, 0], aR: [0.7, 0, 0.9] }); mlAt(ML.cops[1], mlPl(0.9, 0, -1.3), -0.4, { head: [0.45, 0.1], aL: [0.6, 0, 1.0] }); mlAt(ML.cops[2], mlPl(-1.6, 0, 0.2), 1.3, { head: [0.3, 0] });
      mlCam(t, mlPl(2.2, 2.4, 2.6), mlPl(0.9, 1.9, 1.2), mlPl(0, 1.1, -0.6), mlPl(0, 1.0, -0.4), u, 42); } },
  // 15 — the toxicology analysis could never be completed: the 1960s forensic lab
  { id: 'tox', html(w: World, s: Scene) { mlCaptions(w, s); mlStamp(w, 'ANÁLISIS TOXICOLÓGICO', mlK(s, 'nunca') - 0.1, 900, '#d9262f', 70); mlStamp(w, 'INCONCLUSO', mlK(s, 'nunca') + 0.25, 1020, '#d9262f', 100); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); ML.labLight.intensity = 14; mlAt(ML.tech, mlPl(4.6, 0, -2.2), Math.PI, { aR: [0.8, 0, 0.9], aL: [0.8, 0, 0.9], head: [0.4, 0.1 * Math.sin(t)] }); mlFlat(ML.files[1], mlPl(3.75, 0.98, -3.05), 0.1);
      mlCam(t, mlPl(2.6, 2.0, 0.8), mlPl(3.4, 1.7, -1.4), mlPl(4.6, 1.3, -3.0), mlPl(4.2, 1.05, -3.0), u, 40); } },
  // 16 — the samples had deteriorated: the tubes darken
  { id: 'muestras', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'MUESTRAS DETERIORADAS', mlK(s, 'deteriorado'), 1060, '#141210', '#f4e6c4', 0, 64); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); ML.labLight.intensity = 12; ML.tubeLiq.color.set('#c9a040').lerp(new THREE.Color('#3a2414'), p3Smooth(u)); const T = ML.tubes.position;
      mlLook([T.x + 0.2 - 0.3 * u, T.y + 0.3, T.z + 0.7], [T.x, T.y + 0.1, T.z], 36, t); } },
  // 17 — a witness said she saw a strange light over the hill: from the road, orange and blue in the fog
  { id: 'testigo', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'TESTIMONIO NO VERIFICADO', mlK(s, 'luz') + 0.3, 1060, '#b8862a', '#141210', 0, 60); },
    fn(t: number, u: number, s: Scene) { mlSky('dusk'); (ML.st.scene.background as THREE.Color).set('#3a2a30'); mlFogAt(t, -30, 1, ML_RD[0], 3); const k = mlE(t, mlK(s, 'luz') - 0.3, 0.8), fl = 0.85 + 0.15 * Math.sin(t * 11);
      [ML.ufoO, ML.ufoB, ML.ufoCore].forEach((h: any, i: number) => { mlOp(h, k * fl * [0.8, 0.7, 0.9][i]); h.position.set(ML_RD[0] + 5 + [-1, 1, 0][i] + Math.sin(t * 0.7) * 0.6, 26 + Math.sin(t * 1.1 + i), -80); }); mlOp(ML.ufoRefl, 0.35 * k);
      mlAt(ML.witness, mlRd(1.1, 0, -2.2), Math.PI - 0.15, { head: [-0.35 * k, 0], aR: [0.4 * k, 0, 0.6] }); mlCam(t, mlRd(-1.2, 1.5, 4), mlRd(-0.6, 1.7, 3), mlRd(1.5, 3, -30), mlRd(4, 12, -70), u, 42); } },
  // 18 — the story fueled theories of UFOs and secret experiments: newspapers fly
  { id: 'teorias', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'TEORÍAS', mlK(s, 'ovnis') - 0.1, 1060, '#b3121c', '#ffffff', 0, 84); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlKey(mlPl(0, 0.98, -0.3), 45); mlFly(t, mlPl(0, 0.2, -1.2), s.t0 + 0.2, 3.5, 40); mlFlat(ML.papers[0], mlPl(-0.35, 0.99, -0.3), 0.15); mlFlat(ML.papers[1], mlPl(0.45, 1.0, -0.4), -0.2, 0.01);
      mlCam(t, mlPl(0.2, 2.4, 1.2), mlPl(0.0, 2.1, 0.6), mlPl(0, 1.0, -0.4), mlPl(0, 1.0, -0.35), u, 42); } },
  // 19 — what someone says they saw is one thing; proving what happened is another: TESTIMONY vs EVIDENCE (empty)
  { id: 'prueba', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'TESTIMONIO', mlK(s, 'visto'), 600, '#b8862a', '#141210', 0, 70, -2); mlTag(w, 'PRUEBAS: NINGUNA', mlK(s, 'demostrar'), 760, '#b3121c', '#ffffff', 0, 70, 2); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlKey(mlPl(0, 0.98, -0.3), 50, [0, 2.0, 0.4]); mlFlat(ML.files[3], mlPl(-0.32, 0.98, -0.3), 0.04); mlFlat(ML.files[4], mlPl(0.32, 0.98, -0.3), -0.04);
      mlCam(t, mlPl(-0.3, 1.75, 0.3), mlPl(0.3, 1.75, 0.3), mlPl(-0.32, 0.98, -0.3), mlPl(0.32, 0.98, -0.3), p3Ramp(t, s.t0, mlK(s, 'demostrar')), 38); } },
  // 20 — the authorities proposed an experiment with "psychic forces": the police hypothesis file
  { id: 'psiquicas', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'HIPÓTESIS POLICIAL', mlK(s, 'autoridades'), 1060, '#141210', '#f4e6c4', 0, 66); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlKey(mlPl(0, 0.98, -0.3), 50, [0, 2.0, 0.4]); mlFlat(ML.files[2], mlPl(0, 0.98, -0.3), 0.03); mlTableMasks();
      mlCam(t, mlPl(0.6, 1.9, 0.9), mlPl(0.05, 1.55, 0.2), mlPl(0, 0.98, -0.3), mlPl(0, 0.98, -0.42), u, 40); } },
  // 21 — a police interpretation, not a proven scientific explanation
  { id: 'interpretacion', html(w: World, s: Scene) { mlCaptions(w, s); mlStamp(w, 'NO DEMOSTRADO', mlK(s, 'demostrada') + 0.05, 1000, '#d9262f', 108); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlKey(mlPl(0, 0.98, -0.3), 50, [0, 2.0, 0.4]); mlFlat(ML.files[2], mlPl(0, 0.98, -0.3), 0.03);
      mlCam(t, mlPl(0.05, 1.55, 0.0), mlPl(0.0, 1.45, -0.1), mlPl(0, 0.98, -0.15), mlPl(0, 0.98, -0.45), u, 38); } },
  // 22 — nobody was convicted; the exact cause of death was never established
  { id: 'causa', html(w: World, s: Scene) { mlCaptions(w, s); mlTag(w, 'NADIE FUE CONDENADO', mlK(s, 'nadie') + 0.1, 600, '#141210', '#f4e6c4', 0, 60); mlStamp(w, 'CAUSA NO DETERMINADA', mlK(s, 'nunca') + 0.05, 1000, '#d9262f', 76); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlKey(mlPl(0, 0.98, -0.3), 50, [0, 2.0, 0.4]); mlFlat(ML.files[0], mlPl(0, 0.98, -0.3), -0.04);
      mlCam(t, mlPl(0.2, 1.8, 0.5), mlPl(0, 1.5, 0.05), mlPl(0, 0.98, -0.3), mlPl(0, 0.98, -0.35), u, 38); } },
  // 23 — and so we come back to the note
  { id: 'regreso', html(w: World, s: Scene) { mlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlTableNote(4, 0); mlCam(t, mlPl(0.9, 2.6, 1.6), mlPl(0.2, 1.7, 0.4), mlPl(0, 0.99, -0.3), mlPl(0.15, 0.99, -0.3), u, 40); } },
  // 24 — what capsules?
  { id: 'qcaps', html(w: World, s: Scene) { mlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlTableNote(4, 2); const L = mlLineAt(ML_NOTE_T, 2, ML_NS); mlLook([L[0] + 0.05, L[1] + 0.45 - 0.08 * u, L[2] + 0.35], [L[0] + 0.05, L[1], L[2]], 36, t); } },
  // 25 — what metals?
  { id: 'qmet', html(w: World, s: Scene) { mlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlKey(mlPl(0, 0.98, -0.3), 50, [0, 2.0, 0.4]); mlTableMasks(); const M = ML.masks[0].position; mlLook([M.x + 0.15 + 0.1 * u, M.y + 0.6, M.z + 0.5], [M.x + 0.05, M.y, M.z - 0.02], 36, t); } },
  // 26 — and above all, what signal were they waiting for? the camera stops on the line
  { id: 'qsenal', html(w: World, s: Scene) { mlCaptions(w, s); mlLine(w, '<span style="color:#f2c14e">ESPERAR LA SEÑAL</span>', mlK(s, 'senal') - 0.2, 600); },
    fn(t: number, u: number, s: Scene) { mlSky('in'); mlTableNote(4, 4); const L = mlLineAt(ML_NOTE_T, 4, ML_NS), z = p3Smooth(p3Clamp(u * 2.2)); mlLook([L[0] + 0.05, L[1] + 0.6 - 0.2 * z, L[2] + 0.45 - 0.12 * z], [L[0] + 0.05, L[1], L[2]], 36, 0); } },
  // 27 — two men climbed a hill: dusk, from behind, small against the slope
  { id: 'subieron', html(w: World, s: Scene) { mlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { mlSky('dusk'); mlFogAt(t, 4, 0.6, 0, 1.4); ML.coats.forEach((p: any, i: number) => { const x = -1 + i * 1.1, z = 9 - 3 * u - i * 0.6; mlAt(p, [x, mlHill(x, z), z], Math.PI, { t: t + i * 0.5, walk: 1, lean: 0.1 }); });
      mlCam(t, [-1.5, 2.2, 15], [-0.6, 2.6, 14], [0, 2.4, 4], [0, 2.6, 2], u, 40); } },
  // 28 — two lead masks appeared beside them
  { id: 'mascaras2', html(w: World, s: Scene) { mlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { mlStorm(t, 0.6); mlFound(); const A = mlMaskP(0), B = mlMaskP(1), C: Vec3 = [(A[0] + B[0]) / 2, A[1], (A[2] + B[2]) / 2]; mlLook([C[0] - 0.3 + 0.2 * u, C[1] + 0.95 - 0.2 * u, C[2] + 0.75 - 0.15 * u], C, 36, t); } },
  // 29 — and an instruction written on paper that nobody could explain
  { id: 'instruccion', html(w: World, s: Scene) { mlCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { mlStorm(t, 0.5); mlFound(); const N = ML.note.position; ML.note.rotation.y = 0; ML.noteTex.paint('4|0'); mlTorch(0, [N.x + 0.9, N.y + 1.7, N.z + 0.8], [N.x, N.y, N.z]);
      mlCam(t, [N.x + 0.2, N.y + 0.75, N.z + 0.7], [N.x + 0.05, N.y + 0.4, N.z + 0.3], [N.x, N.y, N.z], [N.x + 0.05, N.y, N.z], u, 36); } },
  // 30 — the case is known as the mystery of the lead masks
  { id: 'conoce', html(w: World, s: Scene) { mlCaptions(w, s); mlCard(w, 'LAS MÁSCARAS', 'DE PLOMO', mlK(s, 'misterio') + 0.2, 560, 0, 120); },
    fn(t: number, u: number, s: Scene) { mlStorm(t, 0.8); mlFound(); const M = mlMaskP(1); mlLook([M[0] - 0.1, M[1] + 0.45 + 0.4 * u, M[2] + 0.4 + 0.3 * u], [M[0], M[1], M[2]], 36, t); } },
  // 31 — and the question remains: the note's last line, then the empty hill in the rain; title; silence
  { id: 'final', html(w: World, s: Scene) { const last = WORDS[WORDS.length - 1].t1; mlCaptions(w, s, s.t0, last + 0.4); mlBlack(w, last + 0.15, last + 0.9, 0.8);
      const ttl = mlEl(w, `position:absolute;left:0;top:640px;width:1080px;text-align:center;opacity:0;color:#f4e6c4`,
        `<div style="font:800 44px/1.2 ${ML_FONT};letter-spacing:8px;color:#c9bfa8">EL MISTERIO DE LAS</div><div style="font:900 120px/1.02 ${ML_SERIF};letter-spacing:2px;text-shadow:0 8px 40px rgba(0,0,0,1)">MÁSCARAS<br>DE PLOMO</div><div style="width:420px;height:4px;background:#f2c14e;margin:30px auto"></div><div style="font:800 46px/1.3 ${ML_FONT};color:#f2c14e">DOS HOMBRES. UNA NOTA.<br>UNA SEÑAL QUE NUNCA LLEGÓ.</div>`);
      w.tl.fromTo(ttl, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, last + 0.35); },
    fn(t: number, u: number, s: Scene) { mlStorm(t, 1, [0, 3, 3]); const mid = s.t0 + 3.2;
      if (t < mid) { mlFound(false); ML.coats.forEach((p: any) => (p.visible = false)); ML.bottle.visible = false; const N = ML.note.position, L = mlLineAt([N.x, N.y, N.z], 4); ML.note.rotation.y = 0; ML.noteTex.paint('4|4'); mlTorch(0, [N.x + 0.8, N.y + 1.6, N.z + 0.6], [N.x, N.y, N.z]);
        const v = p3Clamp((t - s.t0) / 3.2); mlLook([L[0] + 0.02, L[1] + 0.2 + 0.25 * v, L[2] + 0.1 + 0.2 * v], L, 34, t); }
      else { const v = p3Smooth(p3Clamp((t - mid) / (s.t1 - mid))); mlFound(); ML.coats.forEach((p: any) => (p.visible = false)); ML.bottle.visible = false; ML.note.visible = false; const A = mlMaskP(0), B = mlMaskP(1), C: Vec3 = [(A[0] + B[0]) / 2, A[1], (A[2] + B[2]) / 2];
        mlLook([C[0] - 0.3 - 2 * v, C[1] + 0.9 + 3 * v, C[2] + 0.75 + 4 * v], C, 36 + 6 * v, t); } } },
];
mlShots(ML_SHOTS as any[], (t, u, shot: any, s) => { mlRest(t); shot.fn(t, u, s); });
