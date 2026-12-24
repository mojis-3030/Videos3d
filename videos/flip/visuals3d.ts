// Scenes of "House flipping": each one only assembles the world (world3d.ts). Captions in the style of the reference video.
const flEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const FL_HOT = /^(casas|caerse|bonitas|estrategia|inmobiliaria|deteriorada|oportunidad|negocio|inversionista|reparaciones|precio|valor|trabajadores|pisos|paredes|cocina|transforma|100000|30000|170000|40000|dólares|impuestos|intereses|comisiones|gastos|garantía|secreto|bonita|potencial|nadie)$/i;
const flStyle = () => { if (document.getElementById('fl-style')) return; const st = document.createElement('style'); st.id = 'fl-style';
  st.textContent = `.label, .title { display: none !important; }
  .fl-k { position:absolute; left:50px; width:980px; top:250px; text-align:center; font:900 74px/1.15 ${FL_FONT}; letter-spacing:-1px; }
  .fl-k span { display:inline-block; margin:0 10px; color:#fff; opacity:0; -webkit-text-stroke:3px rgba(0,0,0,0.85); paint-order:stroke fill; text-shadow:0 5px 18px rgba(0,0,0,0.8); }
  .fl-k span.hot { padding:0 14px 6px; border:5px solid #3a8bff; border-radius:16px; background:rgba(30,90,220,0.28); }
  .fl-s { position:absolute; left:110px; width:860px; top:1330px; display:flex; justify-content:center; opacity:0; }
  .fl-s div { font:700 38px/1.25 ${FL_FONT}; color:#fff; background:rgba(14,16,22,0.72); padding:12px 26px 14px; border-radius:14px; text-align:center; }
  .fl-p { position:absolute; left:0; width:1080px; display:flex; justify-content:center; opacity:0; }
  .fl-p div { font:900 46px/1 ${FL_FONT}; letter-spacing:1px; text-transform:uppercase; padding:14px 30px 16px; border-radius:999px; display:flex; align-items:center; gap:16px; box-shadow:0 8px 24px rgba(0,0,0,0.45); white-space:nowrap; }
  .fl-p b { display:inline-flex; width:54px; height:54px; border-radius:50%; background:#fff; color:#141418; align-items:center; justify-content:center; font:900 36px/1 ${FL_FONT}; margin:-6px 0 -6px -12px; }
  .fl-q { position:absolute; left:90px; width:900px; top:1000px; opacity:0; }
  .fl-q .tg { display:inline-block; font:900 26px/1 ${FL_FONT}; letter-spacing:2px; background:#e03040; color:#fff; padding:8px 14px; border-radius:8px; margin-bottom:10px; }
  .fl-q .tx { font:700 44px/1.28 ${FL_FONT}; color:#fff; background:rgba(10,10,14,0.88); padding:26px 32px; border-radius:22px; }`; document.head.appendChild(st); };
const flClean = (x: string) => x.replace(/[«»¿?¡!,.:;…]/g, '');
// the word-by-word caption at the top
const flKaraoke = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  flStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return; const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 18 || /[,.?!:…»]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.03 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = flEl(w, '', ch.map((x) => `<span class="${FL_HOT.test(flClean(x.w)) ? 'hot' : ''}">${x.w.replace(/[«»]/g, '')}</span>`).join('')); e.className = 'fl-k';
    w.tl.set(e, { opacity: 1 }, Math.max(from, ch[0].t0 - 0.03)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement;
      w.tl.fromTo(sp, { opacity: 0, y: 14, scale: 0.9 }, { opacity: 1, y: 0, scale: 1.06, duration: 0.1, ease: 'power2.out' }, Math.max(from, x.t0 - 0.02)); w.tl.to(sp, { scale: 1, duration: 0.12 }, x.t0 + 0.1);
      if (k + 1 < ch.length) w.tl.to(sp, { opacity: 0.38, duration: 0.12 }, ch[k + 1].t0); }); }); };
// the whole phrase, small, on a dark bar at the bottom
const flSub = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  flStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return; const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); if (cur.length >= 9 || (/[,.?!:…»]$/.test(x.w) && cur.length >= 4)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.03 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = flEl(w, '', `<div>${ch.map((x) => x.w).join(' ')}</div>`); e.className = 'fl-s'; w.tl.fromTo(e, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.15 }, Math.max(from, ch[0].t0 - 0.05)); w.tl.set(e, { opacity: 0 }, t1); }); };
const flCaps = (w: World, s: Scene) => { flKaraoke(w, s); flSub(w, s); };
// a coloured pill (optionally with a number badge)
const flPill = (w: World, txt: string, at: number, until = 0, bg = '#e0367a', fg = '#fff', num = '', top = 1220) => { flStyle();
  const e = flEl(w, `top:${top}px`, `<div style="background:${bg};color:${fg}">${num ? `<b>${num}</b>` : ''}${txt}</div>`); e.className = 'fl-p';
  w.tl.fromTo(e, { opacity: 0, scale: 0.6, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.22, ease: 'back.out(2)' }, at); if (until) w.tl.to(e, { opacity: 0, duration: 0.15 }, until); };
// the black quote card with the speaker's red tag
const flQuote = (w: World, who: string, txt: string, at: number, until = 0) => { flStyle(); const e = flEl(w, '', `<div class="tg">${who}</div><div class="tx">${txt}</div>`); e.className = 'fl-q';
  w.tl.fromTo(e, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, at); if (until) w.tl.to(e, { opacity: 0, duration: 0.2 }, until); };
const flK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const flT = (i: number) => WORDS[i].t0;
const FL_IV: Vec3 = [1, 0, 10];          // where the investor stands in the yard, facing the house
const flPills = (w: World, s: Scene, list: [string, string, string, string?, string?][]) => list.forEach(([key, txt, bg, fg]) => flPill(w, txt, flK(s, key), 0, bg, fg || '#fff'));
const FL_SHOTS: { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void }[] = [
  // "¿Por qué algunas personas compran casas que parecen estar a punto de caerse, en lugar de comprar casas bonitas?": fast push on the ruin; her surprised face; cut to the finished house
  { id: 'hook', html(w, s) { flCaps(w, s); flPill(w, 'CASA ABANDONADA', s.t0 + 0.1, flK(s, 'bonitas') - 0.05, '#5a5a5a'); flPill(w, 'EL DESPUÉS', flK(s, 'bonitas'), 0, '#f2c14e', '#141414'); },
    fn(t, u, s) { const kw = flK(s, 'wow') - 0.1, kb = flK(s, 'bonitas') - 0.05; flAt(FL.inv, FL_IV, Math.PI, { t, wow: t > kw ? 1 : 0, aR: [0.2, 0.1, 0.2], head: [-0.05, 0, 0] });
      if (t < kb) { flSky('grim'); flDecay(1); } else { flSky('gold'); flDecay(0); FL.inv.visible = false; }
      if (t < kw) flCam(t, [9, 5, 38], [3, 2.6, 18], [0.5, 2.8, 2], [0.8, 2.6, 4], (t - s.t0) / (kw - s.t0), 46, 40);
      else if (t < kb) { const h = flHeadW(FL.inv); flCam(t, [h[0] + 0.7, h[1] + 0.05, h[2] - 2.6], [h[0] + 0.4, h[1] + 0.02, h[2] - 2.2], h, h, (t - kw) / (kb - kw), 36, 33); }
      else flCam(t, [13, 3.2, 26], [8, 2.6, 19], [0.5, 3.2, 2], [0.8, 3.0, 2], (t - kb) / (s.t1 - kb), 44, 40); } },
  // "¿Por qué han descubierto una estrategia ... convertir una propiedad deteriorada en una oportunidad de negocio?": inside the ruin, she walks in, the old kitchen, a spark of opportunity
  { id: 'estrategia', html(w, s) { flCaps(w, s); flPill(w, 'PROPIEDAD DETERIORADA', flK(s, 'det'), flK(s, 'opor') - 0.05, '#7a5a3a'); flPill(w, 'OPORTUNIDAD DE NEGOCIO', flK(s, 'opor'), 0, '#2fd07a', '#08130c'); },
    fn(t, u, s) { flSky('grim'); flDecay(1); flInside(1, 1, 1); const k = p3Smooth(p3Clamp(u * 1.4)); const p = flMix(flIn(2.2, 0, 3.4), flIn(-1.8, 0, -0.6), k);
      flAt(FL.inv, p, -2.36, { t, walk: k < 1 ? 1 : 0, head: [0.1, 0.3 * Math.sin(t * 0.9), 0], worry: 0.3 }); const ko = flE(t, flK(s, 'opor') - 0.2, 1.2); flSparks(t, [p[0], 1.6, p[2]], ko, 1.6);
      if (ko > 0) flSpot([p[0], 1.4, p[2]], 40 * ko, [0.6, 2.4, 1.2]);
      flCam(t, flIn(4.6, 2.0, 6.2), flIn(1.8, 1.6, 3.4), flIn(-1.5, 1.1, -1.5), flIn(-3.6, 1.0, -2.6), u, 46, 42); } },
  // "Funciona así. Una inversionista encuentra una casa que necesita muchas reparaciones": she walks along the front with a clipboard
  { id: 'funciona', html(w, s) { flCaps(w, s); flPill(w, 'NECESITA MUCHAS REPARACIONES', flK(s, 'muchas'), 0, '#d9362f'); },
    fn(t, u, s) { flSky('grim'); flDecay(1); const x = p3Lerp(-3.5, 2.5, u); flAt(FL.inv, [x, 0, 8.2], Math.PI / 2, { t, walk: 1, head: [0.15, -0.9, 0], aL: [1.0, 0.1, 1.2] }); flHold(FL.clip, FL.inv, false, [0, -0.05, 0.08], [-0.9, 0, 0]);
      flCam(t, [x + 3.2, 1.7, 14.5], [x + 2.2, 1.9, 13.0], [x - 0.5, 1.8, 5.5], [x, 2.0, 4.5], u, 44, 42); } },
  // "y negocia un precio por debajo de su valor potencial": the office: the contract with 100.000 $, the signature, the keys
  { id: 'negocia', html(w, s) { flCaps(w, s); flPill(w, '100.000 $', flK(s, 'precio'), 0, '#3a7ad8'); flPill(w, 'POR DEBAJO DE SU VALOR', flK(s, 'valor'), 0, '#f2c14e', '#141414', '', 1120); },
    fn(t, u, s) { flSky('in'); FL.monitor.visible = false; flAt(FL.inv, flBk(-0.35, 0, 0.45), Math.PI, { t, sit: 1, aR: [0.9, 0.1, 0.9], smile: 0.3 }); const kv = flE(t, flK(s, 'valor') - 0.3, 0.6);
      flAt(FL.seller, flBk(0.1, 0, -1.45), 0, { t, sit: 1, smile: 0.5, aR: [0.9 + kv * 0.4, 0.1, 0.5] }); FL.contract.visible = true; FL.contract.position.set(...flBk(-0.25, 0.795, -0.25)); FL.contract.rotation.set(-Math.PI / 2, 0, 0.1);
      FL.contractT.paint(String(Math.round(10 * p3Clamp((t - flK(s, 'precio')) / 1.2)))); FL.keys.visible = true; const kp = flMix(flBk(0.2, 0.9, -0.85), flBk(-0.3, 0.86, -0.05), kv); FL.keys.position.set(...kp); FL.keys.rotation.set(0, t, 0); FL.keys.scale.setScalar(2.2);
      flCam(t, flBk(2.4, 2.5, 1.0), flBk(2.0, 2.2, 0.6), flBk(-0.1, 0.9, -0.5), flBk(-0.15, 0.9, -0.45), u, 46, 42); } },
  // "Después contrata trabajadores, renueva los pisos, arregla las paredes, cambia la cocina": the renovation inside, one job at a time
  { id: 'obras', html(w, s) { flCaps(w, s); flPills(w, s, [['pisos', 'PISOS', '#3a7ad8'], ['paredes', 'PAREDES', '#e86a2c'], ['cocina', 'COCINA', '#2fd07a', '#08130c']]); },
    fn(t, u, s) { flSky('in'); flDecay(1); const kf = flE(t, flK(s, 'pisos') - 0.4, 1.4), kw = flE(t, flK(s, 'paredes') - 0.2, 1.2), kc = t > flK(s, 'cocina') ? 0 : 1; flInside(1 - kw, 1 - kf, kc);
      const ex = FL_IN[0] + 7 - 14 * (1 - kf); flAt(FL.workers[0], [Math.max(FL_IN[0] - 6, ex - 0.4), 0, 1.6], -Math.PI / 2, { t, lean: 0.5, aR: [1.2, 0.1, 0.3], aL: [1.2, 0.1, 0.3] }); flHold(FL.plank, FL.workers[0], true, [0, -0.05, 0.1], [0, Math.PI / 2, 0]);
      const rx = flIn(-2.5 + Math.sin(t * 0.8) * 1.2, 0, -3.1); flAt(FL.workers[1], rx, Math.PI, { t, aR: [2.2 + Math.sin(t * 6) * 0.35, 0.15, 0.3] }); flHold(FL.roller, FL.workers[1], true, [0, -0.02, 0], [0, 0, 0]);
      flSparks(t, flIn(-4.8, 1.2, -2.8), flE(t, flK(s, 'cocina'), 0.9), 2.2); flCam(t, flIn(4.4, 2.3, 6.0), flIn(2.4, 2.0, 4.6), flIn(-2.2, 1.0, -1.5), flIn(-3, 1.0, -2), u, 46, 44); } },
  // "y transforma completamente su apariencia": outside, the house turns from ruin to new in one sweep (the most satisfying moment)
  { id: 'transforma', html(w, s) { flCaps(w, s); flPill(w, 'TRANSFORMACIÓN TOTAL', flK(s, 'tr') + 0.1, 0, '#f2c14e', '#141414'); },
    fn(t, u, s) { const k = 1 - flE(t, flK(s, 'tr') - 0.1, s.t1 - flK(s, 'tr') - 0.35); flSky(k > 0.35 ? 'day' : 'gold'); flDecay(k); flSparks(t, [0.5, 2.5, 4.5], p3Clamp((1 - k) * 1.1), 6);
      flAt(FL.workers[0], [-3.5, 0, 6.5], Math.PI * 0.85, { t, aR: [1.4 + Math.max(0, Math.sin(t * 9)) * 0.6, 0.2, 0.6] }); flHold(FL.hammer, FL.workers[0], true, [0, -0.02, 0], [Math.sin(t * 9) * 0.6, 0, 0]);
      flAt(FL.workers[1], [4.5, 0, 6.8], -Math.PI * 0.85, { t, aR: [1.2, 0.2, 0.5], smile: 0.6 }); flLook(flOrbit([0.5, 2.6, 4], 0.55 - u * 0.9, 30, 3.0), [0.5, 2.4, 4], 46, t); } },
  // "Imagina comprar una casa por 100.000 dólares y gastar otros 30.000 en renovaciones": the chart: purchase bar, renovation on top; notes flying
  { id: 'numeros', html(w, s) { flCaps(w, s); flPill(w, '100.000 $', flK(s, 'c100'), 0, '#3a7ad8', '#fff', '', 1120); flPill(w, '30.000 $', flK(s, 'c30'), 0, '#e86a2c'); },
    fn(t, u, s) { const kc = flE(t, flK(s, 'c100') - 0.2, 0.6), kr = flE(t, flK(s, 'c30') - 0.2, 0.6); flChart(kc, kr, 0, 0);
      flLab('compra', flCh(-1.2, 100 * FL_M * kc + 0.45, 0.8), kc); flLab('reno', flCh(-1.2, 130 * FL_M * kr + 0.45, 0.8), kr); flNotesFly(t, flCh(-4, 0.5, 2), flCh(-1.2, 2.6, 0), p3Clamp(u * 1.3), 18, 1.0);
      flCam(t, flCh(0.6, 2.8, 11.5), flCh(0.2, 3.0, 10.2), flCh(-0.3, 2.0, 0), flCh(-0.2, 2.2, 0), u, 42, 40); } },
  // "Si después puedes venderla por 170.000, la diferencia sería de 40.000 dólares": the sale bar grows; the gold gap lights up (before costs)
  { id: 'venta', html(w, s) { flCaps(w, s); flPill(w, '170.000 $', flK(s, 'v170'), 0, '#2fd07a', '#08130c', '', 1120); flPill(w, '40.000 $ · ANTES DE GASTOS', flK(s, 'd40'), 0, '#f2c14e', '#141414'); },
    fn(t, u, s) { const kv = flE(t, flK(s, 'v170') - 0.3, 0.7), kd = flE(t, flK(s, 'd40') - 0.2, 0.5); flChart(1, 1, kv, kd); flLab('compra', flCh(-1.2, 100 * FL_M + 0.45, 0.8), 1); flLab('reno', flCh(-1.2, 130 * FL_M + 0.45, 0.8), 1);
      flLab('venta', flCh(1.2, 130 * FL_M * kv + 0.45, 0.8), kv * (1 - kd)); flLab('dif', flCh(1.2, 170 * FL_M + 0.55, 0.8), kd); flLab('antes', flCh(1.2, 170 * FL_M + 0.05, 0.9), kd); FL.fbars.dif.scale.setScalar(1 + 0.04 * kd * Math.sin(t * 6));
      flCam(t, flCh(-0.6, 3.0, 11.6), flCh(0.4, 3.3, 10.6), flCh(0.1, 2.3, 0), flCh(0.4, 2.7, 0), u, 42, 42); } },
  // "Pero cuidado, todavía debes descontar impuestos, intereses, comisiones y otros gastos": the costs eat the gold gap; then she checks the bills
  { id: 'cuidado', html(w, s) { flCaps(w, s); flPills(w, s, [['imp', 'IMPUESTOS', '#d9362f'], ['int', 'INTERESES', '#8a5ad0'], ['com', 'COMISIONES', '#e86a2c'], ['otros', 'OTROS GASTOS', '#6a7a8a']]); },
    fn(t, u, s) { const tc = flK(s, 'com') - 0.15; const c = [flE(t, flK(s, 'imp') - 0.2, 0.5) * 0.3, flE(t, flK(s, 'int') - 0.2, 0.5) * 0.22, flE(t, flK(s, 'com') - 0.2, 0.5) * 0.15, flE(t, flK(s, 'otros') - 0.2, 0.5) * 0.12];
      if (t < tc) { flChart(1, 1, 1, 1, c); ['g0', 'g1'].forEach((g, i) => flLab(g, flCh(2.9, 170 * FL_M - (c.slice(0, i).reduce((a, b) => a + b, 0) + c[i] / 2) * 40 * FL_M, 0.8), c[i] > 0.01 ? 1 : 0)); flLab('dif', flCh(1.2, 170 * FL_M + 0.55, 0.8), 1);
        flCam(t, flCh(2.2, 3.6, 9.0), flCh(1.8, 3.7, 8.0), flCh(1.3, 3.2, 0), flCh(1.3, 3.3, 0), (t - s.t0) / (tc - s.t0), 40, 38); }
      else { flSky('in'); flInside(0, 0, 0); flAt(FL.inv, [FL_TABLE[0], 0, FL_TABLE[2] + 0.75], Math.PI, { t, sit: 1, worry: 0.8, aR: [0.9, 0.1, 0.9], aL: [2.2, 0.3, 2.2], head: [0.35, 0, 0] });
        FL.bills.visible = true; FL.bills.position.set(FL_TABLE[0], FL_TABLE[1] + 0.02, FL_TABLE[2]); FL.bills.scale.setScalar(1.6);
        flCam(t, [FL_TABLE[0] + 1.8, 1.9, FL_TABLE[2] - 1.6], [FL_TABLE[0] + 1.2, 1.8, FL_TABLE[2] - 1.2], [FL_TABLE[0], 1.0, FL_TABLE[2] + 0.4], [FL_TABLE[0], 1.05, FL_TABLE[2] + 0.5], (t - tc) / (s.t1 - tc), 40, 38); } } },
  // "Y tampoco existe garantía de venderla por ese precio": the sign says 170.000 $, the cold light; she waits by it
  { id: 'garantia', html(w, s) { flCaps(w, s); flPill(w, 'SIN GARANTÍA DE VENTA', flK(s, 'gar') + 0.1, 0, '#d9362f'); },
    fn(t, u, s) { flSky('grim'); flDecay(0); FL.signT.paint('v170'); flAt(FL.inv, [-4.0, 0, 8.0], 0.6, { t, worry: 0.7, aL: [0.2, 0.2, 0.3], head: [0, -0.5 + Math.sin(t * 0.6) * 0.2, 0] });
      flCam(t, [-1.0, 1.6, 13.5], [-2.2, 1.5, 12.0], [-4.6, 1.4, 7.4], [-4.8, 1.4, 7.4], u, 40, 36); } },
  // "El verdadero secreto no está en comprar la casa más bonita": the ruin again; she looks at it from the street
  { id: 'secreto', html(w, s) { flCaps(w, s); flPill(w, 'NO ES LA CASA MÁS BONITA', flK(s, 'bonita'), 0, '#ffffff', '#141414'); },
    fn(t, u, s) { flSky('grim'); flDecay(1); FL.signT.paint('vieja'); flAt(FL.inv, FL_IV, Math.PI, { t, aR: [0.1, 0.1, 0.1], head: [-0.1, 0, 0] });
      flCam(t, [3.4, 2.0, 16.5], [2.6, 1.9, 14.8], [0.6, 2.2, 2], [0.4, 2.6, 2], u, 44, 40); } },
  // "Está en descubrir el potencial que nadie más está viendo": the ruin turns new at sunset; she smiles; the camera pulls far back over the run-down street
  { id: 'final', html(w, s) { flCaps(w, s); flPill(w, 'EL POTENCIAL QUE NADIE VE', flK(s, 'nadie'), 0, '#f2c14e', '#141414'); },
    fn(t, u, s) { const k = 1 - flE(t, flK(s, 'pot') - 0.3, 1.1); flSky(k > 0.5 ? 'grim' : 'gold'); flDecay(k); FL.signT.paint('vendida'); flSparks(t, [0.5, 2.5, 4.5], p3Clamp((1 - k) * 1.2), 6);
      flAt(FL.inv, FL_IV, Math.PI - 0.25, { t, smile: 1 - k, aR: [0.15, 0.1, 0.1] }); const kb = p3Smooth(p3Clamp((t - flK(s, 'pot') - 0.6) / (s.t1 - flK(s, 'pot') - 0.6)));
      flLook(flMix([2.4, 1.8, 14], [12, 14, 52], kb), flMix([0.6, 2.4, 3], [0, 2.4, -2], kb), 42 + kb * 4, t); } },
];
flShots(FL_SHOTS, (t, u, shot, s) => { flRest(t); flRest2(t); shot.fn(t, u, s); });
