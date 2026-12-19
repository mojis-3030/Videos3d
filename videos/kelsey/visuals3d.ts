// Scenes of "Kelsey, la perrita que salvó a su dueño": each one only assembles the world (world3d.ts). Every shot moves the camera.
// ---- HTML on top of the 3D (all text lives here, never inside the 3D)
const keEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const kePill = (bg: string, fg: string, txt: string, size = 80) => `<div style="font:900 ${size}px/1 ${KE_FONT};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.45);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const keBox = (w: World, top: number, inner: string) => keEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0`, inner);
const keTag = (w: World, txt: string, at: number, top = 1180, bg = '#f2c14e', fg = '#141210', until = 0, size = 72, rot = -2) => {
  const b = keBox(w, top, kePill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until); };
// a big statement in two lines (the highlighted phrases): white with a gold line, a soft glow
const keBig = (w: World, l1: string, l2: string, at: number, top = 560, col = '#ffd45a', until = 0, size = 96) => {
  const b = keEl(w, `position:absolute;left:40px;width:1000px;top:${top}px;text-align:center;opacity:0;text-shadow:0 8px 30px rgba(0,0,0,0.9)`,
    `<div style="font:900 ${size}px/1.02 ${KE_FONT};letter-spacing:-2px;color:#fff;-webkit-text-stroke:4px #0b0b0f;paint-order:stroke fill">${l1}</div><div style="font:900 ${size * 1.12}px/1.02 ${KE_FONT};letter-spacing:-2px;color:${col};-webkit-text-stroke:4px #0b0b0f;paint-order:stroke fill;margin-top:6px">${l2}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.35, y: 20, filter: 'blur(8px)' }, { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', duration: 0.35, ease: 'power3.out' }, at);
  w.tl.fromTo(b, { scale: 1 }, { scale: 1.04, duration: 2.5, ease: 'sine.inOut' }, at + 0.35);
  if (until) w.tl.to(b, { opacity: 0, y: -16, duration: 0.25 }, until); return b; };
const keStamp = (w: World, txt: string, at: number, top = 1120, col = '#ffd45a', size = 80, until = 0) => {
  const b = keEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 ${KE_FONT};letter-spacing:2px;color:${col};border:9px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(8,12,22,0.66);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.4, opacity: 0, rotation: -12 }, { scale: 1, opacity: 1, rotation: -4, duration: 0.17, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until); };
const keFlash = (w: World, at: number, op = 0.5, col = '#ffffff') => { const f = keEl(w, `position:absolute;inset:0;background:${col};opacity:0`); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.4 }, at + 0.04); };
const keFade = (w: World, a: number, b: number, from = 0, to = 1, col = '#000') => { const f = keEl(w, `position:absolute;inset:0;background:${col};opacity:${from}`); w.tl.fromTo(f, { opacity: from }, { opacity: to, duration: b - a, ease: 'power1.inOut' }, a); return f; };
// a counter (hours passing): big number with a small caption
const keCount = (w: World, from: number, to: number, at: number, d: number, top = 600, small = '', until = 0, col = '#ffd45a') => {
  const b = keEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;text-shadow:0 8px 30px rgba(0,0,0,0.85)`,
    `<div style="font:900 170px/1 ${KE_FONT};letter-spacing:-4px;color:${col};-webkit-text-stroke:5px #0b0b0f;paint-order:stroke fill">${from}</div>${small ? `<div style="font:800 46px/1.2 ${KE_FONT};letter-spacing:8px;color:#fff;margin-top:6px">${small}</div>` : ''}`);
  const n = b.firstChild as HTMLElement, o = { v: from };
  w.tl.fromTo(b, { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(1.6)' }, at);
  w.tl.fromTo(o, { v: from }, { v: to, duration: d, ease: 'power1.inOut', onUpdate: () => { n.textContent = String(Math.round(o.v)); } }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.25 }, until); };
const KE_HOT = /^(kelsey|bob|nieve|hielo|cuello|ayuda|ladrar|ladridos|calor|horas|20|hospital|familia|abandonó|abandonar|vecino|emergencias|médicos|despierto|sobrevivido|extraordinario|golden|retriever)$/i;
const keStyle = () => { if (document.getElementById('ke-style')) return; const st = document.createElement('style'); st.id = 'ke-style';
  st.textContent = `.label { font-size: 30px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(8,12,22,0.72) !important; color: #ffd45a !important; border: 3px solid #ffd45a; letter-spacing: 6px !important; font-family: ${KE_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.9); } .ke-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 68px/1.12 ${KE_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .ke-cap span { display:inline-block; margin: 0 9px; } .ke-cap .hot { color:#ffd45a }`; document.head.appendChild(st); };
// subtitles: the scene's words in chunks of up to 3 (breaking at punctuation); the word being said pops; key words in gold
const keCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  keStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = keEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]$/g, '').replace(/^[¿¡]/, ''); return `<span class="${KE_HOT.test(clean) ? 'hot' : ''}">${x.w}</span>`; }).join(' ')); e.className = 'ke-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); });
};
const keK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const keGray = (k: number) => (KE.st.grade.uniforms.uGray.value = k);
const keRed = (k: number) => (KE.st.grade.uniforms.uRed.value = k);
// pieces of the story
const KE_FACE = (): Vec3 => keHeadW(KE.bob);
// Bob walking: from a to b (u 0..1), facing the way he walks
const keWalk = (who: any, t: number, a: Vec3, b: Vec3, u: number, o: KePose = {}, speed = 1) => { const p = keMix(a, b, u); keAt(who, p, Math.atan2(b[0] - a[0], b[2] - a[2]), { t, walk: speed, ...o }); };
// Kelsey running from a to b over [t0, t1] (then stopping at b)
const keRun = (t: number, a: Vec3, b: Vec3, t0: number, t1: number, o: KeDog = {}) => { const u = p3Clamp((t - t0) / (t1 - t0)), p = keMix(a, b, u), run = u < 1 ? 1 : 0;
  keAt(KE.kel, p, Math.atan2(b[0] - a[0], b[2] - a[2]), { t, run, ...o }); return p; };
// snow kicked by the paws when running: reuse the breath sprites as little puffs at the dog's feet
const kePuffs = (t: number, p: Vec3) => KE.breath.forEach((b: any, i: number) => { const ph = keFr(t * 2.2 + i / 6); b.visible = true; b.position.set(p[0] + (keFr(i * 0.61) - 0.5) * 0.4, 0.05 + ph * 0.25, p[2] + (keFr(i * 0.37) - 0.5) * 0.4 - ph * 0.3); b.scale.setScalar(0.12 + ph * 0.35); b.material.opacity = 0.5 * (1 - ph); });
const KE_HEADZ = KE_BOB[2] - 1.72;   // Bob's head (lying)
const KE_LICK: Vec3 = [KE_BOB[0] + 0.62, 0, KE_HEADZ + 0.15];   // Kelsey standing by his head, facing -x, to lick his face
const KE_SIDE: Vec3 = [KE_BOB[0] - 0.75, 0, KE_HEADZ + 0.55];   // Kelsey standing at his left, facing +x
const keNight = (t: number, heavy = 1, c: Vec3 = [KE_BOB[0], 0, KE_BOB[2] - 1]) => { keSky('night'); keSmoke(t); keSnow(t, c, heavy); };
const KE_DOOR_IN: Vec3 = keIn(4.3, 0, 0.9);
const KE_SOFA: Vec3 = keIn(0.08, 0, 1.38);

// ---- the shots: fn(t, u, s) builds the frame; html(w, s) adds the text
const KE_SHOTS: { id: string; html?: (w: World, s: Scene) => void; fn: (t: number, u: number, s: Scene) => void }[] = [
  // GANCHO: fly over the snowy yard at night, dive to Bob, Kelsey runs in at ground level, barks, her eyes, she lies on him, wide reveal
  { id: 'hook', html(w, s) { keCaptions(w, s); const b = keBox(w, 520, kePill('#d9302a', '#fff', '20 HORAS EN LA NIEVE', 84)); w.tl.fromTo(b, { opacity: 1, scale: 1.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power3.out' }, 0); w.tl.to(b, { opacity: 0, duration: 0.25 }, 3.2);
      keFlash(w, 0.0, 0.35); },
    fn(t, u, s) { keNight(t, 1); KE.frost.value = 0.5; keBobLie(t, { lids: 0.7, worry: 0.6 });
      const tk = keK(s, 'corre'), te = keK(s, 'ojos'), H = KE_FACE();
      if (t < tk) { const k = p3Clamp(t / tk); keLook(keMix([-9, 11, 24], [1.6, 1.4, KE_BOB[2] + 1.8], p3Smooth(k)), keMix([0, 1, 4], [KE_BOB[0], 0.25, KE_HEADZ + 0.7], p3Smooth(k)), 44 - 8 * k, t); KE.kel.visible = false; }
      else if (t < te) { const p = keRun(t, [-6, 0, KE_HEADZ + 1.4], KE_SIDE, tk, te); kePuffs(t, p); keLook([p[0] + 0.5, 0.32, p[2] + 1.5], [p[0] + 0.6, 0.45, p[2]], 34, t); keFocus([p[0], 0.5, p[2]], 0.28, 0.9); }
      else if (t < te + 0.75) { keAt(KE.kel, KE_SIDE, Math.PI / 2, { t, worry: 1, bark: keBarks(t, te, 0.5), head: [-0.1, 0.25, 0] }); const h = keHeadW(KE.kel); keLook([h[0] + 0.62, h[1] + 0.03, h[2] + 0.42], h, 26 - (t - te) * 4, t); keFocus(h, 0.18, 1.2); keSpot(h, 25, [0.4, 1.2, 1.0], 0.4, '#cfe0ff'); }
      else if (t < te + 1.45) { const k = p3Clamp((t - te - 0.75) / 0.7); keKelOn(t, { lie: k, worry: 1, head: [0.2, 0.3, 0] }); keLook([KE_BOB[0] + 1.9, 0.9, KE_HEADZ + 1.9], [KE_BOB[0], 0.3, KE_HEADZ + 0.5], 34, t); keFocus([KE_BOB[0], 0.3, KE_HEADZ + 0.4], 0.25, 0.8); }
      else { const k = p3Clamp((t - te - 1.45) / (s.t1 - te - 1.45)); keKelOn(t, { worry: 1, head: [0.2, 0.3, 0] }); keLook(keMix([KE_BOB[0] + 2.4, 1.4, KE_HEADZ + 3], [6, 4.5, KE_BOB[2] + 9], p3Smooth(k)), keMix([KE_BOB[0], 0.3, KE_HEADZ + 0.5], [0, 2.2, 3], p3Smooth(k)), 36 + k * 6, t); } } },
  // "Esta es la increíble historia de Kelsey": an orbit round her face in the snow, warm porch light behind
  { id: 'historia', html(w, s) { keCaptions(w, s); keBig(w, 'LA INCREÍBLE HISTORIA DE', 'KELSEY', keK(s, 'kel'), 560, '#ffd45a', s.t1 - 0.25, 74); },
    fn(t, u, s) { keNight(t, 0.8); keBobLie(t, { lids: 0.8 }); keAt(KE.kel, KE_SIDE, Math.PI / 2 - 0.3, { t, worry: 0.6, head: [-0.05, -0.2 + u * 0.3, 0] }); const h = keHeadW(KE.kel);
      keLook(keOrbit(h, -0.4 + u * 0.9, 1.3 - u * 0.25, 0.15), [h[0], h[1] - 0.1, h[2]], 32, t); keFocus(h, 0.2, 1); keSpot(h, 30, [1.0, 1.6, 1.0], 0.5, '#ffd9a8'); } },
  // "una perrita que se negó a abandonar a su dueño": she stands over him, nudging his face with her nose; the camera dollies along his body
  { id: 'nego', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keNight(t, 0.9); KE.frost.value = 0.4; keBobLie(t, { lids: 0.6, worry: 0.5 }); const kn = keK(s, 'nego');
      keAt(KE.kel, KE_LICK, -Math.PI / 2, { t, sniff: t < kn ? 0.8 : 0, worry: 1, head: [0, t > kn ? -0.4 : 0, 0], bark: t > kn + 0.2 && t < kn + 0.9 ? 1 : 0 });
      keCam(t, [KE_BOB[0] - 1.6, 0.55, KE_BOB[2] + 0.4], [KE_BOB[0] - 1.4, 0.75, KE_HEADZ + 0.9], [KE_BOB[0], 0.25, KE_BOB[2] - 1.0], [KE_BOB[0] + 0.3, 0.45, KE_HEADZ], u, 36, 32); keFocus([KE_BOB[0] + 0.3, 0.45, KE_HEADZ], 0.24, 0.9); keSpot([KE_BOB[0] + 0.3, 0.4, KE_HEADZ], 20, [-1, 1.5, 0.8], 0.5, '#cfe0ff'); } },
  // "incluso cuando todo parecía perdido": crane up and away, the tiny pair in the dark yard, the warm house far behind
  { id: 'perdido', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keNight(t, 1); KE.frost.value = 0.6; keSky('night', 'late', u * 0.6); keBobLie(t, { lids: 1 }); keKelOn(t, { worry: 1, head: [0.3, 0.2, 0] });
      keCam(t, [KE_BOB[0] + 1.2, 1.2, KE_BOB[2] + 1.5], [KE_BOB[0] + 4, 9, KE_BOB[2] + 12], [KE_BOB[0], 0.3, KE_HEADZ + 0.5], [0, 1.5, 4], u, 34, 42); } },
  // "La noche del 31 de diciembre de 2016": aerial of the house, chimney smoking, snow falling, the date
  { id: 'fecha', html(w, s) { keCaptions(w, s); keBig(w, '31 DE DICIEMBRE', '2016', keK(s, 'n31'), 560, '#ffd45a', 0, 86); },
    fn(t, u, s) { keNight(t, 1.0); keLook(keOrbit([0, 3, 2], -0.9 + u * 0.55, 24, 9 - u * 3), [0, 2.6, 2], 40, t); } },
  // "en Michigan, Estados Unidos": a lateral move along the snowy road and the fence, pines, the house lit
  { id: 'michigan', html(w, s) { keCaptions(w, s); keTag(w, 'MICHIGAN, EE. UU.', keK(s, 'mi'), 1180, '#2a5aa8', '#fff'); },
    fn(t, u, s) { keNight(t, 1.0, [-8, 0, 24]); keCam(t, [-14, 1.8, 30], [-4, 2.2, 30], [-10, 1.4, 20], [-1, 2.2, 6], u, 40, 38); } },
  // INSIDE: Bob on the sofa watching TV by the fire, Kelsey dozing in her bed; he stands up and walks to the door
  { id: 'sala', html(w, s) { keCaptions(w, s); keTag(w, 'UN TRONCO PARA LA CHIMENEA', keK(s, 'tronco'), 1180, '#f2c14e', '#141210', 0, 54); },
    fn(t, u, s) { keSky('in'); const ts = keK(s, 'sale') + 0.3, tc = keK(s, 'chim');
      keAt(KE.kel, keIn(1.2, 0.08, -1.6), 2.2, { t, lie: 1, lids: 0.7, wag: 0.05, head: [0.3, 0, 0] });
      if (t < ts + 0.6) { const k = p3Clamp((t - ts) / 0.6); keAt(KE.bob, KE_SOFA, -Math.PI / 2 + 0.25, { t, sit: 1 - k, smile: 0.4, lean: k * 0.3, aR: [0.2, 0.1, 0.4], aL: [0.2, 0.1, 0.4] });
        keLook(keIn(-3.6, 1.2, 3.2), keIn(0.2, 0.85, 0.8), 36, t); }
      else if (t < tc) { const k = p3Clamp((t - ts - 0.6) / (tc - ts - 0.6)); keWalk(KE.bob, t, keIn(-0.4, 0, 1.0), keIn(1.6, 0, -1.9), k, { smile: 0.2 });
        keCam(t, keIn(-2.6, 1.4, 2.6), keIn(-0.6, 1.5, 0.8), keIn(0.6, 1.0, -0.6), keIn(1.6, 0.9, -2.6), k, 40, 34); keFocus(keIn(1.6, 0.6, -3.0), 0.28, 0.6); }
      else { const k = p3Clamp((t - tc) / (s.t1 - tc)); keAt(KE.bob, keIn(1.6, 0, -1.9), Math.PI, { t, head: [0.25, 0, 0], aR: [0.3, 0.1, 0.2] }); keCam(t, keIn(2.4, 1.0, -0.4), keIn(2.0, 0.8, -1.0), keIn(1.6, 0.5, -3.0), keIn(1.6, 0.45, -3.1), k, 36, 30); keFocus(keIn(1.6, 0.5, -3.1), 0.22, 1); } } },
  // "Llevaba solamente ropa ligera, pantalones largos y unas zapatillas": a tilt from his slippers up to his flannel and his face, at the door
  { id: 'ropa', html(w, s) { keCaptions(w, s); keTag(w, 'ROPA LIGERA', keK(s, 'ropa'), 1060, '#f2f2f2', '#141210', keK(s, 'pant') - 0.05, 62, 2); keTag(w, 'PANTALONES LARGOS', keK(s, 'pant'), 1060, '#f2f2f2', '#141210', keK(s, 'zap') - 0.05, 62, -2); keTag(w, 'ZAPATILLAS', keK(s, 'zap'), 1060, '#f2c14e', '#141210', 0, 66, 2); },
    fn(t, u, s) { keSky('in'); const p = keMix(keIn(2.6, 0, 1.0), keIn(3.9, 0, 1.0), p3Smooth(u)); keAt(KE.bob, p, Math.PI / 2, { t, walk: u < 0.95 ? 0.6 : 0, head: [0, -0.5 * p3Clamp(u * 3 - 2), 0], smile: 0.2 });
      keAt(KE.kel, keIn(1.2, 0.08, -1.6), 2.2, { t, lie: 1, lids: 0.8, wag: 0.05, head: [0.3, 0, 0] });
      const y = p3Lerp(0.25, 1.65, p3Smooth(u)); keLook([p[0] + 0.5, y + 0.1, p[2] + 1.6], [p[0], y, p[2]], 40, t); keFocus([p[0], y, p[2]], 0.3, 0.7); keSpot([p[0], 1, p[2]], 12, [1.2, 1.4, 1.0], 0.6, '#ffd9a8'); } },
  // "pero cuando salió, ocurrió algo terrible": OUTSIDE, the door opens, he steps out into the cold with a log in mind, breath vapour; a slow push in
  { id: 'salio', html(w, s) { keCaptions(w, s); keFade(w, s.t0, s.t0 + 0.25, 1, 0, '#000'); },
    fn(t, u, s) { keNight(t, 1, [0.5, 0, 6.5]); const tp = keK(s, 'puerta'); KE.door.rotation.y = 1.4 * keE(t, tp - 0.4, 0.6);
      const k = p3Clamp((t - tp) / (s.t1 - tp)); if (t > tp - 0.1) { keWalk(KE.bob, t, [0.1, KE.porchY, 3.7], [0.1, KE.porchY, 5.9], k * 0.95, { head: [-0.1, 0, 0], worry: 0.2 }, 0.8); keBreath(t, KE.bob, 1, [0, 0.2, 1]); }
      keCam(t, [1.8, 0.7, 9.6], [0.9, 1.0, 8.2], [0.1, 2.0, 4.2], [0.1, 1.9, 5.0], u, 40, 34); keFocus([0.1, 1.5, 5.2], 0.25, 0.6); keSpot([0.1, 1.3, 5.2], 6, [1, 2, 2], 0.6, '#ffd9a8'); } },
  // "Resbaló sobre el hielo y cayó al suelo": down the icy steps, his feet go out and he falls backwards; a whip towards him
  { id: 'resbalo', html(w, s) { keCaptions(w, s); keFlash(w, keK(s, 'cae') + 0.05, 0.45); },
    fn(t, u, s) { keNight(t, 1); const tc = keK(s, 'cae'), t0 = s.t0;
      const fall = keE(t, tc - 0.35, 0.45), walkU = p3Clamp((t - t0) / (tc - 0.35 - t0));
      const z = p3Lerp(6.1, 7.5, walkU) + fall * (KE_BOB[2] - 7.5), y = p3Lerp(KE.porchY, 0, p3Clamp((z - 6.2) / 1.2)) * (1 - fall) + fall * 0.16;
      const b = KE.bob; b.visible = true; b.position.set(KE_BOB[0] * fall + 0.1 * (1 - fall), y, z); b.rotation.set(-Math.PI / 2 * fall, 0, 0);
      b.pose({ t, walk: fall > 0 ? 0 : 0.7, worry: fall, open: fall * 0.9, aR: [0.3 * fall, 1.1 * fall, 0.3], aL: [0.25 * fall, 1.2 * fall, 0.2], legsL: fall > 0 ? [-0.6 * fall, 0, 0.1] : undefined, legsR: fall > 0 ? [-0.3 * fall, 0, 0.3] : undefined });
      if (t < tc) keLook([2.4, 1.3, 9.4], [0.1, 1.0 + (1 - walkU) * 0.4, z - 0.4], 36, t);
      else { const k = keE(t, tc, 0.6); keLook(keMix([2.4, 1.3, 9.4], [KE_BOB[0] + 0.55, 0.95, KE_HEADZ + 0.75], k), keMix([0.3, 0.4, 8.4], keMix(KE_FACE(), KE_FACE(), 0), k), p3Lerp(36, 30, k), t, 0, (1 - k) * 0.06); keFocus(KE_FACE(), 0.22, k); keSpot(KE_FACE(), 18 * k, [0.4, 1.4, 0.6], 0.4, '#cfe0ff'); } } },
  // "El golpe le provocó una grave lesión en el cuello y quedó prácticamente paralizado": his face in pain, a red pulse, then straight above him, still
  { id: 'golpe', html(w, s) { keCaptions(w, s); keTag(w, 'LESIÓN EN EL CUELLO', keK(s, 'lesion'), 1180, '#d9302a', '#fff', keK(s, 'par') - 0.1); keStamp(w, 'PARALIZADO', keK(s, 'par'), 1160, '#ff6a5a', 84); },
    fn(t, u, s) { keNight(t, 0.9); keBobLie(t, { worry: 1, open: 0.35 + 0.25 * Math.sin(t * 3), lids: 0.25 }); const H = KE_FACE(), tp = keK(s, 'par');
      keRed(Math.max(0, Math.sin((t - keK(s, 'golpe')) * 6)) * 0.5 * (t < tp ? 1 : 0.3));
      if (t < tp - 0.2) keCam(t, [H[0] + 0.4, H[1] + 0.55, H[2] + 0.5], [H[0] + 0.3, H[1] + 0.45, H[2] + 0.35], H, H, p3Clamp((t - s.t0) / (tp - s.t0)), 30, 26);
      else { const k = keE(t, tp - 0.2, 1.2); keLook([KE_BOB[0] + 0.05, p3Lerp(2.2, 5.5, k), KE_HEADZ + 0.9], [KE_BOB[0], 0.2, KE_HEADZ + 0.85], 40, t, 0.3 + k * 0.4); }
      keFocus(H, 0.22, t < tp ? 1 : 0); keSpot(H, 16, [0.3, 1.5, 0.6], 0.4, '#cfe0ff'); } },
  // "Intentó levantarse, pero no podía mover su cuerpo": his fingers twitch in the snow, his head lifts and falls back
  { id: 'levantarse', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keNight(t, 1); const ti = keK(s, 'intenta'), tm = keK(s, 'mover'), lift = Math.max(0, Math.sin(p3Clamp((t - ti) / 1.4) * Math.PI)) * 0.35;
      keBobLie(t, { worry: 1, open: lift * 1.5, head: [-lift, 0, 0], aR: [0.15, 0.35, 0.2 + Math.max(0, Math.sin(t * 7)) * 0.15 * (t < tm ? 1 : 0)], aL: [0.1, 0.45, 0.35] }); const Hd = keHandW(KE.bob, true), H = KE_FACE();
      if (t < tm) { keCam(t, [Hd[0] + 0.45, 0.32, Hd[2] + 0.4], [Hd[0] + 0.35, 0.4, Hd[2] + 0.2], Hd, Hd, p3Clamp((t - s.t0) / (tm - s.t0)), 30, 26); keFocus(Hd, 0.2, 1.1); keSpot(Hd, 14, [0.3, 1.2, 0.5], 0.4, '#cfe0ff'); }
      else { const k = p3Clamp((t - tm) / (s.t1 - tm)); keCam(t, [H[0] - 0.55, H[1] + 0.35, H[2] + 0.55], [H[0] - 0.4, H[1] + 0.3, H[2] + 0.4], H, H, k, 30, 28); keFocus(H, 0.2, 1); keSpot(H, 16, [-0.3, 1.4, 0.6], 0.4, '#cfe0ff'); } } },
  // "Gritó pidiendo ayuda, pero sus vecinos estaban demasiado lejos para escucharlo": he shouts, then the camera swings to the far neighbour's lights across the dark snow
  { id: 'nadie', html(w, s) { keCaptions(w, s); keTag(w, 'DEMASIADO LEJOS', keK(s, 'lejos'), 1180, '#2a5aa8', '#fff'); },
    fn(t, u, s) { keNight(t, 1); const tv = keK(s, 'vecinos'); keBobLie(t, { worry: 1, open: t < tv ? 0.6 + 0.4 * Math.max(0, Math.sin(t * 5)) : 0.2, head: [-0.1, 0, 0] }); const H = KE_FACE();
      if (t < tv) { keBreath(t, KE.bob, 1, [0, 0.6, 0.1]); const k = p3Clamp((t - s.t0) / (tv - s.t0)); keLook([H[0] + 0.3, H[1] + 0.6 + k * 0.6, H[2] + 0.2], H, 32 + k * 6, t, 0, 0.012); keFocus(H, 0.24, 0.8); keSpot(H, 16, [0.3, 1.4, 0.4], 0.5, '#cfe0ff'); }
      else { const k = p3Clamp((t - tv) / (s.t1 - tv)); keCam(t, [KE_BOB[0] + 1.2, 0.8, KE_HEADZ + 0.6], [KE_BOB[0] + 1.6, 1.4, KE_HEADZ + 0.2], [KE_BOB[0], 0.3, KE_HEADZ], [-70, 2, 18], k, 34, 22); } } },
  // "Entonces apareció Kelsey, su perrita Golden Retriever": the door, the dog bursts out, runs down the steps; a ground-level tracking shot; then she slows at his side
  { id: 'aparecio', html(w, s) { keCaptions(w, s); keTag(w, 'GOLDEN RETRIEVER', keK(s, 'golden'), 1180, '#ffd45a', '#141210'); },
    fn(t, u, s) { keNight(t, 1); KE.frost.value = 0.15; KE.door.rotation.y = 1.4; keBobLie(t, { worry: 0.8, lids: 0.3 }); const ta = keK(s, 'aparece'), tk = keK(s, 'kel'), tg = keK(s, 'golden');
      if (t < tk) { const k = p3Clamp((t - ta) / (tk - ta)); keAt(KE.kel, [0.1, KE.porchY, keMix([0, 0, 3.6], [0, 0, 4.6], k)[2]], 0, { t, walk: 1, worry: 0.5, head: [0, 0.3 * Math.sin(t * 3), 0] }); keLook([1.2, 1.0, 7.2], [0.1, 1.1, 4.2], 32, t); keFocus([0.1, 1.1, 4.3], 0.25, 0.7); keSpot([0.1, 1.2, 4.4], 10, [0.6, 1.6, 1.4], 0.5, '#ffd9a8'); }
      else if (t < tg + 0.2) { const p = keRun(t, [0.1, KE.porchY, 4.6], [KE_SIDE[0], 0, KE_SIDE[2] - 0.3], tk, tg + 0.2); p[1] = p3Lerp(KE.porchY, 0, p3Clamp((p[2] - 6.2) / 1.1)); KE.kel.position.y = p[1]; kePuffs(t, p); keLook([p[0] + 1.3, 0.35 + p[1], p[2] + 1.3], [p[0], 0.5 + p[1], p[2]], 34, t); keFocus([p[0], 0.5 + p[1], p[2]], 0.28, 0.8); }
      else { const k = p3Clamp((t - tg - 0.2) / (s.t1 - tg - 0.2)); keAt(KE.kel, [KE_SIDE[0], 0, KE_SIDE[2] - 0.3 + k * 0.3], 0.9, { t, walk: 1 - k, worry: 1 }); const h = keHeadW(KE.kel); keLook(keOrbit(h, 0.6 + k * 0.5, 1.4, 0.05), h, 32, t); keFocus(h, 0.22, 1); keSpot(h, 20, [0.6, 1.4, 1], 0.5, '#cfe0ff'); } } },
  // "Al verlo tirado en la nieve, no se marchó": she sniffs him, her worried eyes in close-up
  { id: 'verlo', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keNight(t, 0.9); KE.frost.value = 0.2; keBobLie(t, { worry: 0.8, lids: 0.4 }); const tn = keK(s, 'no');
      keAt(KE.kel, KE_LICK, -Math.PI / 2, { t, sniff: t < tn ? 1 : 0, worry: 1, head: [t < tn ? 0 : -0.15, t < tn ? 0 : 0.35, 0] }); const h = keHeadW(KE.kel);
      if (t < tn) keCam(t, [KE_BOB[0] - 2.0, 0.9, KE_HEADZ - 0.9], [KE_BOB[0] - 1.8, 0.7, KE_HEADZ - 0.3], [KE_BOB[0] + 0.5, 0.35, KE_HEADZ], [KE_BOB[0] + 0.6, 0.4, KE_HEADZ + 0.1], p3Clamp((t - s.t0) / (tn - s.t0)), 34, 30);
      else keCam(t, [h[0] - 0.8, h[1] + 0.05, h[2] + 0.35], [h[0] - 0.7, h[1] + 0.02, h[2] + 0.2], h, h, p3Clamp((t - tn) / (s.t1 - tn)), 30, 26);
      keFocus(h, 0.2, 1.1); keSpot(h, 22, [0.3, 1.2, 0.9], 0.45, '#cfe0ff'); } },
  // "Se quedó a su lado, comenzó a ladrar desesperadamente para pedir ayuda": low angle, she barks towards the house and the road; the camera orbits
  { id: 'ladrar', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keNight(t, 1); KE.frost.value = 0.25; keBobLie(t, { worry: 0.7, lids: 0.5 }); const tl = keK(s, 'ladra');
      keAt(KE.kel, KE_SIDE, Math.PI / 2 - 0.4, { t, worry: 1, bark: t > tl - 0.2 ? keBarks(t, tl - 0.2, 0.9) : 0, head: [-0.25, t > tl ? 0.5 * Math.sin(t * 0.9) : 0, 0] }); const h = keHeadW(KE.kel);
      keLook(keOrbit([KE_SIDE[0], 0.6, KE_SIDE[2]], 2.4 + u * 1.1, 2.2 - u * 0.4, -0.25 + u * 0.15), [KE_SIDE[0] + 0.2, 0.7, KE_SIDE[2]], 34, t); keFocus(h, 0.26, 0.7); keSpot(h, 22, [1.0, 1.4, 1.0], 0.5, '#cfe0ff'); keBreath(t, KE.kel, 0.8, [0.6, 0.3, 0]); } },
  // "y se acostó encima de él para darle calor": she lies across his chest; a warm glow grows around them in the cold blue
  { id: 'calor', html(w, s) { keCaptions(w, s); keTag(w, 'PARA DARLE CALOR', keK(s, 'calor'), 1180, '#ff9a3a', '#141210'); },
    fn(t, u, s) { keNight(t, 1); KE.frost.value = 0.3; keBobLie(t, { worry: 0.5, lids: 0.55 }); const k = keE(t, keK(s, 'acosto') - 0.2, 0.8); keKelOn(t, { lie: k, worry: 0.6, head: [0.25, -0.1, 0] });
      keCam(t, [KE_BOB[0] + 2.2, 1.3, KE_HEADZ + 2.0], [KE_BOB[0] + 1.3, 0.75, KE_HEADZ + 1.4], [KE_BOB[0], 0.35, KE_HEADZ + 0.5], [KE_BOB[0] + 0.1, 0.35, KE_HEADZ + 0.4], u, 34, 30);
      keFocus([KE_BOB[0], 0.35, KE_HEADZ + 0.45], 0.25, 0.9); keSpot([KE_BOB[0], 0.3, KE_HEADZ + 0.4], 14 + 26 * keE(t, keK(s, 'calor'), 0.6), [0.8, 1.4, 0.8], 0.55, '#ffb070'); } },
  // "También le lamía la cara y las manos para mantenerlo despierto": close-ups: tongue on his cheek, then his hand; his eyes flutter
  { id: 'lamia', html(w, s) { keCaptions(w, s); keTag(w, 'PARA MANTENERLO DESPIERTO', keK(s, 'despierto'), 1180); },
    fn(t, u, s) { keNight(t, 0.9); KE.frost.value = 0.35; const tm = keK(s, 'manos'); keBobLie(t, { worry: 0.4, lids: 0.35 + 0.35 * Math.max(0, Math.sin(t * 2)) }); const H = KE_FACE(), Hd = keHandW(KE.bob, true);
      if (t < tm) { keAt(KE.kel, KE_LICK, -Math.PI / 2 - 0.1, { t, lick: 1, worry: 0.6, wag: 0.4 }); keCam(t, [H[0] + 0.15, H[1] + 0.25, H[2] + 0.75], [H[0] + 0.05, H[1] + 0.3, H[2] + 0.6], [H[0] + 0.15, H[1] + 0.05, H[2]], [H[0] + 0.15, H[1] + 0.05, H[2]], p3Clamp((t - s.t0) / (tm - s.t0)), 32, 28); keFocus(H, 0.22, 1); keSpot(H, 18, [0.2, 1.2, 0.8], 0.4, '#cfe0ff'); }
      else { const tgt: Vec3 = [Hd[0] + 0.6, 0, Hd[2] + 0.25]; keAt(KE.kel, tgt, -Math.PI / 2 - 0.35, { t, lick: 1, worry: 0.5, wag: 0.4 }); keCam(t, [Hd[0] + 0.25, 0.45, Hd[2] + 0.85], [Hd[0] + 0.1, 0.4, Hd[2] + 0.65], Hd, Hd, p3Clamp((t - tm) / (s.t1 - tm)), 32, 28); keFocus(Hd, 0.22, 1); keSpot(Hd, 16, [0.3, 1.2, 0.6], 0.4, '#cfe0ff'); } } },
  // "pero las horas seguían pasando": time-lapse from above, the moon sliding, snow piling up, a clock
  { id: 'horas', html(w, s) { keCaptions(w, s); keCount(w, 1, 6, keK(s, 'horas'), 1.6, 580, 'HORAS', 0); },
    fn(t, u, s) { keSky('night', 'late', u); keSmoke(t); keSnow(t, KE_BOB, 1.0, 1.2); KE.frost.value = 0.35 + u * 0.2; KE.moon.position.set(-200 + u * 300, 260 - u * 40, -600);
      keBobLie(t, { lids: 0.8 }); keKelOn(t, { worry: 0.7, head: [0.3, 0, 0], lids: 0.4 }); keLook([KE_BOB[0] + Math.sin(u * 1.2) * 1.2, 6.5 - u * 1.2, KE_HEADZ + 0.5 + Math.cos(u * 1.2) * 1.4], [KE_BOB[0], 0.2, KE_HEADZ + 0.6], 40, t, u * 0.8); } },
  // "La temperatura descendía y Bob comenzaba a perder las fuerzas": ice crystals, colder and darker, his eyes heavy
  { id: 'temperatura', html(w, s) { keCaptions(w, s); keTag(w, 'BAJO CERO', keK(s, 'temp'), 1180, '#9ad0ff', '#0b1a2a'); },
    fn(t, u, s) { keSky('late'); keSmoke(t); keSnow(t, KE_BOB, 1, 1.4); KE.frost.value = 0.55 + u * 0.15; keGray(0.2 + u * 0.2); const tp = keK(s, 'perder');
      keBobLie(t, { lids: t < tp ? 0.5 : 0.5 + 0.4 * keE(t, tp, 1.2), worry: 0.4 }); keKelOn(t, { worry: 0.8, head: [0.25, -0.2, 0], lids: 0.3 }); const H = KE_FACE();
      keCam(t, [H[0] - 0.9, H[1] + 0.5, H[2] + 0.9], [H[0] - 0.4, H[1] + 0.35, H[2] + 0.45], H, H, u, 36, 28); keFocus(H, 0.22, 1); keSpot(H, 12, [-0.2, 1.3, 0.6], 0.45, '#9ab8ff'); } },
  // "Llegó un momento en que ya ni siquiera podía gritar": his mouth opens without sound; slow push, near-silent
  { id: 'gritar', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keSky('late'); keSmoke(t); keSnow(t, KE_BOB, 0.9, 1.2); KE.frost.value = 0.72; keGray(0.4); const H0 = KE_FACE();
      keBobLie(t, { lids: 0.65, open: 0.25 * Math.max(0, Math.sin(t * 1.6)), worry: 0.6 }); keKelOn(t, { worry: 0.9, head: [0.2, -0.35, 0] }); const H = KE_FACE();
      keCam(t, [H[0] + 0.5, H[1] + 0.85, H[2] - 0.15], [H[0] + 0.25, H[1] + 0.55, H[2] - 0.05], H, H, u, 32, 26); keFocus(H, 0.2, 1.2); keSpot(H, 10, [0.3, 1.2, -0.3], 0.45, '#9ab8ff'); } },
  // "Pero Kelsey seguía allí": wide, the dog on him, snow on her back, the porch light, an orbit
  { id: 'alli', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keSky('late'); keSmoke(t); keSnow(t, KE_BOB, 0.9); KE.frost.value = 0.75; keGray(0.25 - u * 0.25); keBobLie(t, { lids: 0.85 }); keKelOn(t, { worry: 0.7, head: [0.0, 0.1 + u * 0.4, 0] });
      keLook(keOrbit([KE_BOB[0], 0.3, KE_HEADZ + 0.5], 0.2 + u * 0.9, 3.4 - u * 0.8, 1.6 - u * 0.6), [KE_BOB[0], 0.35, KE_HEADZ + 0.5], 36, t); keSpot([KE_BOB[0], 0.3, KE_HEADZ + 0.5], 16 + u * 14, [0.6, 1.6, 0.8], 0.6, '#ffd9a8'); } },
  // "No dejó de ladrar, no abandonó a su dueño": she lifts her head and barks into the night, again and again; the stamp
  { id: 'abandono', html(w, s) { keCaptions(w, s); keStamp(w, 'KELSEY NO LO ABANDONÓ', keK(s, 'abandono'), 1120, '#ffd45a', 70); },
    fn(t, u, s) { keSky('late'); keSmoke(t); keSnow(t, KE_BOB, 1); KE.frost.value = 0.75; keBobLie(t, { lids: 0.9 }); keKelOn(t, { worry: 1, bark: keBarks(t, s.t0, 0.75), head: [-0.45, 0.6, 0] }); const h = keHeadW(KE.kel);
      keBreath(t, KE.kel, 0.9, [0.1, 0.4, -0.5]); keCam(t, [h[0] + 0.9, 0.15, h[2] + 0.9], [h[0] + 0.5, 0.25, h[2] + 0.75], [h[0], h[1] + 0.1, h[2]], [h[0], h[1] + 0.05, h[2]], u, 32, 28); keFocus(h, 0.24, 0.9); keSpot(h, 26, [0.8, 1.0, 1.0], 0.45, '#cfe0ff'); } },
  // "Y cuando Bob perdió el conocimiento": his eyes close; the image drains and darkens
  { id: 'conocimiento', html(w, s) { keCaptions(w, s); keFade(w, keK(s, 'pierde'), s.t1, 0, 0.55); },
    fn(t, u, s) { keSky('late'); keSnow(t, KE_BOB, 0.8); KE.frost.value = 0.8; keGray(0.3 + u * 0.4); const tp = keK(s, 'pierde'); keBobLie(t, { lids: p3Lerp(0.6, 1, keE(t, tp, 0.8)), head: [0, 0.25 * keE(t, tp, 0.8), 0] }); keKelOn(t, { worry: 1, head: [0.4, -0.5, 0] });
      const H = KE_FACE(); keCam(t, [H[0] + 0.05, H[1] + 0.9, H[2] + 0.2], [H[0] + 0.05, H[1] + 0.45, H[2] + 0.1], H, H, u, 30, 26); keFocus(H, 0.18, 1.4); keSpot(H, 8, [0, 1.3, 0.3], 0.4, '#9ab8ff'); } },
  // "ella continuó intentando llamar la atención de alguien": the first light; she barks towards the road; a lateral track at snow level
  { id: 'atencion', html(w, s) { keCaptions(w, s); keFade(w, s.t0, s.t0 + 0.4, 0.55, 0); },
    fn(t, u, s) { keSky('late', 'dawn', u * 0.7); keSnow(t, KE_BOB, 0.6); KE.frost.value = 0.8; keGray(0.3 - u * 0.3); keBobLie(t, { lids: 1 }); keKelOn(t, { worry: 1, bark: keBarks(t, keK(s, 'llamar') - 0.6, 1.0), head: [-0.4, -0.8, 0] });
      keCam(t, [KE_BOB[0] + 3, 0.25, KE_HEADZ + 2.6], [KE_BOB[0] + 1.2, 0.35, KE_HEADZ + 3.4], [KE_BOB[0], 0.4, KE_HEADZ + 0.4], [KE_BOB[0], 0.45, KE_HEADZ + 0.5], u, 34, 34); keFocus([KE_BOB[0] + 0.5, 0.6, KE_HEADZ + 0.5], 0.26, 0.7); } },
  // "Después de casi 20 horas en la nieve": a time-lapse aerial from dawn to day, snow over everything; the big number
  { id: 'veinte', html(w, s) { keCaptions(w, s); keBig(w, '20 HORAS', 'EN LA NIEVE', keK(s, 'n20'), 560, '#9ad0ff', 0, 104); keFlash(w, keK(s, 'n20'), 0.35); },
    fn(t, u, s) { keSky('dawn', 'day', u); keSmoke(t); KE.frost.value = 0.85; keBobLie(t, { lids: 1 }); keKelOn(t, { worry: 0.8, head: [0.2, 0.2, 0] }); KE.sunDisc.position.set(300, 40 + u * 120, -700);
      keLook(keOrbit([0, 1, 5], 0.6 + u * 0.5, 16 + u * 4, 8 + u * 6), [KE_BOB[0], 0.6, KE_HEADZ + 0.4], 40, t); } },
  // "un vecino finalmente escuchó los ladridos y salió a investigar": the neighbour on the road stops, turns his head (close-up), then heads into the yard
  { id: 'vecino', html(w, s) { keCaptions(w, s); keBig(w, 'EL VECINO ESCUCHÓ', 'LOS LADRIDOS', keK(s, 'escucha'), 560, '#ffd45a', s.t1 - 0.2, 76); },
    fn(t, u, s) { keSky('day'); keSmoke(t); KE.frost.value = 0.85; keBobLie(t, { lids: 1 }); keKelOn(t, { worry: 1, bark: keBarks(t, s.t0, 0.8), head: [-0.4, -0.6, 0] }); const te = keK(s, 'escucha'), ts = keK(s, 'sale');
      if (t < te) { const k = p3Clamp((t - s.t0) / (te - s.t0)); keWalk(KE.nb, t, [-8, 0, 24.3], [-5.6, 0, 24.3], k, {}, 1); keBreath(t, KE.nb, 0.7); keCam(t, [-3, 1.2, 28.5], [-2.6, 1.3, 27.5], [-6.4, 1.2, 24.3], [-5.2, 1.3, 24.3], k, 36, 34); }
      else if (t < ts) { keAt(KE.nb, [-5.6, 0, 24.3], Math.PI / 2, { t, head: [0, -1.0 * keE(t, te, 0.4), 0], worry: 0.6 }); const h = keHeadW(KE.nb); keCam(t, [h[0] + 0.5, h[1] + 0.05, h[2] + 0.95], [h[0] + 0.3, h[1], h[2] + 0.75], h, h, p3Clamp((t - te) / (ts - te)), 30, 26); keFocus(h, 0.2, 1); }
      else { const k = p3Clamp((t - ts) / (s.t1 - ts)); keWalk(KE.nb, t, [-5.6, 0, 24.3], [1.4, 0, 21.6], k, { worry: 0.5 }, 1.4); keBreath(t, KE.nb, 0.7); keLook([KE.nb.position.x - 1.6, 1.6, KE.nb.position.z + 2.4], [KE.nb.position.x + 0.5, 1.2, KE.nb.position.z - 1], 38, t); } } },
  // "Cuando llegó, encontró a Bob tendido en el suelo": over the neighbour's shoulder he discovers them; his face changes; he runs the last metres
  { id: 'encontro', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keSky('day'); keSmoke(t); KE.frost.value = 0.85; keBobLie(t, { lids: 1 }); keKelOn(t, { worry: 1, head: [-0.1, -0.9, 0] }); const te = keK(s, 'encuentra');
      const k = p3Clamp((t - s.t0) / (s.t1 - s.t0)); const p = keMix([1.3, 0, 15], [KE_BOB[0] + 0.9, 0, KE_BOB[2] + 0.9], p3Smooth(k)); keAt(KE.nb, p, Math.atan2(KE_BOB[0] - p[0], KE_HEADZ - p[2]), { t, walk: k < 0.97 ? 1.4 : 0, worry: keE(t, te, 0.3), open: keE(t, te, 0.3) * 0.5, aR: [0.4 * keE(t, te, 0.3), 0.2, 0.6] });
      if (t < te + 0.4) keLook([p[0] + 0.5, 1.85, p[2] + 1.0], [KE_BOB[0], 0.3, KE_HEADZ + 0.5], 34, t);
      else { const h = keHeadW(KE.nb); keCam(t, [h[0] - 1.0, h[1] - 0.15, h[2] - 1.2], [h[0] - 0.6, h[1] - 0.05, h[2] - 0.8], h, h, p3Clamp((t - te - 0.4) / (s.t1 - te - 0.4)), 30, 26); keFocus(h, 0.22, 1); } } },
  // "con Kelsey todavía protegiéndolo": the dog looks up at the man, still lying on Bob, tail moving; an orbit low
  { id: 'protegiendo', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keSky('day'); KE.frost.value = 0.85; keBobLie(t, { lids: 1 }); keKelOn(t, { worry: 0.8, head: [-0.35, -0.7, 0], wag: 0.6 }); keAt(KE.nb, [KE_BOB[0] + 1.0, 0, KE_HEADZ + 1.7], -2.6, { t, knees: 1, worry: 1, aR: [0.6, 0.2, 0.4] });
      keLook(keOrbit([KE_BOB[0] + 0.3, 0.4, KE_HEADZ + 0.5], -0.9 + u * 0.7, 1.9, 0.0), [KE_BOB[0] + 0.4, 0.5, KE_HEADZ + 0.6], 34, t); keFocus(keHeadW(KE.kel), 0.24, 0.9); } },
  // "Inmediatamente llamaron a emergencias": the phone at his ear, kneeling by them; fast push-in
  { id: 'llamada', html(w, s) { keCaptions(w, s); keTag(w, 'EMERGENCIAS', keK(s, 'llama'), 1180, '#d9302a', '#fff'); },
    fn(t, u, s) { keSky('day'); KE.frost.value = 0.85; keBobLie(t, { lids: 1 }); keKelOn(t, { worry: 0.8, head: [-0.3, -0.6, 0] }); keAt(KE.nb, [KE_BOB[0] + 1.0, 0, KE_HEADZ + 1.7], -2.6, { t, knees: 1, worry: 1, aR: [2.5, 0.3, 2.2], head: [0.1, 0.3, 0] });
      const hd = keHandW(KE.nb, true); KE.phone.visible = true; KE.phone.position.set(hd[0], hd[1] + 0.06, hd[2]); KE.phone.lookAt(KE.st.cam.position); const h = keHeadW(KE.nb);
      keCam(t, [h[0] - 1.4, h[1] + 0.1, h[2] - 1.4], [h[0] - 0.55, h[1] + 0.05, h[2] - 0.55], h, h, u, 34, 28, 0.01); keFocus(h, 0.22, 1); } },
  // "y Bob fue trasladado al hospital": the ambulance arrives at the hospital, lights flashing, the stretcher goes in
  { id: 'hospital', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keSky('hs'); const k = p3Smooth(p3Clamp(u * 1.4)); KE.amb.visible = true; KE.amb.position.set(KE_HS[0] + 2.5, 0, p3Lerp(40, 7.5, k)); KE.amb.rotation.y = Math.PI; const fl = Math.sin(t * 14) > 0;
      KE.ambR.material.emissiveIntensity = fl ? 6 : 0.4; KE.ambB.material.emissiveIntensity = fl ? 0.4 : 6; KE.ambLR.intensity = fl ? 30 : 0; KE.ambLB.intensity = fl ? 0 : 30;
      if (u > 0.72) { const k2 = p3Clamp((u - 0.72) / 0.28); const sp: Vec3 = [KE_HS[0] + 0.6, 0, p3Lerp(4.5, 1.5, k2)]; KE.stretcher.visible = true; KE.stretcher.position.set(...sp);
        keAt(KE.bobH, [sp[0], 0.95, sp[2] + 0.85], 0, {}); KE.bobH.rotation.set(-Math.PI / 2, 0, 0); KE.bobH.pose({ t, lids: 1 }); keWalk(KE.doc1, t, [sp[0] + 0.55, 0, sp[2] + 1.0], [sp[0] + 0.55, 0, sp[2] + 0.99], 1, { aL: [0.6, 0, 0.5] }); keWalk(KE.doc2, t, [sp[0] - 0.55, 0, sp[2] - 1.1], [sp[0] - 0.55, 0, sp[2] - 1.11], 1, { aR: [0.6, 0, 0.5] }); }
      keCam(t, keHs(-7, 1.0, 22), keHs(-4, 3.0, 13), keHs(2.5, 1.2, 14), keHs(0.8, 1.8, 2), u, 38, 42); } },
  // "Los médicos tuvieron que operarlo para tratar su grave lesión en el cuello": the operating room, the big lamp, two doctors at work, the heart monitor
  { id: 'operar', html(w, s) { keCaptions(w, s); keTag(w, 'OPERACIÓN DE CUELLO', keK(s, 'opera'), 1180, '#3a9aa6', '#fff'); },
    fn(t, u, s) { keSky('or'); KE.ekgT.paint(t * 1.1, 0.8); keAt(KE.bobH, keOr(0, 1.1, 0.95), 0, {}); KE.bobH.rotation.set(-Math.PI / 2, 0, 0); KE.bobH.pose({ t, lids: 1 }); KE.sheet.visible = true; KE.sheet.position.copy(new THREE.Vector3(...keOr(0, 1.2, 0.55)));
      keAt(KE.doc1, keOr(0.72, 0, -0.55), -Math.PI / 2, { t, aR: [1.0 + Math.sin(t * 3) * 0.08, 0.1, 0.9], aL: [0.9, 0.1, 0.8 + Math.sin(t * 2.6) * 0.1], head: [0.45, 0, 0] }); keAt(KE.doc2, keOr(-0.72, 0, -0.3), Math.PI / 2, { t, aR: [0.9, 0.1, 0.9 + Math.sin(t * 2.2) * 0.1], aL: [0.7, 0.1, 0.6], head: [0.4, 0, 0] });
      keLook(keOrbit(keOr(0, 0, -0.3), 0.5 + u * 1.1, 3.0, 2.3 - u * 0.5), keOr(0, 1.2, -0.4), 38, t); keFocus(keOr(0, 1.3, -0.5), 0.3, 0.6); } },
  // "Afortunadamente, la operación salió bien": the monitor beats steady, a doctor nods with relief
  { id: 'bien', html(w, s) { keCaptions(w, s); keStamp(w, 'OPERACIÓN EXITOSA', keK(s, 'op'), 1140, '#3aff9a', 70); },
    fn(t, u, s) { keSky('or'); KE.ekgT.paint(t * 1.1, 1); keAt(KE.bobH, keOr(0, 1.1, 0.95), 0, {}); KE.bobH.rotation.set(-Math.PI / 2, 0, 0); KE.bobH.pose({ t, lids: 1 }); KE.sheet.visible = true; KE.sheet.position.set(...keOr(0, 1.2, 0.55));
      keAt(KE.doc1, keOr(0.72, 0, -0.55), -Math.PI / 2 + 0.6 * keE(t, keK(s, 'op'), 0.5), { t, head: [0.2 * Math.sin(t * 5) * keE(t, keK(s, 'op'), 0.3), 0.2, 0], aR: [0.3, 0.1, 0.3] }); keAt(KE.doc2, keOr(-0.72, 0, -0.3), Math.PI / 2, { t, aR: [0.7, 0.1, 0.6] });
      const m = KE.monitor.position; keCam(t, [m.x + 0.4, m.y + 0.05, m.z + 1.2], [m.x + 1.2, m.y + 0.3, m.z + 2.6], [m.x, m.y, m.z], keOr(0.3, 1.4, -0.4), u, 30, 40); keFocus([m.x, m.y, m.z], 0.25, 0.8 * (1 - u)); } },
  // "y comenzó a recuperar el movimiento de sus extremidades": recovery room, his fingers move, then his hand lifts; sunlight
  { id: 'recuperar', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keSky('rm'); const tm = keK(s, 'mov'), lift = keE(t, tm, 0.8); keAt(KE.bobH, keRm(-0.4, 0, 0.3), 0, { t, legsL: [-1.5, 0, 0], legsR: [-1.5, 0, 0], aR: [0.3 + lift * 0.9, 0.3, 0.3 + lift * 0.6 + Math.sin(t * 5) * 0.05], aL: [0.15, 0.2, 0.3], smile: lift * 0.6, lids: 0.2, head: [0.15, -0.2, 0] });
      const Hd = keHandW(KE.bobH, true); keCam(t, [Hd[0] + 0.6, Hd[1] + 0.2, Hd[2] + 0.7], [Hd[0] + 0.9, Hd[1] + 0.5, Hd[2] + 1.5], Hd, keHeadW(KE.bobH), u, 30, 36); keFocus(u < 0.5 ? Hd : keHeadW(KE.bobH), 0.24, 0.9); } },
  // "Pero cuando finalmente pudo reunirse con Kelsey": the room door side; Kelsey trots in, tail high; Bob turns and smiles
  { id: 'reunirse', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keSky('rm'); const tk = keK(s, 'kel'); keAt(KE.bobH, keRm(-0.4, 0, 0.3), 0, { t, legsL: [-1.5, 0, 0], legsR: [-1.5, 0, 0], aR: [0.2, 0.3, 0.3], aL: [0.15, 0.2, 0.3], smile: keE(t, tk, 0.4), head: [0.1, 0.6 * keE(t, keK(s, 'reunirse'), 0.5), 0], worry: 0 });
      const p = keMix(keRm(3.8, 0, 3.2), keRm(0.6, 0, 1.4), p3Smooth(u)); keAt(KE.kel, p, Math.atan2(-3.2, -1.8), { t, walk: u < 0.98 ? 1.3 : 0, happy: 1, wag: 1 });
      if (t < tk) keLook([p[0] - 1.4, 0.6, p[2] + 0.2], [p[0], 0.5, p[2]], 36, t); else keCam(t, keRm(2.2, 1.3, 3.4), keRm(1.7, 1.4, 2.8), keRm(0.2, 1.0, 0.8), keRm(-0.2, 1.2, 0.6), p3Clamp((t - tk) / (s.t1 - tk)), 40, 36); keFocus([p[0], 0.55, p[2]], 0.26, 0.7); } },
  // "la perrita volvió a demostrar cuánto lo quería": she is up on the bed, tail wagging, licking his face; he laughs and strokes her head
  { id: 'queria', html(w, s) { keCaptions(w, s); },
    fn(t, u, s) { keSky('rm'); keAt(KE.bobH, keRm(-0.4, 0, 0.3), 0, { t, legsL: [-1.5, 0, 0], legsR: [-1.5, 0, 0], aR: [1.3, 0.1, 1.1 + Math.sin(t * 3) * 0.15], aL: [0.2, 0.2, 0.3], smile: 1, lids: 0.3, head: [0.05, 0.45, 0.1] });
      keAt(KE.kel, keRm(0.45, 0.86, 0.75), -2.2, { t, lick: u < 0.6 ? 1 : 0, happy: 1, wag: 1, head: [0.1, 0, 0] }); const H = keHeadW(KE.bobH);
      keLook(keOrbit([H[0] + 0.3, H[1] - 0.15, H[2] + 0.2], 0.5 + u * 0.5, 1.4 - u * 0.35, 0.05), [H[0] + 0.25, H[1] - 0.1, H[2] + 0.2], 34, t); keFocus([H[0] + 0.25, H[1] - 0.05, H[2] + 0.2], 0.26, 0.9); keSpot(H, 14, [1.0, 1.0, 1.0], 0.5, '#ffd9a8'); } },
  // "Bob había sobrevivido aquella noche gracias a la ayuda de los médicos": a wide orbit of the room, the doctor at the door, warm sun
  { id: 'sobrevivio', html(w, s) { keCaptions(w, s); keTag(w, 'GRACIAS A LOS MÉDICOS', keK(s, 'medicos'), 1180, '#3a9aa6', '#fff'); },
    fn(t, u, s) { keSky('rm'); keAt(KE.bobH, keRm(-0.4, 0, 0.3), 0, { t, legsL: [-1.5, 0, 0], legsR: [-1.5, 0, 0], aR: [1.0, 0.1, 0.9], smile: 0.8, head: [0.1, 0.35, 0] }); keAt(KE.kel, keRm(0.45, 0.86, 0.75), -2.2, { t, lie: 1, happy: 0.6, wag: 0.8 });
      keAt(KE.doc1, keRm(1.9, 0, 1.6), -2.0, { t, aR: [2.4 * keE(t, keK(s, 'medicos'), 0.3), 0.4, 0.4 + 0.3 * Math.sin(t * 6)], head: [0, 0.1, 0] });
      keLook(keOrbit(keRm(0.2, 0, 0.7), 0.1 + u * 0.8, 4.2, 2.0 - u * 0.4), keRm(0.3, 1.0, 0.7), 40, t); } },
  // "pero Kelsey había conseguido algo extraordinario": the hero shot, low angle on Kelsey, warm rim light
  { id: 'extraordinario', html(w, s) { keCaptions(w, s); keFlash(w, keK(s, 'extra'), 0.3, '#fff2c0'); },
    fn(t, u, s) { keSky('rm'); keAt(KE.bobH, keRm(-0.4, 0, 0.3), 0, { t, legsL: [-1.5, 0, 0], legsR: [-1.5, 0, 0], aR: [1.0, 0.1, 0.9], smile: 0.8, head: [0.1, 0.35, 0] }); keAt(KE.kel, keRm(0.45, 0.86, 0.75), -2.2, { t, happy: 0.7, wag: 0.8, head: [-0.2, 0.4, 0] }); const h = keHeadW(KE.kel);
      keLook(keOrbit(h, -0.6 + u * 0.9, 1.2, -0.3 + u * 0.1), h, 30 - u * 4, t); keFocus(h, 0.22, 1); keSpot(h, 30, [-0.8, 0.8, -0.6], 0.5, '#ffd9a8'); } },
  // "No permitió que su dueño estuviera solo cuando más la necesitaba": the memory of that night: the dog on him in the snow, blue, a slow orbit
  { id: 'solo', html(w, s) { keCaptions(w, s); keFade(w, s.t0, s.t0 + 0.35, 1, 0, '#fff'); },
    fn(t, u, s) { keSky('night'); keSnow(t, KE_BOB, 0.8, 0.4); KE.frost.value = 0.6; keGray(0.15); keBobLie(t, { lids: 0.8 }); keKelOn(t, { worry: 0.6, head: [0.3, 0.2, 0], lids: 0.4 });
      keLook(keOrbit([KE_BOB[0], 0.3, KE_HEADZ + 0.5], 0.9 + u * 0.7, 3.0, 1.8), [KE_BOB[0], 0.35, KE_HEADZ + 0.5], 36, t); keFocus([KE_BOB[0], 0.35, KE_HEADZ + 0.5], 0.26, 0.8); keSpot([KE_BOB[0], 0.3, KE_HEADZ + 0.5], 24, [0.6, 1.6, 0.8], 0.6, '#ffd9a8'); } },
  // "porque para ella no era simplemente su dueño, era su familia": home again, a golden snowy evening; Bob on the porch steps with Kelsey leaning on him; a slow pull back to the whole house
  { id: 'familia', html(w, s) { keCaptions(w, s); keFade(w, s.t0, s.t0 + 0.3, 1, 0, '#fff'); keBig(w, 'A VECES, UN PERRO', 'PUEDE CAMBIARLO TODO', keK(s, 'familia') + 0.4, 560, '#ffd45a', 0, 70); },
    fn(t, u, s) { keSky('gold'); keSmoke(t); KE.door.rotation.y = 0; keAt(KE.bob, [-0.15, 0.27, 6.05], 0, { t, sit: 1, smile: 0.9, lids: 0.25, aL: [0.5, 0.0, 0.3], aR: [1.1, 0.6, 0.8 + Math.sin(t * 2) * 0.12], head: [0.15, 0.4, 0] });
      keAt(KE.kel, [0.5, KE.porchY, 5.85], -0.25, { t, sit: 1, happy: 0.8, wag: 0.6, head: [-0.1, -0.5, 0.15], lids: 0.3 });
      const k = p3Smooth(u); keLook(keMix([1.4, 1.2, 8.2], [7, 9, 26], k), keMix([0.2, 1.0, 6.0], [0, 3, 3], k), 34 + k * 8, t); keFocus([0.2, 1.0, 6.0], 0.26, 0.8 * (1 - k)); keSpot([0.2, 1.0, 6.0], 18 * (1 - k), [1.2, 1.6, 1.4], 0.5, '#ffc890'); } },
];
keShots(KE_SHOTS, (t, u, shot, s) => { keRest(t); keGray(0); shot.fn(t, u, s); });
