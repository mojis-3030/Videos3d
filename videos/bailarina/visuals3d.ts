// Scenes of "La llamaron bailarina": each one only assembles the world (world3d.ts). Text is HTML on top, in the style of the
// reference video: a word-by-word caption at the top (said word white, earlier words grey, the key word in a blue box), the whole
// phrase small on a dark bar at the bottom, coloured pills for facts (with a number badge in the list), and a black quote card.
const baEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const BA_HOT = /^(bailarina|callada|ballet|física|unam|berkeley|california|energía|doctoró|nobel|paz|presidenta|méxico|micrófono|doctorado|sumó|demás|líderes|niña|claudia|sheinbaum)$/i;
const baStyle = () => { if (document.getElementById('ba-style')) return; const st = document.createElement('style'); st.id = 'ba-style';
  st.textContent = `.label, .title { display: none !important; }
  .ba-k { position:absolute; left:50px; width:980px; top:250px; text-align:center; font:900 74px/1.15 ${BA_FONT}; letter-spacing:-1px; }
  .ba-k span { display:inline-block; margin:0 10px; color:#fff; opacity:0; -webkit-text-stroke:3px rgba(0,0,0,0.85); paint-order:stroke fill; text-shadow:0 5px 18px rgba(0,0,0,0.8); }
  .ba-k span.hot { padding:0 14px 6px; border:5px solid #3a8bff; border-radius:16px; background:rgba(30,90,220,0.28); }
  .ba-s { position:absolute; left:110px; width:860px; top:1330px; display:flex; justify-content:center; opacity:0; }
  .ba-s div { font:700 38px/1.25 ${BA_FONT}; color:#fff; background:rgba(14,16,22,0.72); padding:12px 26px 14px; border-radius:14px; text-align:center; }
  .ba-p { position:absolute; left:0; width:1080px; display:flex; justify-content:center; opacity:0; }
  .ba-p div { font:900 46px/1 ${BA_FONT}; letter-spacing:1px; text-transform:uppercase; padding:14px 30px 16px; border-radius:999px; display:flex; align-items:center; gap:16px; box-shadow:0 8px 24px rgba(0,0,0,0.45); white-space:nowrap; }
  .ba-p b { display:inline-flex; width:54px; height:54px; border-radius:50%; background:#fff; color:#141418; align-items:center; justify-content:center; font:900 36px/1 ${BA_FONT}; margin:-6px 0 -6px -12px; }
  .ba-q { position:absolute; left:90px; width:900px; top:1000px; opacity:0; }
  .ba-q .tg { display:inline-block; font:900 26px/1 ${BA_FONT}; letter-spacing:2px; background:#e03040; color:#fff; padding:8px 14px; border-radius:8px; margin-bottom:10px; }
  .ba-q .tx { font:700 44px/1.28 ${BA_FONT}; color:#fff; background:rgba(10,10,14,0.88); padding:26px 32px; border-radius:22px; }`; document.head.appendChild(st); };
const baClean = (x: string) => x.replace(/[«»¿?¡!,.:;…]/g, '');
// the word-by-word caption at the top
const baKaraoke = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  baStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return; const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 18 || /[,.?!:…»]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.03 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = baEl(w, '', ch.map((x) => `<span class="${BA_HOT.test(baClean(x.w)) ? 'hot' : ''}">${x.w.replace(/[«»]/g, '')}</span>`).join('')); e.className = 'ba-k';
    w.tl.set(e, { opacity: 1 }, Math.max(from, ch[0].t0 - 0.03)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement;
      w.tl.fromTo(sp, { opacity: 0, y: 14, scale: 0.9 }, { opacity: 1, y: 0, scale: 1.06, duration: 0.1, ease: 'power2.out' }, Math.max(from, x.t0 - 0.02)); w.tl.to(sp, { scale: 1, duration: 0.12 }, x.t0 + 0.1);
      if (k + 1 < ch.length) w.tl.to(sp, { opacity: 0.38, duration: 0.12 }, ch[k + 1].t0); }); }); };
// the whole phrase, small, on a dark bar at the bottom
const baSub = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  baStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return; const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); if (cur.length >= 9 || (/[,.?!:…»]$/.test(x.w) && cur.length >= 4)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.03 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = baEl(w, '', `<div>${ch.map((x) => x.w).join(' ')}</div>`); e.className = 'ba-s'; w.tl.fromTo(e, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.15 }, Math.max(from, ch[0].t0 - 0.05)); w.tl.set(e, { opacity: 0 }, t1); }); };
const baCaps = (w: World, s: Scene) => { baKaraoke(w, s); baSub(w, s); };
// a coloured pill (optionally with a number badge)
const baPill = (w: World, txt: string, at: number, until = 0, bg = '#e0367a', fg = '#fff', num = '', top = 1220) => { baStyle();
  const e = baEl(w, `top:${top}px`, `<div style="background:${bg};color:${fg}">${num ? `<b>${num}</b>` : ''}${txt}</div>`); e.className = 'ba-p';
  w.tl.fromTo(e, { opacity: 0, scale: 0.6, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.22, ease: 'back.out(2)' }, at); if (until) w.tl.to(e, { opacity: 0, duration: 0.15 }, until); };
// the black quote card with the speaker's red tag
const baQuote = (w: World, who: string, txt: string, at: number, until = 0) => { baStyle(); const e = baEl(w, '', `<div class="tg">${who}</div><div class="tx">${txt}</div>`); e.className = 'ba-q';
  w.tl.fromTo(e, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, at); if (until) w.tl.to(e, { opacity: 0, duration: 0.2 }, until); };
const baK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const baT = (i: number) => WORDS[i].t0;
// shared shots
const BA_WIDE0: Vec3 = [1.6, 1.6, 4.4], BA_WIDE1: Vec3 = [0.8, 1.4, 3.2], BA_HER: Vec3 = [0, 1.25, -0.4];
const baWide = (t: number, u: number) => baCam(t, BA_WIDE0, BA_WIDE1, BA_HER, [0, 1.3, -0.5], u, 42, 40);
const baFace = (t: number, u: number, side = 1) => { const h = baHeadW(BA.claudia); baCam(t, [h[0] + 0.55 * side, h[1] + 0.08, h[2] + 2.7], [h[0] + 0.25 * side, h[1] + 0.04, h[2] + 2.35], h, h, u, 36, 34); };
const baHostShot = (t: number, u: number) => baCam(t, [12.7, 1.7, 4.6], [12.35, 1.75, 3.5], [12, 1.75, -1.2], [12, 1.8, -1.2], u, 42, 38);

const BA_SHOTS: { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void }[] = [
  // "Frente a los líderes... la presentaron como una gran bailarina...": her seat at the summit -> the host at his podium -> her face, the "?" frames behind
  { id: 'hook', html(w, s) { baCaps(w, s); baPill(w, 'G20 · MIAMI', s.t0 + 0.15, baT(9) - 0.05, '#2a6ae0'); baPill(w, 'PRESIDENTA DE MÉXICO', baK(s, 'bail'), 0, '#e0367a'); },
    fn(t, u, s) { const t1 = baT(9) - 0.05, t2 = baK(s, 'bail') - 0.05; baSeat(t, { worry: t > t2 ? 0.25 : 0, head: [0, 0.1 * Math.sin(t * 0.8), 0] }); baHost(t);
      if (t < t1) baWide(t, (t - s.t0) / (t1 - s.t0)); else if (t < t2) baHostShot(t, (t - t1) / (t2 - t1)); else baFace(t, (t - t2) / (s.t1 - t2)); baSpot(BA_HER, 10); } },
  // "Ella no se quedó callada. Pero para entender su respuesta, primero tienes que saber lo que nadie dijo": she lifts her eyes; the camera rises to the "?" frames
  { id: 'callada', html(w, s) { baCaps(w, s); },
    fn(t, u, s) { const kp = baE(t, baK(s, 'pero'), 1.2) * 0.7; baSeat(t, { smile: 0.35 * (1 - kp), head: [-0.08, 0, 0], worry: 0.1 }); const h = baHeadW(BA.claudia);
      baLook(baMix([h[0] - 0.5, h[1] + 0.05, h[2] + 2.5], [0.2, 2.0, 2.4], kp), baMix(h, [0, 2.3, -3.1], kp), 36 + kp * 8, t); baSpot(BA_HER, 10); } },
  // "Es cierto: de niña... bailó ballet durante años, hasta que tuvo que escoger entre el ballet o la física": the little dancer at the barre
  { id: 'ballet', html(w, s) { baCaps(w, s); baPill(w, 'DE NIÑA', baK(s, 'nina'), baK(s, 'escoger') - 0.1, '#e0367a'); baPill(w, '¿BALLET O FÍSICA?', baK(s, 'escoger'), 0, '#ffcc33', '#141418'); },
    fn(t, u, s) { const ab = 0.5 + 0.5 * Math.sin(t * 1.6); baAt(BA.girl, [100.3, 0, -2.2], -Math.PI / 2 + 0.2, { t, arabesque: ab, aR: [1.4 + ab * 0.6, 0.6, 0.2], aL: [0.3, 1.2 - ab * 0.4, 0.1], smile: 0.6 });
      BA.slippers.position.y = -20; baCam(t, [102.4, 1.1, 1.8], [101.4, 1.0, 1.2], [100.2, 0.75, -2.2], [100.3, 0.7, -2.2], u, 40, 36); } },
  // "Escogió la física": two doors; she walks to the blue one and it opens
  { id: 'fisica', html(w, s) { baCaps(w, s); baPill(w, 'Y ELIGIÓ LA FÍSICA', baK(s, 'fis'), 0, '#2a6ae0'); },
    fn(t, u, s) { const ko = baE(t, baK(s, 'fis'), 0.5); BA.doors[1].leaf.rotation.y = -ko * 1.4; baAt(BA.student, [150.6 + u * 0.6, 0, 0.6 - u * 1.4], Math.PI - 0.3, { t, walk: 1 });
      baCam(t, [150, 1.6, 5.2], [150.3, 1.5, 4.2], [150, 1.2, -1.2], [150.8, 1.2, -1.6], u, 42, 38); } },
  // "Uno. Estudió física en la UNAM": the classroom; she writes formulas at the board
  { id: 'uno', html(w, s) { baCaps(w, s); baPill(w, 'FÍSICA · UNAM', baK(s, 'unam') - 0.3, 0, '#2a6ae0', '#fff', '1'); },
    fn(t, u, s) { baAt(BA.student, [200.9, 0, -2.2], -0.4, { t, aR: [1.4 + Math.sin(t * 5) * 0.12, 0.3, 0.3], head: [0, -0.4, 0] }); BA.kids.forEach((k: any, i: number) => baAt(k, [198.5 + (i % 3) * 1.5, 0, 1.6 + Math.floor(i / 3) * 1.3], Math.PI, { t, sit: 1 }));
      baCam(t, [199.4, 2.6, 5.0], [199.9, 2.3, 3.8], [200.3, 1.4, -2.2], [200.5, 1.4, -2.2], u, 42, 38); } },
  // "Dos. Investigó la energía en un laboratorio de Berkeley, en California": the globe turns from Mexico to California, the arc draws
  { id: 'dos', html(w, s) { baCaps(w, s); baPill(w, 'BERKELEY · CALIFORNIA', baK(s, 'berk') - 0.2, 0, '#ffcc33', '#141418', '2'); },
    fn(t, u, s) { const k = p3Smooth(u); baGlobe(t, p3Lerp(-99, -112, k), p3Lerp(19, 30, k), baE(t, baK(s, 'berk') - 0.8, 1.2)); baLook([300, 2.1, p3Lerp(5.6, 4.6, k)], [300, 2.1, -2], 40, t); } },
  // "Tres. Se doctoró en ingeniería en energía": the graduation on stage, the diploma
  { id: 'tres', html(w, s) { baCaps(w, s); baPill(w, 'DOCTORADO EN ENERGÍA', baK(s, 'doc'), 0, '#8a3ae0', '#fff', '3'); },
    fn(t, u, s) { const kd = baE(t, baK(s, 'doc'), 0.4); baAt(BA.grad, [399.5, 0, -1], 0.5, { t, aR: [1.0 + kd * 0.3, 0.2, 0.4], smile: 0.5 + kd * 0.4 }); baAt(BA.prof, [400.6, 0, -1], -0.5, { t, aR: [1.1, 0.2, 0.4], smile: 0.5 });
      BA.diploma.position.set(400.05, 1.05 + kd * 0.05, -0.55); baCam(t, [401.4, 1.4, 4.2], [400.6, 1.5, 3.2], [400, 1.4, -1], [400, 1.5, -1], u, 40, 36); } },
  // "Cuatro. Formó parte del panel de científicos de la ONU que ganó el Premio Nobel de la Paz en 2007": the medal turns; pull back to the crowd of scientists, one glows
  { id: 'cuatro', html(w, s) { baCaps(w, s); baPill(w, 'PANEL DE CIENTÍFICOS · ONU', baK(s, 'panel'), baK(s, 'nobel') - 0.1, '#2a6ae0', '#fff', '4'); baPill(w, 'NOBEL DE LA PAZ 2007', baK(s, 'nobel'), 0, '#ffcc33', '#141418', '4'); },
    fn(t, u, s) { const kp = baE(t, baK(s, 'panel'), 2.2); BA.glowStar.position.set(500 + 0.7 * 0.5, 1.4 + Math.sin(t * 3) * 0.05, -2 - 3 * 0.8); BA.glowStar.scale.setScalar(1 + 0.2 * Math.sin(t * 6));
      baLook(baMix([500, 3.2, 2.6], [500, 6.5, 9], kp), baMix([500, 3.2, -1], [500, 0.8, -6], kp), 40 + kp * 6, t); BA.hemi.intensity = 0.7; } },
  // "Y cinco. Se convirtió en la primera presidenta de México": the sash, the flag colours behind
  { id: 'cinco', html(w, s) { baCaps(w, s); baPill(w, 'PRIMERA PRESIDENTA', baK(s, 'pres'), 0, '#e03040', '#fff', '5'); },
    fn(t, u, s) { baAt(BA.pres, [600, 0, -1], 0, { t, smile: 0.7, aR: [0.25, 0.2, 0.2], aL: [0.25, 0.2, 0.2], head: [-0.05, 0, 0] }); baSpot([600, 1.5, -1], 18, [0.5, 3, 2.5]);
      baCam(t, [600.4, 1.2, 4.4], [600.2, 1.45, 3.0], [600, 1.25, -1], [600, 1.45, -1], u, 40, 36); } },
  // "Al día siguiente tomó el micrófono y con calma dijo:": back at the table, she reaches for the microphone
  { id: 'micro', html(w, s) { baCaps(w, s); },
    fn(t, u, s) { const km = baE(t, baK(s, 'mic') - 0.4, 0.5); baSeat(t, { aL: [0.5 + km * 0.5, 0.1 + km * 0.2, 0.9 - km * 0.4], head: [0.05, 0, 0] });
      baCam(t, [1.5, 1.55, 3.4], [0.9, 1.5, 2.6], [0.1, 1.15, -0.2], [0, 1.3, -0.3], u, 40, 36); baSpot(BA_HER, 12); } },
  // "«Es verdad, fui bailarina. Pero en mis ratos libres hice un doctorado en ingeniería en energía»": she speaks; the frames behind fill with her 5 achievements
  { id: 'cita', html(w, s) { baKaraoke(w, s); baQuote(w, 'CLAUDIA SHEINBAUM', '«Es verdad, fui bailarina. Pero en mis ratos libres hice un doctorado en Ingeniería en Energía.»', s.t0 + 0.2); },
    fn(t, u, s) { baSeat(t, { talk: t < s.t1 - 1.6 ? 1 : 0, smile: 0.35, aL: [1.0, 0.3, 0.5] }); baFramesShow(Math.min(5, Math.floor(p3Clamp((t - baK(s, 'pero')) / 3.2) * 6)));
      const h = baHeadW(BA.claudia); baCam(t, [h[0] + 0.9, h[1] + 0.25, h[2] + 3.4], [h[0] + 0.5, h[1] + 0.2, h[2] + 2.9], [h[0], h[1] - 0.3, h[2]], [h[0], h[1] - 0.25, h[2]], u, 40, 38); baSpot(BA_HER, 12); } },
  // "No negó el ballet. Le sumó todo lo demás": the slippers hang on the barre, swinging, in the empty studio
  { id: 'moraleja', html(w, s) { baCaps(w, s); baPill(w, 'Y TODO LO DEMÁS', baK(s, 'suma'), 0, '#ffcc33', '#141418'); },
    fn(t, u, s) { BA.slippers.position.set(101.2, 1.08, -2.6); baCam(t, [102.0, 1.0, -0.6], [101.6, 0.95, -1.2], [101.2, 0.85, -2.6], [101.2, 0.85, -2.6], u, 38, 34); baSpot([101.2, 0.85, -2.6], 10, [0.5, 2, 1.5], '#ffd8b0'); } },
  // "...porque frente a los líderes más poderosos del planeta, la presentaron como...": the host again, then her seat: the same first shot, so the video loops
  { id: 'loop', html(w, s) { baCaps(w, s); baPill(w, 'G20 · MIAMI', baT(163), 0, '#2a6ae0'); },
    fn(t, u, s) { const t1 = baT(162); baSeat(t, { head: [0, 0.1 * Math.sin(t * 0.8), 0] }); baHost(t); if (t < t1) baHostShot(t, (t - s.t0) / (t1 - s.t0)); else baCam(t, [2.1, 1.75, 5.2], BA_WIDE0, [0, 1.2, -0.3], BA_HER, (t - t1) / (s.t1 - t1), 44, 42); baSpot(BA_HER, 10); } },
];
baShots(BA_SHOTS, (t, u, shot, s) => { baRest(t); shot.fn(t, u, s); });
