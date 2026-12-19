// Scenes of "Jadav Payeng, el hombre que creó un bosque": each one only assembles the world (world3d.ts). Every shot moves. All text is HTML.
const jaEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const jaPill = (bg: string, fg: string, txt: string, size = 70) => `<div style="font:900 ${size}px/1 ${JA_FONT};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.4);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const jaTag = (w: World, txt: string, at: number, top = 1180, bg = '#f2c14e', fg = '#141210', until = 0, size = 66, rot = -2) => {
  const b = jaEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`, jaPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at); if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until); };
const jaBig = (w: World, l1: string, l2: string, at: number, top = 560, col = '#ffd45a', until = 0, size = 92) => {
  const b = jaEl(w, `position:absolute;left:40px;width:1000px;top:${top}px;text-align:center;opacity:0;text-shadow:0 8px 30px rgba(0,0,0,0.85)`,
    `${l1 ? `<div style="font:900 ${size}px/1.02 ${JA_FONT};letter-spacing:-2px;color:#fff;-webkit-text-stroke:4px #0b0b0f;paint-order:stroke fill">${l1}</div>` : ''}<div style="font:900 ${size * 1.12}px/1.02 ${JA_FONT};letter-spacing:-2px;color:${col};-webkit-text-stroke:4px #0b0b0f;paint-order:stroke fill;margin-top:6px">${l2}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.3, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.32, ease: 'power3.out' }, at); w.tl.fromTo(b, { scale: 1 }, { scale: 1.04, duration: 2.5, ease: 'sine.inOut' }, at + 0.32);
  if (until) w.tl.to(b, { opacity: 0, y: -16, duration: 0.25 }, until); };
const jaFlash = (w: World, at: number, op = 0.5, col = '#ffffff') => { const f = jaEl(w, `position:absolute;inset:0;background:${col};opacity:0`); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.45 }, at + 0.04); };
const jaFade = (w: World, a: number, b: number, from = 0, to = 1, col = '#000') => { const f = jaEl(w, `position:absolute;inset:0;background:${col};opacity:${from}`); w.tl.fromTo(f, { opacity: from }, { opacity: to, duration: b - a, ease: 'power1.inOut' }, a); };
const JA_HOT = /^(bosque|arena|1979|16|jadav|payeng|brahmaputra|india|serpientes|calor|20|brotes|bambú|árboles|años|aves|animales|molai|550|hectáreas|elefantes|ciervos|rinocerontes|sombra|rendirse)$/i;
const jaStyle = () => { if (document.getElementById('ja-style')) return; const st = document.createElement('style'); st.id = 'ja-style';
  st.textContent = `.label { font-size: 30px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(10,16,10,0.7) !important; color: #ffd45a !important; border: 3px solid #ffd45a; letter-spacing: 6px !important; font-family: ${JA_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.9); } .ja-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 68px/1.12 ${JA_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .ja-cap span { display:inline-block; margin: 0 9px; } .ja-cap .hot { color:#ffd45a }`; document.head.appendChild(st); };
const jaCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  jaStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return; const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = jaEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]$/g, '').replace(/^[¿¡]/, ''); return `<span class="${JA_HOT.test(clean) ? 'hot' : ''}">${x.w}</span>`; }).join(' ')); e.className = 'ja-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); }); };
const jaK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const jaGray = (k: number) => (JA.st.grade.uniforms.uGray.value = k);
const jaWalk = (who: any, t: number, a: Vec3, b: Vec3, u: number, o: JaPose = {}, speed = 1) => { const p = jaMix(a, b, u); jaAt(who, p, Math.atan2(b[0] - a[0], b[2] - a[2]), { t, walk: u < 1 ? speed : 0, ...o }); return p; };
const JA_TEEN_A: Vec3 = [-7, 0, 8.5], JA_TEEN_B: Vec3 = [-1.0, 0, 7.2];

const JA_SHOTS: { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void }[] = [
  // GANCHO: a fast flight over endless sand under a harsh sun, a dive to a single green sprout, an extreme close-up; it grows into a giant tree,
  // the camera rockets up to reveal a forest to the horizon; then Jadav, grown old, contemplating it
  { id: 'hook', html(w, s) { jaCaptions(w, s); jaFlash(w, jaK(s, 'bosque'), 0.4, '#fff6d0'); jaFlash(w, jaK(s, 'arena'), 0.3); },
    fn(t, u, s) { const tb = jaK(s, 'brote'), tg = jaK(s, 'bosque'), ta = jaK(s, 'arena');
      if (t < tg) { jaSky('noon'); jaGrow(0, t); JA.hero.visible = true; JA.heroSet(0); JA.heroSprout.visible = t > tb - 0.3; JA.heroSprout.scale.setScalar(t > tb - 0.3 ? jaE(t, tb - 0.3, 0.3) : 0.01); jaMotes(t, [0, 0, 2], 5, 1.5);
        const k = p3Clamp(t / tg); jaLook(jaMix([30, 50, 160], [0.25, 0.22, 0.9], Math.pow(k, 0.7)), jaMix([0, 0, -40], [0, 0.18, 0], Math.pow(k, 0.5)), 46 - k * 16, t); jaFocus([0, 0.2, 0], 0.15, k * 1.3); }
      else if (t < ta) { const k = p3Clamp((t - tg) / (ta - tg)); jaSky('noon', 'day', k); jaGrow(k * 1.05, t); JA.hero.visible = true; JA.heroSet(k * 1.4); jaLook(jaMix([0.6, 0.6, 1.6], [30, 48, 70], p3Smooth(k)), jaMix([0, 0.5, 0], [0, 4, -30], p3Smooth(k)), 34 + k * 12, t); }
      else { const k = p3Clamp((t - ta) / (s.t1 - ta)); jaSky('sunset'); jaGrow(1, t); JA.hero.visible = true; JA.heroSet(1); jaAt(JA.old, [0.8, 0, 10.5], Math.PI + 0.2, { t, head: [-0.1, 0.1, 0] }); const h = jaHeadW(JA.old);
        jaCam(t, [h[0] + 0.6, h[1] + 0.3, h[2] + 2.4], [h[0] + 0.4, h[1] + 0.15, h[2] + 1.9], [h[0] - 1, h[1], h[2] - 8], [h[0] - 1, h[1] + 1, h[2] - 10], k, 40, 38); } } },
  // "Esta historia parece imposible, pero ocurrió de verdad": an orbit to his face, golden light through the leaves
  { id: 'imposible', html(w, s) { jaCaptions(w, s); jaTag(w, 'HISTORIA REAL', jaK(s, 'ocurrio'), 1180, '#2f8a4a', '#fff'); },
    fn(t, u, s) { jaSky('sunset'); jaGrow(1, t); JA.hero.visible = true; JA.heroSet(1); jaAt(JA.old, [0.8, 0, 10.5], Math.PI + 0.2 - u * 0.5, { t, smile: 0.4 + u * 0.3, head: [0, -0.2 + u * 0.4, 0] }); const h = jaHeadW(JA.old);
      jaLook(jaOrbit(h, Math.PI + 0.4 + u * 1.3, 2.1, 0.1), h, 34, t); jaFocus(h, 0.22, 1); jaSpot(h, 18, [1, 1, -1.4], 0.5, '#ffb070'); jaMotes(t, h, 2, 2); } },
  // "En 1979, un adolescente de apenas 16 años llamado Jadav Payeng": the bare sand; young Jadav walks; a side tracking shot
  { id: 'n1979', html(w, s) { jaCaptions(w, s); jaFade(w, s.t0, s.t0 + 0.3, 1, 0, '#fff'); jaBig(w, '1979', 'TODO COMENZÓ', jaK(s, 'n1979'), 560, '#ffd45a', jaK(s, 'n16') - 0.1, 92);
      jaTag(w, '16 AÑOS', jaK(s, 'n16'), 1060, '#f2c14e', '#141210', 0, 62, 2); jaTag(w, 'JADAV PAYENG', jaK(s, 'jadav'), 1180, '#2f8a4a', '#fff'); },
    fn(t, u, s) { jaSky('noon'); jaGrow(0, t); jaMotes(t, [-3, 0, 8], 6, 2); const p = jaWalk(JA.teen, t, JA_TEEN_A, JA_TEEN_B, u * 0.8, { head: [0, -0.2 * Math.sin(t * 0.6), 0] });
      jaCam(t, [p[0] - 1.8, 1.3, p[2] + 4.2], [p[0] + 0.2, 1.5, p[2] + 3.0], [p[0], 1.1, p[2]], [p[0], 1.5, p[2]], u, 40, 34); jaFocus([p[0], 1.3, p[2]], 0.3, 0.6); } },
  // "caminaba por una zona arenosa junto al río Brahmaputra, en la India": aerial over the sandbar and the wide river; the boy is tiny
  { id: 'rio', html(w, s) { jaCaptions(w, s); jaTag(w, 'RÍO BRAHMAPUTRA · INDIA', jaK(s, 'rio'), 1180, '#2a6aa8', '#fff', 0, 56); },
    fn(t, u, s) { jaSky('noon'); jaGrow(0, t); jaWalk(JA.teen, t, JA_TEEN_B, [0.5, 0, 6.8], u * 0.5); jaCam(t, [-20, 9, 30], [12, 22, 46], [-1, 0, 6], [0, 0, 20], u, 44, 46); } },
  // "Entonces encontró algo que lo dejó completamente impactado": he stops; a quick push to his face, shocked
  { id: 'impactado', html(w, s) { jaCaptions(w, s); },
    fn(t, u, s) { jaSky('noon'); jaGrow(0, t); JA.snakes.forEach((x: any) => (x.visible = true)); const te = jaK(s, 'encontro'), ki = jaE(t, jaK(s, 'imp') - 0.2, 0.3);
      jaAt(JA.teen, [0.5, 0, 6.8], Math.PI - 0.5, { t, worry: jaE(t, te, 0.4), open: ki * 0.6, head: [0.35 * jaE(t, te, 0.5), 0, 0], lean: -0.05 * ki }); const h = jaHeadW(JA.teen);
      jaCam(t, [h[0] - 1.4, h[1] + 0.1, h[2] - 3.2], [h[0] - 0.7, h[1] + 0.05, h[2] - 1.8], h, h, jaE(t, te, (s.t1 - te) * 0.9), 40, 32); jaFocus(h, 0.22, 1); jaSpot(h, 16, [-0.6, 1.2, -1.2], 0.5, '#fff4e0'); } },
  // "Había numerosas serpientes muertas sobre la arena": a slow low pan over the still snakes on the hot sand (muted, documentary)
  { id: 'serpientes', html(w, s) { jaCaptions(w, s); },
    fn(t, u, s) { jaSky('noon'); jaGrow(0, t); jaGray(0.35); JA.snakes.forEach((x: any) => (x.visible = true)); jaAt(JA.teen, [3.5, 0, 10.5], Math.PI - 0.5, { t, worry: 1, head: [0.4, 0, 0] }); jaMotes(t, [-1, 0, 7], 4, 0.8);
      jaCam(t, [-4, 1.7, 12.5], [0.5, 1.5, 12.8], [-1.8, 0.1, 7], [0.2, 0.1, 7], u, 40, 38); jaFocus([-1, 0.1, 7.2], 0.3, 0.4); } },
  // "Las inundaciones las habían arrastrado hasta allí": at the river's edge, the brown water, driftwood left by the floods
  { id: 'inundaciones', html(w, s) { jaCaptions(w, s); jaTag(w, 'INUNDACIONES', jaK(s, 'inund'), 1180, '#2a6aa8', '#fff'); },
    fn(t, u, s) { jaSky('morning'); jaGrow(0, t); jaGray(0.2); JA.drift.forEach((d: any) => (d.visible = true)); JA.snakes.forEach((x: any) => (x.visible = true)); jaCam(t, [8, 0.6, 30], [2, 1.6, 24], [0, 0.2, 14], [-2, 0, 8], u, 40, 40); } },
  // "y al no encontrar árboles donde refugiarse, murieron por el calor": the white sun, shimmering heat, not a single tree
  { id: 'calor', html(w, s) { jaCaptions(w, s); jaTag(w, 'NI UN ÁRBOL', jaK(s, 'arboles'), 1180, '#e85a2a', '#fff', jaK(s, 'calor') - 0.1); jaFlash(w, jaK(s, 'calor'), 0.35, '#fff2c0'); },
    fn(t, u, s) { jaSky('noon'); JA.elev = 0.75; jaGrow(0, t); jaMotes(t, [0, 0, 4], 7, 3, 1.4); jaAt(JA.teen, [0.5, 0, 6.8], Math.PI - 0.2, { t, head: [-0.5 * u, 0, 0], worry: 0.8 }); jaCam(t, [3, 0.4, 14], [2, 0.8, 12], [0, 0.6, 4], [5, 5, -30], u, 42, 46); } },
  // "Jadav decidió que tenía que hacer algo": a slow push on his face, his brows set; warm light
  { id: 'decidio', html(w, s) { jaCaptions(w, s); },
    fn(t, u, s) { jaSky('morning'); jaGrow(0, t); jaAt(JA.teen, [0.5, 0, 6.8], Math.PI * 0.8, { t, worry: 0.3, head: [-0.05, 0, 0] }); const h = jaHeadW(JA.teen); jaCam(t, [h[0] + 1.6, h[1] - 0.2, h[2] - 2.0], [h[0] + 0.9, h[1] - 0.05, h[2] - 1.1], h, h, u, 36, 30); jaFocus(h, 0.2, 1.1); jaSpot(h, 10, [1, 1, -1], 0.5, '#fff2dc'); } },
  // "Comenzó plantando alrededor de 20 pequeños brotes de bambú": his hands place bamboo shoots in the sand, one by one
  { id: 'brotes', html(w, s) { jaCaptions(w, s); jaBig(w, 'UNOS CUANTOS', 'BROTES', jaK(s, 'n20'), 560, '#7ad04a', 0, 86); jaTag(w, '20 BROTES DE BAMBÚ', jaK(s, 'brotes'), 1180, '#2f8a4a', '#fff'); },
    fn(t, u, s) { jaSky('morning'); jaGrow(0, t); const n = Math.min(20, Math.floor(u * 22) + 3); jaSprouts(n, 0.3); jaAt(JA.teen, [0.2, 0, 1.6], Math.PI, { t, kneel: 1, aR: [0.9 + Math.sin(t * 3) * 0.2, 0.1, 0.3], aL: [0.6, 0.1, 0.4], head: [0.5, 0, 0] });
      const hd = jaHandW(JA.teen); JA.hand.visible = true; JA.hand.position.set(hd[0], hd[1] - 0.12, hd[2]); JA.hand.scale.setScalar(1.0);
      jaCam(t, [hd[0] + 0.9, hd[1] + 0.5, hd[2] - 1.6], [hd[0] + 1.6, hd[1] + 1.2, hd[2] - 2.6], hd, [0, 0.3, 0.4], u, 34, 40); jaFocus(hd, 0.24, 1 - u * 0.5); } },
  // "pero lo más increíble vino después": the camera rises from the little shoots up into the sky
  { id: 'increible', html(w, s) { jaCaptions(w, s); },
    fn(t, u, s) { jaSky('morning', 'day', u); jaGrow(0, t); jaSprouts(20, 0.45); jaAt(JA.teen, [0.6, 0, 2.6], Math.PI + 0.4, { t, smile: 0.5, head: [0.3, 0, 0] }); jaCam(t, [1, 0.5, -1.6], [6, 26, 20], [0, 0.2, 0.2], [0, 0, -10], u, 36, 46); } },
  // "Cuando terminó un proyecto de reforestación en aquella zona": workers plant saplings in rows; Jadav among them
  { id: 'proyecto', html(w, s) { jaCaptions(w, s); jaTag(w, 'REFORESTACIÓN', jaK(s, 'ref'), 1180, '#2f8a4a', '#fff'); },
    fn(t, u, s) { jaSky('day'); jaGrow(0.08, t); jaSprouts(24, 0.7); JA.workers.forEach((wk: any, i: number) => jaAt(wk, [-2.2 + i * 4.2, 0, -1.2 + i * 0.6], i ? -0.6 : 0.5, { t, kneel: 1, aR: [0.9 + Math.sin(t * 3 + i) * 0.2, 0.1, 0.3], head: [0.5, 0, 0] }));
      jaAt(JA.mid, [0.6, 0, 2.4], Math.PI + 0.2, { t, kneel: 1, aR: [0.8 + Math.sin(t * 2.5) * 0.2, 0.1, 0.4], head: [0.4, 0, 0] }); jaLook(jaOrbit([0, 0.6, 0.5], -0.6 + u * 0.9, 7, 2.5), [0, 0.6, 0.5], 40, t); } },
  // "los demás trabajadores se marcharon": they pick up and walk away towards the river; he stays, watching them go
  { id: 'marcharon', html(w, s) { jaCaptions(w, s); },
    fn(t, u, s) { jaSky('day', 'sunset', u * 0.5); jaGrow(0.1, t); jaSprouts(24, 0.75); JA.workers.forEach((wk: any, i: number) => jaWalk(wk, t, [-2.2 + i * 4.2, 0, -1.2 + i * 0.6], [-6 + i * 10, 0, 18], u * 0.8, {}, 1));
      jaAt(JA.mid, [0.6, 0, 2.4], 0.2, { t, head: [0, 0.3 * Math.sin(t * 0.7), 0], worry: 0.2 }); jaCam(t, [0.8, 1.6, -2.0], [0.7, 1.7, -1.0], [0, 1.2, 8], [0, 1.0, 12], u, 40, 36); } },
  // "Jadav decidió quedarse": a low heroic angle, alone among the shoots
  { id: 'quedarse', html(w, s) { jaCaptions(w, s); jaFlash(w, jaK(s, 'queda'), 0.25, '#fff2c0'); },
    fn(t, u, s) { jaSky('sunset'); jaGrow(0.1, t); jaSprouts(24, 0.8); jaAt(JA.mid, [0.6, 0, 2.4], Math.PI - 0.3, { t, smile: 0.2, head: [-0.05, 0, 0] }); const h = jaHeadW(JA.mid);
      jaCam(t, [h[0] - 1.6, 0.4, h[2] - 3.2], [h[0] - 1.0, 0.5, h[2] - 2.6], [h[0], h[1] - 0.3, h[2]], [h[0], h[1], h[2]], u, 38, 34); jaSpot(h, 18, [-1, 1, -1.5], 0.5, '#ffb070'); } },
  // "Día tras día siguió plantando árboles, cuidando las plantas y regando los pequeños brotes": the watering pot, the drops; the shoots grow
  { id: 'dia', html(w, s) { jaCaptions(w, s); jaBig(w, 'DÉCADAS DE', 'DEDICACIÓN', jaK(s, 'planta'), 560, '#ffd45a', 0, 86); },
    fn(t, u, s) { jaSky('morning', 'day', u); jaGrow(0.1 + u * 0.15, t); jaSprouts(24, 0.8 + u * 0.6); const tr = jaK(s, 'riega');
      if (t < tr) { const p = jaWalk(JA.mid, t, [-3, 0, 4], [-0.6, 0, 1.6], p3Clamp((t - s.t0) / (tr - s.t0)), { aR: [0.6, 0.15, 0.4] }); const hd = jaHandW(JA.mid); JA.pot.visible = true; JA.pot.position.set(hd[0], hd[1] - 0.1, hd[2]); JA.pot.rotation.set(0, JA.mid.rotation.y + Math.PI / 2, 0);
        jaLook([p[0] + 2.6, 1.3, p[2] + 2.0], [p[0], 0.9, p[2]], 40, t); }
      else { jaAt(JA.mid, [-0.6, 0, 1.6], 2.3, { t, aR: [0.9, 0.2, 0.2], lean: 0.15, head: [0.4, 0, 0] }); const hd = jaHandW(JA.mid); JA.pot.visible = true; JA.pot.position.set(hd[0], hd[1] - 0.1, hd[2]); JA.pot.rotation.set(0, 2.3 - Math.PI / 2, -0.6); const sp: Vec3 = [hd[0] + 0.3, hd[1] + 0.0, hd[2] - 0.2]; jaWater(t, sp);
        jaCam(t, [sp[0] + 1.2, 0.5, sp[2] - 1.0], [sp[0] + 0.9, 0.4, sp[2] - 0.7], [sp[0], 0.25, sp[2]], [sp[0], 0.2, sp[2]], p3Clamp((t - tr) / (s.t1 - tr)), 34, 30); jaFocus([sp[0], 0.2, sp[2]], 0.24, 1); } } },
  // "Pasaron los años y lo que antes era una tierra prácticamente desnuda comenzó a transformarse": the big time-lapse: suns rise and set, the forest spreads
  { id: 'anos', html(w, s) { jaCaptions(w, s); jaTag(w, 'PASAN LOS AÑOS', jaK(s, 'anos'), 1180, '#f2c14e'); },
    fn(t, u, s) { const cyc = jaCycle(u * 3); const mode: JaMode[] = ['morning', 'day', 'sunset']; const a = mode[Math.floor(u * 3) % 3], b = mode[(Math.floor(u * 3) + 1) % 3]; jaSky(a, b, cyc); JA.elev = 0.2 + Math.sin(cyc * Math.PI) * 1.0;
      jaGrow(0.25 + u * 0.62, t); jaSprouts(24, 1.4); JA.hero.visible = true; JA.heroSet(0.1 + u * 0.55); jaAt(JA.mid, [1.6, 0, 3], -2.4 + Math.floor(u * 6) * 0.8, { t, kneel: Math.floor(u * 6) % 2, aR: [0.8, 0.1, 0.4] });
      jaLook(jaOrbit([0, 0, -6], 0.3 + u * 1.6, 34 - u * 6, 18 - u * 4), [0, 2, -10], 44, t); } },
  // "Los árboles crecieron, llegaron las aves y regresaron los animales": butterflies close, a flock of birds, deer stepping between young trees
  { id: 'vida', html(w, s) { jaCaptions(w, s); jaBig(w, 'EL REGRESO', 'DE LA VIDA', jaK(s, 'aves'), 560, '#7ad04a', 0, 86); },
    fn(t, u, s) { jaSky('day'); jaGrow(0.9, t); JA.hero.visible = true; JA.heroSet(0.75); jaRays([0, 0, -2], 0.7); const tb = jaK(s, 'aves'), tn = jaK(s, 'animales');
      if (t < tb) { jaFlies(t, [1.2, 0.6, 6]); jaCam(t, [1.2, 1.0, 9.4], [1.5, 1.2, 8.6], [1.2, 1.0, 6], [1.2, 1.1, 6], p3Clamp((t - s.t0) / (tb - s.t0)), 34, 30); jaFocus([1.2, 1.1, 6], 0.25, 0.9); }
      else if (t < tn) { jaBirds(t, [0, 0, -6], 10, 9, 8); jaCam(t, [0, 3, 12], [0, 6, 10], [0, 9, -4], [0, 11, -6], p3Clamp((t - tb) / (tn - tb)), 42, 42); }
      else { JA.deer.forEach((d: any, i: number) => jaAt(d, [-3 + i * 1.6 + (t - tn) * 0.5, 0, 4 - i * 1.4], 1.3, { t, walk: i === 1 ? 0 : 1, graze: i === 1 ? 1 : 0 })); jaCam(t, [2.5, 1.0, 9], [1.5, 1.1, 8], [-1, 0.9, 3], [0, 0.9, 3], p3Clamp((t - tn) / (s.t1 - tn)), 40, 38); } } },
  // "Con el tiempo, aquel terreno se convirtió en un enorme bosque conocido como Molai Forest": from a leaf in close-up to an immense aerial over the canopy
  { id: 'molai', html(w, s) { jaCaptions(w, s); jaBig(w, 'BOSQUE', 'MOLAI', jaK(s, 'molai'), 560, '#7ad04a', 0, 96); jaFlash(w, jaK(s, 'bosque'), 0.3, '#fff6d0'); },
    fn(t, u, s) { jaSky('day', 'sunset', u * 0.6); jaGrow(1, t); JA.hero.visible = true; JA.heroSet(1); const k = Math.pow(p3Smooth(u), 1.6); jaBirds(t, [0, 0, -10], 8, 20, 22);
      jaLook(jaMix([2.4, 9.5, 2.2], [60, 90, 120], k), jaMix([1.6, 9.6, 0.6], [0, 0, -60], k), 30 + k * 16, t); jaFocus([1.6, 9.6, 0.6], 0.2, (1 - k) * 1.2); } },
  // "Aproximadamente 550 hectáreas de bosque": a sweeping aerial over the canopy to the river at sunset
  { id: 'hectareas', html(w, s) { jaCaptions(w, s); jaBig(w, '550 HECTÁREAS', 'DE BOSQUE', jaK(s, 'n550'), 560, '#7ad04a', 0, 90); },
    fn(t, u, s) { jaSky('sunset'); jaGrow(1, t); JA.hero.visible = true; JA.heroSet(1); jaBirds(t, [0, 0, -20], 10, 30, 26); jaLook(jaOrbit([0, 0, -20], 2.6 + u * 0.8, 150, 80), [0, 0, -20], 44, t); } },
  // "...elefantes, ciervos, rinocerontes y otros animales salvajes": an elephant mother and calf walk by, deer graze, a rhino in the grass
  { id: 'animales', html(w, s) { jaCaptions(w, s); jaTag(w, 'ELEFANTES', jaK(s, 'ele'), 1060, '#8a8580', '#fff', 0, 58, 2); jaTag(w, 'CIERVOS', jaK(s, 'ciervos'), 1140, '#a8683a', '#fff', 0, 58, -2); jaTag(w, 'RINOCERONTES', jaK(s, 'rino'), 1220, '#5a5a5a', '#fff', 0, 58, 2); },
    fn(t, u, s) { jaSky('day'); jaGrow(1, t); jaRays([0, 0, 0], 0.8); jaBirds(t, [0, 0, -4], 6, 8, 9); const te = jaK(s, 'ele'), tc = jaK(s, 'ciervos'), tr = jaK(s, 'rino');
      const ep = (t - s.t0) * 0.7; jaAt(JA.eleA, [-6 + ep, 0, -1], Math.PI / 2, {}); JA.eleA.poseE({ t, walk: 1 }); jaAt(JA.eleB, [-7.6 + ep, 0, 0.6], Math.PI / 2, {}); JA.eleB.poseE({ t: t + 0.4, walk: 1 });
      JA.deer.forEach((d: any, i: number) => jaAt(d, [3 + i * 1.3, 0, 4 - i * 1.2], -0.8 + i * 0.6, { t: t + i, graze: i % 2, walk: i % 2 ? 0 : 0.4 })); jaAt(JA.rhino, [-1.5, 0, 6.5], 0.5, { t, walk: 0.4, graze: 0.5 });
      if (t < tc) jaCam(t, [0, 1.6, 9], [-1, 1.8, 8], [-5 + ep, 2.2, -0.5], [-4.5 + ep, 2.2, -0.5], p3Clamp((t - s.t0) / (tc - s.t0)), 42, 40);
      else if (t < tr) jaCam(t, [6.5, 1.0, 7], [6, 1.1, 6.6], [4, 0.9, 3.4], [4.2, 0.9, 3.2], p3Clamp((t - tc) / (tr - tc)), 36, 34);
      else jaCam(t, [1.8, 1.3, 12.8], [1.2, 1.3, 12.2], [-1.5, 0.7, 6.5], [-1.4, 0.8, 6.3], p3Clamp((t - tr) / (s.t1 - tr)), 36, 32); } },
  // "Aquel adolescente que sólo quería evitar que otros animales murieran por falta de sombra": the boy on the bare sand (memory) dissolves into the man in the shade
  { id: 'sombra', html(w, s) { jaCaptions(w, s); const tm = jaK(s, 'murieran'), f = jaEl(w, 'position:absolute;inset:0;background:#fff;opacity:0'); w.tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.inOut', immediateRender: false }, tm - 0.25); w.tl.fromTo(f, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: 'power1.inOut', immediateRender: false }, tm); },
    fn(t, u, s) { const tm = jaK(s, 'murieran');
      if (t < tm) { jaSky('noon'); jaGrow(0, t); jaGray(0.45); jaSprouts(3, 0.3); jaAt(JA.teen, [0.2, 0, 1.6], Math.PI, { t, kneel: 1, aR: [0.8, 0.1, 0.4], head: [0.5, 0, 0] }); jaCam(t, [3, 2.2, -2.4], [2.4, 1.8, -1.6], [0.2, 0.5, 1.4], [0.2, 0.5, 1.4], p3Clamp((t - s.t0) / (tm - s.t0)), 38, 34); }
      else { jaSky('forest'); jaGrow(1, t); JA.hero.visible = true; JA.heroSet(1); jaRays([0, 0, 0], 1); jaAt(JA.old, [0.9, 0, 1.6], Math.PI + 0.3, { t, smile: 0.5, head: [-0.2, 0, 0] }); jaMotes(t, [0.5, 0, 1.6], 3, 3); jaCam(t, [3, 2.2, -2.4], [2.6, 1.9, -1.8], [0.6, 1.4, 1.4], [0.8, 1.6, 1.6], p3Clamp((t - tm) / (s.t1 - tm)), 38, 34); } } },
  // "terminó convirtiéndose en uno de los reforestadores más conocidos de la India": we follow him from behind on the forest path; the camera swings round to his satisfied face
  { id: 'reforestadores', html(w, s) { jaCaptions(w, s); jaTag(w, 'UNO DE LOS MÁS CONOCIDOS DE LA INDIA', jaK(s, 'india'), 1180, '#2f8a4a', '#fff', 0, 46); },
    fn(t, u, s) { jaSky('forest'); jaGrow(1, t); JA.hero.visible = true; JA.heroSet(1); jaRays([0, 0, 8], 1); jaFlies(t, [0.6, 0.5, 9], 4, 2); jaBirds(t, [0, 0, 6], 5, 6, 9); const p = jaWalk(JA.old, t, [0.3, 0, 14], [0.3, 0, 9.5], u * 0.95, { smile: 0.6, head: [0, 0.3 * Math.sin(t * 0.6), 0] }, 0.8); const h = jaHeadW(JA.old);
      jaLook(jaOrbit([p[0], h[1], p[2]], 0.2 + p3Smooth(u) * (Math.PI - 0.6), 2.4, 0.1), [p[0], h[1] - 0.1, p[2]], 36, t); jaFocus(h, 0.22, 0.8); jaSpot(h, 14, [0.5, 1.4, -1.2], 0.6, '#ffe0a0'); jaMotes(t, [p[0], 0, p[2]], 3, 3); } },
  // "Y todo comenzó con unos cuantos árboles y la decisión de no rendirse": a little tree grows right in front of us; a slow pull back over the immense forest at sunset
  { id: 'final', html(w, s) { jaCaptions(w, s); jaBig(w, 'LA DECISIÓN DE', 'NO RENDIRSE', jaK(s, 'rendirse'), 560, '#ffd45a', 0, 84); },
    fn(t, u, s) { jaSky('sunset'); jaGrow(1, t); JA.hero.visible = true; JA.heroSet(p3Clamp(0.02 + u * 0.35)); jaBirds(t, [0, 0, -10], 8, 24, 20); const k = Math.pow(p3Smooth(u), 1.4);
      jaLook(jaMix([0.6, 0.5, 2.0], [40, 70, 110], k), jaMix([0, 0.5, 0], [0, 0, -40], k), 34 + k * 12, t); jaFocus([0, 0.5, 0], 0.22, (1 - k) * 1.0); } },
];
// a fraction helper for the time-lapse (kept separate from other videos' names)
const jaCycle = (x: number) => x - Math.floor(x);
jaShots(JA_SHOTS, (t, u, shot, s) => { jaRest(t); jaGray(0); shot.fn(t, u, s); });
