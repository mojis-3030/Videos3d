// Scenes of "Poon Lim: 133 días en una balsa" (2.5D): each scene poses the world (world-cartoon.ts) at time t. Every shot moves the camera.
// ---- HTML on top
const plEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const PL_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif", PL_SERIF = "Georgia, 'DejaVu Serif', serif";
const plPill = (bg: string, fg: string, txt: string, size = 90) => `<div style="font:900 ${size}px/1 ${PL_FONT};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.45);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const plHBox = (w: World, top: number, inner: string) => plEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0`, inner);
const plTag = (w: World, txt: string, at: number, top = 680, bg = '#f2c14e', fg = '#141210', until = 0, size = 78, rot = -2) => {
  const b = plHBox(w, top, plPill(bg, fg, txt, size)); w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until); };
const plStamp = (w: World, txt: string, at: number, top = 700, col = '#e5322d', size = 92, until = 0) => {
  const b = plEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`, `<div style="font:900 ${size}px/1 ${PL_FONT};letter-spacing:2px;color:${col};border:10px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(10,12,16,0.6);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.4, opacity: 0, rotation: -12 }, { scale: 1, opacity: 1, rotation: -5, duration: 0.17, ease: 'power3.in' }, at); if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until); };
const plCardH = (w: World, big: string, small: string, at: number, top = 640, until = 0, size = 170) => {
  const b = plEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;color:#fff6e0;text-shadow:0 6px 30px rgba(0,0,0,0.9)`, `<div style="font:900 ${size}px/1 ${PL_SERIF};letter-spacing:2px;-webkit-text-stroke:3px #0b0b0f;paint-order:stroke fill">${big}</div><div style="font:800 44px/1.2 ${PL_FONT};letter-spacing:8px;color:#f2c14e;margin-top:10px">${small}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out' }, at); if (until) w.tl.to(b, { opacity: 0, duration: 0.3 }, until); };
const plCount = (w: World, to: number, t0: number, t1: number, top = 640, small = 'DÍAS', until = 0) => {
  const b = plEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;text-shadow:0 8px 30px rgba(0,0,0,0.85)`, `<div style="font:900 200px/1 ${PL_FONT};color:#f2c14e;-webkit-text-stroke:5px #0b0b0f;paint-order:stroke fill">0</div><div style="font:900 56px/1.1 ${PL_FONT};letter-spacing:10px;color:#fff">${small}</div>`);
  const n = b.firstChild as HTMLElement, o = { v: 0 }; w.tl.fromTo(b, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.25 }, t0);
  w.tl.fromTo(o, { v: 0 }, { v: to, duration: t1 - t0, ease: 'power2.out', onUpdate: () => { n.textContent = String(Math.round(o.v)); } }, t0); if (until) w.tl.to(b, { opacity: 0, duration: 0.25 }, until); };
const plFlash = (w: World, at: number, op = 0.6, col = '#ffffff', d = 0.4) => { const f = plEl(w, `position:absolute;inset:0;background:${col};opacity:0`); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: d }, at + 0.05); };
const plBlack = (w: World, a: number, b: number, op = 1) => { const f = plEl(w, 'position:absolute;inset:0;background:#000;opacity:0'); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: b - a, ease: 'power1.in' }, a); };
const PL_HOT = /^(133|poon|lim|balsa|agua|galletas|chocolate|anzuelo|lluvia|aves|tormentas|aviones|pescadores|brasileños|ingenio|paciencia|voluntad|1943|abril|sobrevivir|adelante|solo)$/i;
const plStyle = () => { if (document.getElementById('pl-style')) return; const st = document.createElement('style'); st.id = 'pl-style';
  st.textContent = `.label { font-size: 32px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(10,14,22,0.78) !important; color: #f2c14e !important; border: 3px solid #f2c14e; letter-spacing: 6px !important; font-family: ${PL_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.85); } .pl-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 66px/1.12 ${PL_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .pl-cap span { display:inline-block; margin: 0 9px; } .pl-cap .num { color:#f2c14e }`; document.head.appendChild(st); };
const plCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  plStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = plEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]$/g, '').replace(/^[¿¡]/, ''); const hot = /\d/.test(clean) || PL_HOT.test(clean); return `<span class="${hot ? 'num' : ''}">${x.w}</span>`; }).join(' ')); e.className = 'pl-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); });
};
const plK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
// how worn Poon looks: clean until the provisions run out, fully worn by the rescue
const plWear = (t: number) => Math.min(1, Math.max(0, (t - 38) / 70));
const plSmooth = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const plCam = (st: any, t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38, fov2 = fov, roll = 0) => { const k = plSmooth(Math.min(1, Math.max(0, u))); st.look(plMix(a, b, k), plMix(ta, tb, k), fov + (fov2 - fov) * k, roll); };
const plShake = (t: number, t0: number, amp = 0.08, d = 0.25): Vec3 => { if (t < t0 || t > t0 + d) return [0, 0, 0]; const f = Math.round((t - t0) * 30) % 2 ? 1 : -1, k = 1 - (t - t0) / d; return [f * amp * k, -f * amp * 0.6 * k, 0]; };
const plAdd = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// Poon on the raft at the raft's current deck height
const plPoonRaft = (st: any, t: number, pose: PlPose, o: Partial<PlFig> = {}, at: Vec3 = [0, 0, 0], storm = 0, dx = 0.1, dz = 0.2) => { const y = plRaftAt(t, at, storm); plPerson(st, 1, PL_POON, [at[0] + dx, y - 0.02, at[2] + dz], pose, { wear: plWear(t), ...o }); return y; };
const PL_SHIP_DECK = 6.8;
const PL_SHOTS = [
  // 1 — hook: a stormy night; the camera skims the waves toward a tiny raft, flies through a giant wave, finds Poon clinging on; snap to his face as a wave hits
  { id: 'hook', html(w: World, s: Scene) { plCaptions(w, s); const b = plHBox(w, 900, plPill('#f2c14e', '#141210', '¿133 DÍAS', 96) + plPill('#e5322d', '#ffffff', 'SOLO EN EL MAR?', 86));
      w.tl.fromTo(b, { opacity: 1, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(1.8)' }, 0); w.tl.to(b, { opacity: 0, y: -30, duration: 0.25 }, 1.45);
      plFlash(w, 1.62, 0.85, '#d8f0ff', 0.35); plFlash(w, plK(s, 'solo') - 0.02, 0.55, '#e8f6ff', 0.3); plFlash(w, 0.9, 0.35, '#c8d8ff', 0.15); plFlash(w, 3.0, 0.3, '#c8d8ff', 0.12); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('night', { view: [0, -1] }); plSea(t, [0, 0, Math.max(6, 50 - t * 26)], 0.7); const y = plRaftAt(t, [0, 0, 0], 0.7); plRainAt(t, [0, 1, Math.max(4, 50 - t * 26)]);
      const snap = plK(s, 'solo'); plPerson(st, 1, PL_POON, [0.1, y - 0.15, 0.3], 'cling', { expr: 'fear', wear: 0 });
      PL.wave.visible = t < 1.75; PL.wave.position.set(0, -2.5 + Math.min(1, t / 1.2) * 1.5, 14.5 - t * 2);
      if (t < 1.65) { const k = t / 1.65, cz = 52 - 38 * plSmooth(k); st.look([0.4, 1.3 + 0.6 * k, cz], [0, 2.4, cz - 20], 42, 3 * Math.sin(t * 2)); }
      else if (t < snap - 0.1) { const k = (t - 1.65) / (snap - 0.1 - 1.65); plCam(st, t, [1.2, 2.4, 7.5], [0.4, 1.7, 3.6], [0, 0.5, 0], [0.1, 1.2, 0.3], k, 40, 34, 4); }
      else { const sh = plShake(t, snap, 0.06, 0.3), k = Math.min(1, (t - snap) / 0.15); st.look(plAdd([0.25, 1.75, 2.35 - 0.35 * k], sh), [0.1, 1.62, 0.3], 34 - 8 * k, -4); st.dof(14, [0.1, 1.62, 0.3]); st.effect('splash', [0.5, y + 0.3, 0.9], 2.4, Math.min(1, (t - snap) / 0.7)); } } },
  // 2 — alone, on a small raft in the middle of the ocean: pull back and up — nothing but waves
  { id: 'solo', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'COMPLETAMENTE SOLO', plK(s, 'oceano') - 0.3, 1190, '#ffffff', '#141210', 0, 66); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('night', { view: [0, -1] }); const c: Vec3 = [0, 0, 18 * u]; plSea(t, c, 0.55); plRainAt(t, [0, 3, 10], 1 - u); plPoonRaft(st, t, 'cling', { expr: 'fear', wear: 0 }, [0, 0, 0], 0.55, 0.1, 0.3);
      plCam(st, t, [0.25, 1.6, 2.2], [10, 24, 44], [0.1, 1.5, 0.3], [0, 0.6, 0], u, 26, 40, -4 * (1 - u)); } },
  // 3 — his name was Poon Lim: on the deck of the merchant ship by day, he walks toward us
  { id: 'nombre', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'POON LIM', plK(s, 'poon') - 0.1, 1190, '#f2c14e', '#141210', 0, 96); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [1, 0.2] }); plSea(t, [0, 0, 0]); PL.raft.visible = false; plShipAt([0, -1.2, 0], 0); const x = 1 + u * 2.2;
      plPerson(st, 1, PL_POON, [x, PL_SHIP_DECK, 3.3], 'walk', { ph: t * 1.2, expr: 'smile', look: 0 }); plPerson(st, 2, PL_SAILORS[0], [-3, PL_SHIP_DECK, 3.6], 'stand', { expr: 'neutral' });
      plCam(st, t, [x + 6.5, 8.2, 3.6], [x + 4.6, 8.4, 3.5], [x, 7.9, 3.3], [x, 8.1, 3.3], u, 38, 36); st.dof(10, [x, 8.3, 3.3]); } },
  // 4 — a Chinese sailor on a British merchant ship in World War II: he stops at the rail and looks at the sea; the camera comes round to his face
  { id: 'marinero', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'MERCANTE BRITÁNICO', plK(s, 'britanico') - 0.1, 1190, '#ffffff', '#141210', plK(s, 'guerra') - 0.2, 66); plCardH(w, '1942', 'SEGUNDA GUERRA MUNDIAL', plK(s, 'guerra'), 640, 0, 160); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [1, 0.2] }); plSea(t, [0, 0, 20]); PL.raft.visible = false; plShipAt([0, -1.2, 0], 0); const x = 2.4 + Math.min(1, u * 2) * 1.2;
      plPerson(st, 1, PL_POON, [x, PL_SHIP_DECK, 4.6], u < 0.5 ? 'walk' : 'stand', { ph: t * 1.2, expr: u < 0.5 ? 'smile' : 'neutral', look: u > 0.5 ? -1 : 0 });
      plPerson(st, 2, PL_SAILORS[0], [-1.5, PL_SHIP_DECK, 3.4], 'pull', { ph: t * 0.8, expr: 'focus' }); plPerson(st, 3, PL_SAILORS[1], [12, PL_SHIP_DECK, 3.8], 'walk', { ph: t * 1.2 });
      plCam(st, t, [x - 6, 8.8, 7.0], [x + 3.6, 8.4, 9.2], [x, 8.0, 4.4], [x, 8.3, 4.6], u, 38, 34); } },
  // 5 — one day his ship went down in the middle of the Atlantic: wide shot of the ship; a blast at the hull; she starts to list
  { id: 'hundio', html(w: World, s: Scene) { plCaptions(w, s); plFlash(w, plK(s, 'hundio') - 0.05, 0.5, '#ffd9a0', 0.4); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [0, -1], az: 25, el: 10 }); plSea(t, [10, 0, 40]); PL.raft.visible = false; const k = plE(t, plK(s, 'hundio'), 1.6);
      plShipAt([0, -1.2 - 0.8 * k, 0], 0.35, 0.18 * k, -0.04 * k); const sh = plShake(t, plK(s, 'hundio'), 1.2, 0.4);
      plCam(st, t, plAdd([55, 7, 95], sh), plAdd([42, 9, 80], sh), [0, 6, 0], [0, 6, 0], u, 40, 38); st.effect('burst', [6, 4, 6.5], 14, Math.min(1, Math.max(0, (t - plK(s, 'hundio')) / 0.6))); if (t > plK(s, 'hundio')) st.effect('puff', [4, 9 + (t - plK(s, 'hundio')) * 2, 5], 14, Math.min(1, (t - plK(s, 'hundio')) / 1.6)); } },
  // 6 — within minutes Poon ended up in the water: the deck tilts, sailors run, he jumps
  { id: 'minutos', html(w: World, s: Scene) { plCaptions(w, s); plStamp(w, 'EN MINUTOS', plK(s, 'minutos'), 1170, '#e5322d', 92, plK(s, 'termino') - 0.2); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [1, 0.2], az: 25, el: 10 }); plSea(t, [0, 0, 8]); PL.raft.visible = false; plShipAt([0, -2.4, 0], 0, 0.2 + 0.1 * u, 0); const sh = plShake(t, s.t0 + 0.1, 0.12, 2.6);
      const jump = plE(t, plK(s, 'termino'), 0.9), px = 2 + u * 4, pz = 3.2 + jump * 4, py = PL_SHIP_DECK - 1.0 + Math.sin(jump * Math.PI) * 1.2 - jump * 6.5;
      const dy = Math.sin(0.2 + 0.1 * u); plPerson(st, 1, PL_POON, [px, py + dy * pz, pz], 'run', { ph: t * 2, expr: 'fear', tilt: -10 }); plPerson(st, 2, PL_SAILORS[0], [px - 3, PL_SHIP_DECK - 1.2 + dy * 1.8, 1.8], 'run', { ph: t * 2 + 0.4, expr: 'shout', tilt: -10 }); plPerson(st, 3, PL_SAILORS[2], [px + 2.5, PL_SHIP_DECK - 1.2 + dy * 0.6, 0.6], 'run', { ph: t * 2 + 0.2, expr: 'fear', tilt: -10 });
      plCam(st, t, plAdd([px + 3, 9.5, 17], sh), plAdd([px + 4, 6.5, 19], sh), [px, 7.8, 3], [px + 0.5, 5.0, 6], u, 40, 40, 10);
      if (jump > 0.8) st.effect('splash', [px + 0.5, 0.6, 7.2], 3.2, Math.min(1, (jump - 0.8) / 0.2)); } },
  // 7 — far from any coast, not knowing if anyone else survived: Poon swims among debris; behind him the ship's bow rises and slips under
  { id: 'lejos', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'LEJOS DE TODO', plK(s, 'costa'), 1190, '#ffffff', '#141210', 0, 70); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [0, -1], az: 15, el: 8 }); plSea(t, [0, 0, 6], 0.3); PL.raft.visible = false; const k = u;
      plShipAt([-6, -3 - 10 * k, -45], 0.5, 0.15, 0.45 + 0.3 * k); const h = plWaveH(0, 6, t, 0.3);
      plPerson(st, 1, PL_POON, [0, h - 0.3, 6], 'swim', { ph: t * 0.9, expr: 'fear', wear: 0.05 }); [[-2, 5], [2.4, 8], [1.5, 3]].forEach(([x, z], i) => plCard(st, i % 2 ? 'tin' : 'biscuit', [x, plWaveH(x, z, t, 0.3) + 0.15, z], 0.5, Math.sin(t + i) * 0.4));
      plCam(st, t, [1.4, 1.5, 10.5], [0.9, 1.4, 9.8], [-0.4, 1.4, 3], [-0.8, 1.6, 0], u, 40, 38, 2); } },
  // 8 — after hours fighting the waves he found a small wooden raft: he swims to it and grabs the edge
  { id: 'luchar', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, '¡UNA BALSA!', plK(s, 'balsa'), 1190, '#f2c14e', '#141210', 0, 84); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 4], 0.35); const k = plE(t, s.t0, plK(s, 'balsa') - s.t0); plRaftAt(t, [0, 0, 0], 0.35);
      const z = 6 - 4.6 * k, h = plWaveH(0, z, t, 0.35), arrived = t > plK(s, 'balsa');
      plPerson(st, 1, PL_POON, [0, h - (arrived ? 1.1 : 0.3), z + (arrived ? 0.1 : 0)], arrived ? 'cling' : 'swim', { ph: t * 0.9, expr: arrived ? 'determined' : 'tired', wear: 0.08 });
      if (!arrived) plCam(st, t, [0.9, 1.6, z + 5.0], [0.7, 1.5, z + 4.6], [-0.2, 0.7, z - 1], [-0.2, 0.7, z - 1], k, 40, 38); else { const kk = plE(t, plK(s, 'balsa'), 0.5); plCam(st, t, [0.8, 1.2, 4.6], [0.3, 0.9, 3.0], [0, 0.4, 1.4], [0, 0.35, 1.3], kk, 36, 30); st.dof(13, [0, 0.4, 1.3]); } } },
  // 9 — he climbed on and found provisions: water, biscuits and chocolate. Close on the raft deck; each one pops as it's named; the ship's stern slips away behind
  { id: 'subio', html(w: World, s: Scene) { plCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 2]); const y = plPoonRaft(st, t, 'sit', { expr: 'focus', look: 0.5, wear: 0.1 }, [0, 0, 0], 0, -0.4, -0.2);
      plShipAt([10, -14 - 8 * u, -70], 0.6, 0.1, 0.9);
      ([['agua', 'tin', 0.55], ['galletas', 'biscuit', 0.0], ['chocolate', 'choco', -0.55]] as [string, string, number][]).forEach(([k, c, x], i) => { const e = plE(t, plK(s, k) - 0.1, 0.3); if (e > 0) plCard(st, c, [x, y + 0.75 + 0.15 * Math.sin(t * 3 + i), 0.9], 0.5 * e); });
      plCam(st, t, [0.8, 1.7, 5.6], [0.4, 1.5, 4.6], [0, 1.0, 0.3], [0, 1.0, 0.5], u, 40, 38); st.dof(10, [0, 1.0, 0.6]); } },
  // 10 — but there was a problem: those provisions wouldn't last forever. Pull back to the tiny raft in the immense ocean
  { id: 'problema', html(w: World, s: Scene) { plCaptions(w, s); plStamp(w, 'NO DURARÍAN', plK(s, 'siempre') - 0.1, 1170, '#e5322d', 92); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 20 * u]); plPoonRaft(st, t, 'sit', { expr: 'tired', wear: plWear(t) }, [0, 0, 0], 0, -0.4, -0.2);
      PL.tins.forEach((m: any, i: number) => (m.visible = t < plK(s, 'siempre') + i * 0.3)); plCam(st, t, [0.4, 2.0, 4.5], [6, 30, 48], [0, 1.0, 0], [0, 0, -2], u, 38, 40); } },
  // 11 — as they ran out, Poon understood he had to find food himself: days pass on the empty raft (sun to evening)
  { id: 'agotarse', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'BUSCAR COMIDA', plK(s, 'comida') - 0.2, 1190, '#f2c14e', '#141210', 0, 72); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light(u < 0.55 ? 'day' : 'golden', { view: [0, -1] }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); PL.box.visible = false;
      plPoonRaft(st, t, 'sit', { expr: t > plK(s, 'comida') ? 'determined' : 'sad', look: t > plK(s, 'comida') ? 1 : 0 }, [0, 0, 0], 0, -0.3, -0.2); plCard(st, 'tin', [0.7, plWaveH(0, 0, t) + 0.55, 0.7], 0.35, 1.4);
      plCam(st, t, [-2.6, 1.8, 4.8], [2.4, 1.7, 4.6], [0, 1.1, 0], [0, 1.1, 0], u, 38, 38); } },
  // 12 — then he did something incredible: the idea — eyes wide, a burst
  { id: 'increible', html(w: World, s: Scene) { plCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [0, -1] }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); PL.box.visible = false; const k = t > plK(s, 'increible') - 0.2;
      const y = plPoonRaft(st, t, 'sit', { expr: k ? 'idea' : 'focus' }, [0, 0, 0], 0, 0, 0); if (k) st.effect('burst', [0.55, y + 1.75, 0.4], 0.9, Math.min(1, (t - plK(s, 'increible') + 0.2) / 0.5));
      plCam(st, t, [0.3, 1.5, 3.4], [0.15, 1.45, 2.3], [0, 1.25, 0], [0, 1.3, 0], u, 36, 30); st.dof(13, [0, 1.4, 0]); } },
  // 13 — he tore a wire from a flashlight and turned it into a hook: close on his hands; torch → wire → hook
  { id: 'anzuelo', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'ALAMBRE', plK(s, 'alambre'), 1190, '#ffffff', '#141210', plK(s, 'convirtio') - 0.15, 70); plTag(w, 'ANZUELO', plK(s, 'convirtio'), 1190, '#f2c14e', '#141210', 0, 84); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [0, -1] }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); PL.box.visible = false;
      const y = plPoonRaft(st, t, 'fish', { expr: 'focus' }, [0, 0, 0], 0, 0, 0); const c: Vec3 = [0.05, y + 0.95, 0.55]; const card = t < plK(s, 'linterna') - 0.3 ? 'torch' : t < plK(s, 'convirtio') ? 'wire' : 'hook';
      plCard(st, card, c, card === 'hook' ? 0.3 : 0.5, Math.sin(t * 2) * 0.1); if (Math.abs(t - plK(s, 'convirtio')) < 0.4) st.effect('stars', [c[0], c[1] + 0.25, c[2]], 0.7, (t - plK(s, 'convirtio') + 0.4) / 0.8);
      plCam(st, t, [0.4, 1.5, 3.2], [0.2, 1.4, 2.6], [0.05, 1.1, 0.5], [0.05, 1.15, 0.55], u, 36, 32); st.dof(14, c); } },
  // 14 — he used a rope as a fishing line and caught fish: the hook drops in, rings spread, a fish bites and is pulled out
  { id: 'pesca', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, '¡PESCA!', plK(s, 'atrapar'), 1190, '#2fd07a', '#08130c', 0, 90); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 3]); PL.tins.forEach((m: any) => (m.visible = false)); PL.box.visible = false;
      const y = plPoonRaft(st, t, 'fish', { expr: t > plK(s, 'atrapar') ? 'joy' : 'focus' }, [0, 0, 0], 0, -0.2, 0.3); const wz = 2.2, wy = plWaveH(0.6, wz, t);
      if (t > plK(s, 'pesca')) st.effect('ring', [0.6, wy + 0.03, wz], 1.2, Math.min(1, (t - plK(s, 'pesca')) / 1.0));
      const kf = plE(t, plK(s, 'atrapar'), 0.6); if (t > plK(s, 'atrapar') - 0.1) { st.effect('splash', [0.6, wy + 0.2, wz], 1.0, Math.min(1, (t - plK(s, 'atrapar') + 0.1) / 0.6)); plCard(st, 'fish', [0.6 - 0.5 * kf, wy + 0.1 + 1.2 * kf, wz - 1.4 * kf], 0.55, Math.sin(t * 14) * 0.4); }
      plCam(st, t, [2.6, 1.6, 4.6], [2.0, 1.4, 3.8], [0.3, 0.9, 1.0], [0.3, 1.0, 1.1], u, 38, 36); } },
  // 15 — but he still needed water: a scorching sun; Poon, exhausted, holds up an empty tin
  { id: 'agua', html(w: World, s: Scene) { plCaptions(w, s); plStamp(w, 'SED', plK(s, 'necesitaba'), 1170, '#ff8a3a', 120); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1], el: 70 }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); PL.box.visible = false;
      const y = plPoonRaft(st, t, 'reach', { expr: 'tired', ph: 0 }, [0, 0, 0], 0, 0, 0); plCard(st, 'tin', [0.62, y + 2.05, 0.1], 0.35, -0.6); plCard(st, 'sun', [-0.6, y + 3.6, -3], 2.2, t * 0.2);
      plCam(st, t, [0.2, 0.9, 4.0], [0.1, 1.0, 3.4], [0, 1.9, 0], [0, 2.0, 0], u, 40, 38, 3); } },
  // 16 — so as not to die of thirst he rigged the raft's canvas to catch rainwater: grey rain, the tarp up, drops running into the tin
  { id: 'lluvia', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'AGUA DE LLUVIA', plK(s, 'lluvia'), 1190, '#7ab4ff', '#08131f', 0, 72); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1], el: 30 }); plSea(t, [0, 0, 2], 0.2); plRainAt(t, [0, 1, 2], plE(t, plK(s, 'sed'), 0.8)); PL.tins.forEach((m: any, i: number) => (m.visible = i === 0));
      PL.tarp.visible = t > plK(s, 'cubierta') - 0.8; PL.posts.forEach((m: any) => (m.visible = PL.tarp.visible)); const y = plPoonRaft(st, t, t > plK(s, 'lluvia') ? 'cheer' : 'sit', { ph: t, expr: t > plK(s, 'lluvia') ? 'joy' : 'tired' }, [0, 0, 0], 0.2, -0.5, 0.4);
      for (let i = 0; i < 3; i++) { const ph = ((t * 1.4 + i / 3) % 1); if (t > plK(s, 'cubierta')) plCard(st, 'drop', [0.6, y + 0.8 - ph * 0.5, 0.5], 0.12); }
      plCam(st, t, [1.4, 1.7, 5.2], [0.9, 1.6, 4.4], [-0.3, 1.2, 0], [-0.2, 1.2, 0.2], u, 40, 38); } },
  // 17 — he also caught some sea birds to eat: gulls circle and land on the raft; he reaches up
  { id: 'aves', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'AVES MARINAS', plK(s, 'aves'), 1190, '#ffffff', '#141210', 0, 72); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); PL.box.visible = false; const y = plPoonRaft(st, t, 'reach', { ph: t * 0.5, expr: 'focus' }, [0, 0, 0], 0, -0.3, 0);
      for (let i = 0; i < 4; i++) { const a = t * 0.9 + i * 1.57, land = i === 0 ? plE(t, plK(s, 'aves'), 0.8) : 0; const p: Vec3 = [Math.cos(a) * 3 * (1 - land) + 0.6 * land, y + 3.2 + Math.sin(a * 2) * 0.3 - 2.4 * land, Math.sin(a) * 2 * (1 - land) - 0.6]; plCard(st, 'gull', p, 0.7, Math.sin(t * 8 + i) * 0.15); }
      plCam(st, t, [1.0, 1.5, 5.8], [0.6, 1.6, 5.2], [0, 1.7, 0], [0, 1.8, 0], u, 42, 40, -2); } },
  // 18 — every day was a new battle; the sun burned his skin: blazing sun, the tally board, Poon more worn
  { id: 'batalla', html(w: World, s: Scene) { plCaptions(w, s); plStamp(w, 'CADA DÍA', plK(s, 'batalla') - 0.1, 1170, '#f2c14e', 100, plK(s, 'quemaba') - 0.1); plTag(w, 'EL SOL QUEMA', plK(s, 'quemaba'), 1190, '#ff8a3a', '#141210', 0, 74); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1], el: 75 }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); const y = plPoonRaft(st, t, 'sit', { expr: 'tired' }, [0, 0, 0], 0, -0.3, -0.1);
      plCard(st, 'tally', [0.8, y + 0.5, 0.6], 0.7, 0); plCard(st, 'sun', [0.5, y + 3.8, -4], 2.6 + 0.3 * Math.sin(t * 3), t * 0.3);
      plCam(st, t, [-1.6, 1.5, 5.0], [-0.8, 1.6, 4.2], [0, 1.4, 0], [0.1, 1.6, 0], u, 40, 38); } },
  // 19 — storms shook his little boat and the ocean seemed endless: night storm, the raft pitching, then a pull back
  { id: 'tormentas', html(w: World, s: Scene) { plCaptions(w, s); plFlash(w, plK(s, 'tormentas'), 0.5, '#d8e4ff', 0.2); plFlash(w, plK(s, 'sacudian') + 0.6, 0.35, '#d8e4ff', 0.15); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('night', { view: [0, -1] }); const k = plE(t, plK(s, 'oceano') - 0.2, 1.4); plSea(t, [0, 0, 6 + 20 * k], 0.75); plRainAt(t, [0, 2, 6 + 15 * k]); PL.tins.forEach((m: any) => (m.visible = false));
      plPoonRaft(st, t, 'cling', { expr: 'fear' }, [0, 0, 0], 0.75, 0.1, 0.3); const sh = plShake(t, plK(s, 'sacudian'), 0.1, 0.4);
      plCam(st, t, plAdd([1.4, 2.4, 6], sh), [6, 18, 40], [0, 1.0, 0], [0, 0, 0], k, 40, 40, 6 * (1 - k)); } },
  // 20 — and the worst: nobody knew where he was. Very high, looking down: a speck in the sea
  { id: 'nadie', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'NADIE LO BUSCABA AHÍ', plK(s, 'nadie'), 1190, '#ffffff', '#141210', 0, 62); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 30]); PL.tins.forEach((m: any) => (m.visible = false)); plPoonRaft(st, t, 'sit', { expr: 'sad' }, [0, 0, 0], 0, -0.3, -0.1);
      plCam(st, t, [8, 40, 60], [12, 70, 100], [0, 0, 0], [0, 0, -10], u, 38, 40); } },
  // 21 — once he saw planes in the sky and tried to get their attention: a plane crosses; Poon stands and waves
  { id: 'aviones', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, '¡AQUÍ!', plK(s, 'llamar'), 1190, '#e5322d', '#ffffff', 0, 100); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); PL.plane.visible = true; PL.plane.position.set(-40 + (t - s.t0) * 16, 22, -26); PL.plane.rotation.set(0, 0, 0.05);
      const up = t > plK(s, 'aviones'); plPoonRaft(st, t, up ? 'wave' : 'sit', { ph: t * (t > plK(s, 'llamar') ? 2.4 : 1.2), expr: up ? 'shout' : 'focus', look: -1 }, [0, 0, 0], 0, 0, 0);
      plCam(st, t, [1.4, 1.0, 5.4], [1.0, 1.1, 5.0], [0, 2.4, 0], [-0.4, 3.0, -3], u, 42, 42, 3); } },
  // 22 — but he couldn't get them to rescue him: the plane flies off; he slumps
  { id: 'rescataran', html(w: World, s: Scene) { plCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); PL.plane.visible = true; PL.plane.position.set(40 + (t - s.t0) * 25, 40, -60);
      plPoonRaft(st, t, t > plK(s, 'no') ? 'sit' : 'stand', { expr: 'sad', look: 1 }, [0, 0, 0], 0, 0, 0); plCam(st, t, [-1.6, 1.4, 4.2], [-1.2, 1.6, 3.4], [0.4, 1.5, 0], [0.4, 1.4, 0], u, 38, 34); st.dof(12, [0, 1.6, 0]); } },
  // 23 — even so, he kept fighting: golden light, low hero angle, he stands up
  { id: 'luchando', html(w: World, s: Scene) { plCaptions(w, s); plStamp(w, 'NO SE RINDIÓ', plK(s, 'siguio'), 1170, '#f2c14e', 92); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [0, -1], az: 30 }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); const up = t > plK(s, 'siguio') - 0.3;
      plPoonRaft(st, t, up ? 'stand' : 'kneel', { expr: 'determined' }, [0, 0, 0], 0, 0, 0); plCam(st, t, [0.6, 0.6, 3.4], [0.3, 0.7, 3.0], [0, 2.0, 0], [0, 2.1, 0], u, 40, 36, -3); } },
  // 24 — he marked the days, looked for food and caught every raindrop: the tally board fills; fish; a drop
  { id: 'dias', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'MARCABA LOS DÍAS', plK(s, 'dias'), 1190, '#f2c14e', '#141210', plK(s, 'comida') - 0.1, 66); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('day', { view: [0, -1] }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any, i: number) => (m.visible = i === 0)); const y = plPoonRaft(st, t, 'fish', { expr: 'focus' }, [0, 0, 0], 0, -0.4, -0.1);
      plCard(st, 'tally', [0.1, y + 1.65, 0.4], 0.9 + 0.1 * plE(t, plK(s, 'dias'), 0.3), 0); if (t > plK(s, 'comida')) plCard(st, 'fish', [-0.8, y + 1.4 + 0.1 * Math.sin(t * 4), 0.4], 0.5); if (t > plK(s, 'lluvia')) plCard(st, 'drop', [1.2, y + 1.3, 0.4], 0.22);
      plCam(st, t, [0.1, 1.8, 4.2], [0.3, 1.9, 3.4], [0, 1.5, 0], [0.1, 1.6, 0], u, 40, 38); } },
  // 25 — until something happened that he'd been waiting for for more than four months: dawn; a sail on the horizon; he turns
  { id: 'esperando', html(w: World, s: Scene) { plCaptions(w, s); plCardH(w, '+4 MESES', 'ESPERANDO', plK(s, 'meses') - 0.3, 640, 0, 150); },
    fn(t: number, u: number, s: Scene) { const st = PL.st, E = PL_END; st.light('golden', { view: [0, -1], az: 5, el: 6 }); plSea(t, E); const y = plPoonRaft(st, t, t > plK(s, 'algo') ? 'stand' : 'sit', { expr: t > plK(s, 'algo') ? 'idea' : 'tired', look: -1 }, E, 0, 0.2, 0.2);
      PL.boat.visible = true; PL.boat.position.set(E[0] - 18, plWaveH(E[0] - 18, -60, t) - 0.2, -60); PL.boat.rotation.y = 0.2; plCam(st, t, [E[0] + 1.6, 1.6, 6.0], [E[0] + 1.2, 1.8, 5.2], [E[0] - 2, 1.8, -10], [E[0] - 4, 1.6, -20], u, 40, 36); } },
  // 26 — some Brazilian fishermen found his raft: the boat comes alongside, the fishermen wave; Poon raises his arms
  { id: 'pescadores', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, '¡RESCATADO!', plK(s, 'encontraron'), 1190, '#2fd07a', '#08130c', 0, 86); },
    fn(t: number, u: number, s: Scene) { const st = PL.st, E = PL_END; st.light('golden', { view: [0, -1] }); plSea(t, E); const k = plE(t, s.t0, plK(s, 'encontraron') - s.t0 + 0.4); const bz = -30 + 24 * k, bx = E[0] - 4 + 0.5 * k;
      PL.boat.visible = true; PL.boat.position.set(bx, plWaveH(bx, bz, t) - 0.2, bz); PL.boat.rotation.y = 0.3; const by = plWaveH(bx, bz, t) + 0.45;
      plPerson(st, 2, PL_FISHERS[0], [bx - 0.6, by, bz + 0.2], 'wave', { ph: t * 1.5, expr: 'joy' }); plPerson(st, 3, PL_FISHERS[1], [bx + 1.4, by, bz + 0.1], 'stand', { expr: 'smile' });
      plPoonRaft(st, t, t > plK(s, 'pescadores') ? 'cheer' : 'stand', { ph: t, expr: t > plK(s, 'pescadores') ? 'joy' : 'idea' }, E, 0, 0.2, 0.3); plCam(st, t, [E[0] + 4.5, 2.0, 9], [E[0] + 3.2, 2.2, 8], [E[0] - 1.2, 1.8, -2], [E[0] - 1.5, 1.8, -3], u, 40, 38); } },
  // 27 — it was 5 April 1943: the Brazilian coast, palms, the boat towing the raft
  { id: 'fecha', html(w: World, s: Scene) { plCaptions(w, s); plCardH(w, '5 DE ABRIL', '1943 · BRASIL', plK(s, 'n5') - 0.2, 640, 0, 140); },
    fn(t: number, u: number, s: Scene) { const st = PL.st, E = PL_END; st.light('golden', { view: [0, -1], az: 40, el: 12 }); plSea(t, [E[0], 0, -60]); const z = -110 + 20 * u;
      PL.boat.visible = true; PL.boat.position.set(E[0] - 2, plWaveH(E[0] - 2, z, t) - 0.2, z); PL.boat.rotation.y = Math.PI / 2; plRaftAt(t, [E[0] - 2, 0, z + 6]);
      plPerson(st, 1, PL_POON, [E[0] - 2.4, plWaveH(E[0] - 2, z, t) + 0.45, z + 0.3], 'sit', { expr: 'smile', wear: 1 }); plPerson(st, 2, PL_FISHERS[0], [E[0] - 1.0, plWaveH(E[0] - 2, z, t) + 0.45, z + 0.2], 'stand', { expr: 'smile' });
      plCam(st, t, [E[0] + 14, 6, z + 26], [E[0] + 8, 9, z + 34], [E[0] - 2, 2, z - 20], [E[0] - 2, 3, z - 40], u, 40, 40); } },
  // 28 — Poon Lim had spent 133 days alone on the Atlantic: the counter; pull back from the coast
  { id: 'n133', html(w: World, s: Scene) { plCaptions(w, s); plCount(w, 133, plK(s, 'n133') - 0.6, plK(s, 'n133') + 0.2, 620, 'DÍAS SOLO'); },
    fn(t: number, u: number, s: Scene) { const st = PL.st, E = PL_END; st.light('golden', { view: [0, -1], az: 40, el: 12 }); plSea(t, [E[0], 0, -70]); const z = -88;
      PL.boat.visible = true; PL.boat.position.set(E[0] - 2, plWaveH(E[0] - 2, z, t) - 0.2, z); PL.boat.rotation.y = Math.PI / 2;
      plPerson(st, 1, PL_POON, [E[0] - 2.4, plWaveH(E[0] - 2, z, t) + 0.45, z + 0.3], 'stand', { expr: 'joy', wear: 1, look: -1 }); plCam(st, t, [E[0] + 3, 2.2, z + 7], [E[0] + 16, 22, z + 60], [E[0] - 2, 1.8, z], [E[0] - 2, 2, z - 60], u, 38, 42); } },
  // 29 — he survived thanks to his wits, his patience and an extraordinary will to live: three tags, each with its picture
  { id: 'ingenio', html(w: World, s: Scene) { plCaptions(w, s); plTag(w, 'INGENIO', plK(s, 'ingenio'), 990, '#f2c14e', '#141210', 0, 76, -3); plTag(w, 'PACIENCIA', plK(s, 'paciencia'), 1110, '#ffffff', '#141210', 0, 76, 2); plTag(w, 'VOLUNTAD', plK(s, 'voluntad'), 1230, '#e5322d', '#ffffff', 0, 76, -2); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [0, -1] }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); PL.box.visible = false; const y = plPoonRaft(st, t, t > plK(s, 'voluntad') ? 'cheer' : 'stand', { ph: t, expr: 'determined', wear: 1 }, [0, 0, 0], 0, 0, 0);
      if (t > plK(s, 'ingenio')) plCard(st, 'hook', [-0.9, y + 1.0, 0.5], 0.3); if (t > plK(s, 'paciencia')) plCard(st, 'tally', [1.0, y + 0.8, 0.5], 0.6);
      plCam(st, t, [0.3, 1.0, 5.2], [0.2, 1.4, 4.0], [0, 1.6, 0], [0, 1.8, 0], u, 40, 36); } },
  // 30 — his feat was recorded as the longest documented survival...: a golden certificate stamp over the raft at sunset
  { id: 'record', html(w: World, s: Scene) { plCaptions(w, s); plStamp(w, 'RÉCORD', plK(s, 'hazana'), 1170, '#f2c14e', 120); plTag(w, 'EL MAYOR TIEMPO DOCUMENTADO', plK(s, 'mayor') - 0.2, 900, '#ffffff', '#141210', 0, 48); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [0, -1], az: 0, el: 5 }); plSea(t, [0, 0, -2]); PL.tins.forEach((m: any) => (m.visible = false)); plPoonRaft(st, t, 'stand', { expr: 'smile', wear: 1, look: -1 }, [0, 0, 0], 0, 0, 0);
      plCam(st, t, [3.5, 1.2, 7], [-3.5, 1.5, 7.5], [0, 1.6, 0], [0, 1.6, 0], u, 40, 40); } },
  // 31 — ...on a raft adrift, by one person: an empty raft alone in the golden sea, the camera skims toward it
  { id: 'deriva', html(w: World, s: Scene) { plCaptions(w, s); plCardH(w, '133 DÍAS', 'UNA SOLA PERSONA', plK(s, 'sola') - 0.2, 640, 0, 150); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [0, -1], az: 0, el: 5 }); plSea(t, [0, 0, 10 - 8 * u]); PL.tins.forEach((m: any) => (m.visible = false)); PL.box.visible = false; plPoonRaft(st, t, 'sit', { expr: 'neutral', wear: 1 }, [0, 0, 0], 0, 0, 0);
      plCam(st, t, [0.8, 0.8, 26], [0.4, 1.2, 9], [0, 0.6, 0], [0, 0.9, 0], u, 38, 38); } },
  // 32 — because sometimes, when it seems there's no hope left: night, calm sea, stars; Poon sitting alone
  { id: 'esperanza', html(w: World, s: Scene) { plCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('night', { view: [0, -1] }); plSea(t, [0, 0, 2]); PL.tins.forEach((m: any) => (m.visible = false)); plPoonRaft(st, t, 'sit', { expr: t > plK(s, 'esperanza') ? 'determined' : 'sad', wear: 1, look: -1 }, [0, 0, 0], 0, 0, 0);
      plCam(st, t, [-2.2, 1.4, 5.0], [-1.4, 1.5, 4.0], [0, 1.2, 0], [0, 1.3, 0], u, 38, 34); st.dof(12, [0, 1.4, 0]); } },
  // 33 — the difference between giving up and surviving is finding a way to keep going: sunrise; he stands, raises his arms; the camera rises over the endless sea; fade
  { id: 'final', html(w: World, s: Scene) { const last = WORDS[WORDS.length - 1].t1; plCaptions(w, s, s.t0, last + 0.4); plTag(w, 'SEGUIR ADELANTE', plK(s, 'adelante') - 0.1, 1190, '#f2c14e', '#141210', 0, 84); plBlack(w, last + 0.8, s.t1, 0.9); },
    fn(t: number, u: number, s: Scene) { const st = PL.st; st.light('golden', { view: [0, -1], az: 0, el: 6 }); plSea(t, [0, 0, 8 * u]); PL.tins.forEach((m: any) => (m.visible = false));
      plPoonRaft(st, t, t > plK(s, 'sobrevivir') ? 'cheer' : t > plK(s, 'rendirse') ? 'stand' : 'kneel', { ph: t * 0.8, expr: t > plK(s, 'sobrevivir') ? 'joy' : 'determined', wear: 1 }, [0, 0, 0], 0, 0, 0);
      plCam(st, t, [0.4, 1.2, 4.2], [3, 9, 22], [0, 1.6, 0], [0, 1.0, -6], u, 38, 40); } },
];
plShots(PL_SHOTS as any[], (t, u, shot: any, s) => { plRest(); shot.fn(t, u, s); });
