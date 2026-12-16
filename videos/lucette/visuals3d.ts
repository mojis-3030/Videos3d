// Scenes of "38 Días contra el Océano": each one only assembles the world (world3d.ts). Every shot moves the camera.
const LU_MONO = "'DejaVu Sans Mono', monospace";
// ---- HTML on top of the 3D
const luEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const luPill = (bg: string, fg: string, txt: string, size = 96, font = LU_FONT) => `<div style="font:900 ${size}px/1 ${font};letter-spacing:-1px;background:${bg};color:${fg};padding:14px 34px 18px;border-radius:16px;box-shadow:0 10px 0 rgba(0,0,0,0.5);border:5px solid #0b0b0f;white-space:nowrap">${txt}</div>`;
const luBox = (w: World, top: number, inner: string) => luEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0`, inner);
const luTag = (w: World, txt: string, at: number, top = 1080, bg = '#f2c14e', fg = '#141210', until = 0, size = 84, rot = -2) => {
  const b = luBox(w, top, luPill(bg, fg, txt, size));
  w.tl.fromTo(b, { scale: 0.2, opacity: 0, rotation: rot * 4 }, { scale: 1, opacity: 1, rotation: rot, duration: 0.26, ease: 'back.out(2.2)' }, at);
  if (until) w.tl.to(b, { opacity: 0, scale: 0.85, duration: 0.2 }, until);
};
const luStamp = (w: World, txt: string, at: number, top = 1040, col = '#d9262f', size = 104, until = 0) => {
  const b = luEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="font:900 ${size}px/1 ${LU_FONT};letter-spacing:3px;color:${col};border:10px solid ${col};border-radius:14px;padding:10px 30px 14px;background:rgba(12,10,8,0.6);white-space:nowrap">${txt}</div>`);
  w.tl.fromTo(b, { scale: 2.6, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -7, duration: 0.17, ease: 'power3.in' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.2 }, until);
};
// a big serif date / word, like a documentary card
const luCard = (w: World, big: string, small: string, at: number, top = 620, until = 0, size = 190) => {
  const b = luEl(w, `position:absolute;left:0;top:${top}px;width:1080px;text-align:center;opacity:0;color:#f4e6c4;text-shadow:0 6px 30px rgba(0,0,0,0.9)`,
    `<div style="font:900 ${size}px/1 ${LU_SERIF};letter-spacing:4px">${big}</div><div style="font:800 46px/1.2 ${LU_FONT};letter-spacing:10px;color:#f2c14e;margin-top:10px">${small}</div>`);
  w.tl.fromTo(b, { opacity: 0, scale: 1.25, filter: 'blur(14px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'power3.out' }, at);
  if (until) w.tl.to(b, { opacity: 0, duration: 0.3 }, until);
};
const luFlash = (w: World, at: number, op = 0.6, col = '#ffffff') => {
  const f = luEl(w, `position:absolute;inset:0;background:${col};opacity:0`);
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.4 }, at + 0.04);
};
const luBlack = (w: World, a: number, b: number, op = 1) => { const f = luEl(w, 'position:absolute;inset:0;background:#000;opacity:0'); w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: b - a, ease: 'power1.in' }, a); return f; };
const luBigLabel = () => { if (document.getElementById('lu-style')) return; const st = document.createElement('style'); st.id = 'lu-style';
  st.textContent = `.label { font-size: 34px !important; padding: 12px 28px !important; top: 176px !important; background: rgba(12,10,8,0.75) !important; color: #f2c14e !important; border: 3px solid #f2c14e; letter-spacing: 6px !important; font-family: ${LU_FONT} !important; }
  .title { text-shadow: 0 6px 24px rgba(0,0,0,0.9); } .lu-cap { position:absolute; left:60px; width:960px; top:1395px; text-align:center; font:900 66px/1.12 ${LU_FONT}; color:#fff; letter-spacing:-0.5px;
    -webkit-text-stroke: 3px #000; paint-order: stroke fill; text-shadow: 0 6px 18px rgba(0,0,0,0.95); opacity:0 } .lu-cap span { display:inline-block; margin: 0 9px; }
  .lu-cap .num { color:#f2c14e }`; document.head.appendChild(st); };
// subtitles: the scene's words in chunks of up to 3 (breaking at punctuation); the word being said lights up
const LU_HOT = /^(orcas|38|seis|6|rescatados|agua|lucette|robertson|toka|maru|bengala|17|750|diez|tres|barco|sexto|ednamair|sed)$/i;
const luCaptions = (w: World, s: Scene, from = s.t0, to = s.t1) => {
  luBigLabel(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); if (!ws.length) return;
  const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); const len = cur.map((c) => c.w).join(' ').length; if (cur.length >= 3 || len >= 17 || /[,.?!]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t0 = ch[0].t0, t1 = ci + 1 < chunks.length ? chunks[ci + 1][0].t0 - 0.05 : Math.min(to, ch[ch.length - 1].t1 + 0.6);
    const e = luEl(w, '', ch.map((x) => { const clean = x.w.replace(/[¿?¡!,.]/g, ''), num = /\d/.test(clean); return `<span class="${num ? 'num' : ''}${LU_HOT.test(clean) ? ' num' : ''}">${x.w.replace(/^¿/, '¿')}</span>`; }).join(' ')); e.className = 'lu-cap';
    w.tl.fromTo(e, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, Math.max(from, t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const spans = e.querySelectorAll('span'); ch.forEach((x, k) => { const sp = spans[k] as HTMLElement; w.tl.fromTo(sp, { scale: 1 }, { scale: 1.12, duration: 0.08 }, x.t0); w.tl.to(sp, { scale: 1, duration: 0.12 }, Math.max(x.t0 + 0.09, x.t1)); }); });
};
const luK = (s: Scene, id: string, fb = s.t0) => ((s.keys || []).find((k: any) => k.id === id) as any)?.t ?? fb;
const luSc = (id: string) => (SCENES.scenes as Scene[]).find((x) => x.id === id)!;
const luE = (t: number, t0: number, d = 0.5) => p3Ramp(t, t0, t0 + d);
const luCam = (t: number, a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, u: number, fov = 38) => luLook(luMix(a, b, p3Smooth(u)), luMix(ta, tb, p3Smooth(u)), fov, t);
const luGray = (k: number) => (LU.st.grade.uniforms.uGray.value = k);
// a discreet counter chip: from a to b (integers) between t0 and t1, formatted by fmt
const luCounter = (w: World, t0: number, t1: number, a: number, b: number, fmt: (n: number) => string, top = 330, until = 0, size = 58, col = '#f2c14e') => {
  const e = luEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`, `<div style="font:900 ${size}px/1 ${LU_MONO};color:${col};background:rgba(10,8,6,0.72);border:3px solid ${col};border-radius:12px;padding:10px 26px">${fmt(a)}</div>`);
  const d = e.firstChild as HTMLElement, o = { n: a }; w.tl.fromTo(e, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t0 - 0.2);
  w.tl.fromTo(o, { n: a }, { n: b, duration: t1 - t0, ease: 'power1.in', onUpdate: () => { d.textContent = fmt(Math.round(o.n)); } }, t0); if (until) w.tl.to(e, { opacity: 0, duration: 0.25 }, until); };


// ---- shot helpers
const LU_R: Vec3 = [300, 0, 0];   // where the raft and the dinghy drift (away from Lucette)
const luDayChip = (w: World, at: number, txt: string, until = 0) => { const e = luEl(w, `position:absolute;left:0;top:300px;width:1080px;display:flex;justify-content:center;opacity:0`,
  `<div style="font:900 54px/1 ${LU_MONO};color:#f2c14e;background:rgba(6,10,16,0.72);border:3px solid #f2c14e;border-radius:12px;padding:10px 26px">${txt}</div>`); w.tl.fromTo(e, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.25 }, at); if (until) w.tl.to(e, { opacity: 0, duration: 0.25 }, until); };
// a slow-motion clock for the impact: the sea, the orcas and the splashes all use it
const luSlow = (t: number, at: number, k = 0.3) => t < at ? t : at + (t - at) * k;
const luRaftAt = (t: number, x = LU_R[0], z = LU_R[2], yaw = 0.3, sag = 0) => { luFloat(LU.raft, x, z, yaw, t, 2.3, 2.3); LU.raft.deflate(sag); };
const luEdAt = (t: number, x = LU_R[0] - 3.4, z = LU_R[2] + 1.2, yaw = 0.8) => luFloat(LU.ed, x, z, yaw, t, 2.75, 1.3);
const luTinsIn = (boat: THREE.Object3D, n = 7, x0 = -0.15, z0 = -0.15) => LU.tins.forEach((m: any, i: number) => { if (i >= n) return; m.visible = true; m.position.copy(new THREE.Vector3(...luW(boat, x0 + (i % 4) * 0.16, 0.0, z0 + Math.floor(i / 4) * 0.24))); m.quaternion.copy(boat.quaternion); });
const LU_SIT: LuPose = { sit: 1, aR: [0.3, 0.1, 1.2], aL: [0.3, 0.1, 1.2] };
const LU_SLUMP: LuPose = { sit: 1, aR: [0.1, 0.1, 0.3], aL: [0.1, 0.1, 0.3], head: [0.5, 0], lean: 0.35 };
const LU_LOOKOUT: LuPose = { sit: 1, aR: [0.3, 0.1, 1.2], aL: [1.2, 0.2, 1.6], head: [-0.15, 0] };

const LU_SHOTS = [
  // 1 — hook: Lucette alone on a darkening ocean; three fins cut toward her; the hit (slow motion, shake, spray); then the raft, tiny, in an immense sea
  { id: 'intro', html(w: World, s: Scene) { luCaptions(w, s);
      const b = luBox(w, 300, luPill('#f2c14e', '#141210', '38 DÍAS · 6 PERSONAS', 84) + luPill('#b3121c', '#ffffff', 'NINGUNA TIERRA A LA VISTA', 64));
      w.tl.fromTo(b, { scale: 1.2, opacity: 1, rotation: -4 }, { scale: 1, opacity: 1, rotation: -2, duration: 0.22, ease: 'back.out(1.8)' }, 0); w.tl.to(b, { opacity: 0, y: -30, duration: 0.3 }, luK(s, 'golpe') - 0.35);
      luFlash(w, luK(s, 'golpe'), 0.45); luTag(w, '38 DÍAS · 6 PERSONAS', luK(s, 'balsa') + 0.1, 1000, '#f2c14e', '#141210', 0, 70, -2); },
    fn(t: number, u: number, s: Scene) { const kg = luK(s, 'golpe'), kb = luK(s, 'balsa');
      if (t < kg - 0.35) { luSky('dusk'); luSea(0.9); luLucetteAt(t, 0, 0, 0.15, { heel: 0.16 }); const v = p3Clamp(t / (kg - 0.35));
        [0, 1, 2].forEach((i) => luOrcaAt(i, [2.6 + (1 - v) * (5 + i * 3) + i * 1.2, -0.35 + 0.08 * Math.sin(t * 3 + i), 3 + (1 - v) * (9 - i * 3) + i * 1.6], 2.4 + i * 0.25, t, 0.05));
        luLook([22 - 8 * v, 2.6 - 0.8 * v, 30 - 12 * v], [1.5, 3.2 - 1.6 * v, 2], 40, t); }
      else if (t < kb) { const tt = luSlow(t, kg, 0.35); P3_T.value = tt; luSky('dusk'); luSea(0.9); const hit = p3Clamp((t - kg) / 0.25);
        luLucetteAt(tt, 0, 0, 0.15, { heel: 0.16 - 0.14 * Math.sin(hit * Math.PI) }); (LU.crack.material as THREE.MeshStandardMaterial).opacity = hit;
        luOrcaAt(0, [2.6, -0.6 + 0.9 * Math.sin(hit * Math.PI), 3.0], 2.7, tt, 0.35); luOrcaAt(1, [-1.5, -1.0, 4.8], 2.9, tt, 0.1);
        luSplash(tt, [{ p: luW(LU.luc, 2.6, 0.2, 1.9), t0: kg, n: 220, pow: 6.5, up: 1.4 }, { p: luW(LU.luc, 1.0, 0.1, 2.2), t0: kg + 0.08, n: 120, pow: 4 }]);
        luLook([7.5, 0.9, 7.8], luW(LU.luc, 2.2, 0.4, 1.6), 46, t, 0, t < kg + 0.6 ? 0.12 * (1 - (t - kg) / 0.6) : 0); }
      else { luSky('dusk'); luSea(0.8); luRaftAt(t); luFamRaft(t); const v = p3Smooth(p3Clamp((t - kb) / (s.t1 - kb)));
        luLook([LU_R[0] + 3 + 30 * v, 6 + 55 * v, LU_R[2] + 5 + 35 * v], [LU_R[0], 0.4, LU_R[2]], 40 + 10 * v, t); } } },
  // 2 — only a raft, a small dinghy and water for ten days
  { id: 'q2', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'UNA BALSA', luK(s, 'balsa'), 1080, '#f4e6c4', '#141210', luK(s, 'lancha') - 0.1, 72, -2); luTag(w, 'UNA LANCHA', luK(s, 'lancha'), 1080, '#f4e6c4', '#141210', luK(s, 'diez') - 0.1, 72, 2);
      luTag(w, 'AGUA PARA 10 DÍAS', luK(s, 'diez'), 1080, '#2a6aa8', '#ffffff', 0, 72, -2); },
    fn(t: number, u: number, s: Scene) { luSky('calm'); luSea(0.55); luRaftAt(t); luFamRaft(t); luEdAt(t); const kl = luK(s, 'lancha'), kd = luK(s, 'diez');
      if (t < kl - 0.1) { const v = p3Clamp((t - s.t0) / (kl - s.t0)), a = 0.4 + v * 0.5; luLook([LU_R[0] + Math.cos(a) * 11, 3.6, LU_R[2] + Math.sin(a) * 11], [LU_R[0], 0.6, LU_R[2]], 40, t); }
      else if (t < kd - 0.1) { const E = LU.ed.position; luLook([E.x + 2.4, 1.4, E.z + 2.6], [E.x, 0.3, E.z], 40, t); }
      else { luTinsIn(LU.raft); const c = luW(LU.raft, 0.1, 0.1, 0.0); luLook([c[0] + 0.9, c[1] + 1.1, c[2] + 0.6], c, 44, t); } } },
  // 3 — this is not a movie: it happened to the Robertsons (the family on Lucette's deck)
  { id: 'real', html(w: World, s: Scene) { luCaptions(w, s); luStamp(w, 'HISTORIA REAL', luK(s, 'pelicula'), 1000, '#f2c14e', 96); luTag(w, 'FAMILIA ROBERTSON', luK(s, 'robertson'), 1140, '#f4e6c4', '#141210', 0, 66, -2); },
    fn(t: number, u: number, s: Scene) { luSky('calm'); luSea(0.4); luLucetteAt(t, 0, 0, 0.1, { heel: 0.06 }); luFamDeck(t); luGray(p3Clamp(1 - (t - luK(s, 'pelicula')) / 0.6) * 0.6);
      luCam(t, [-9, 3.2, 9], [-6, 3.6, 8], luW(LU.luc, -2.0, 1.4, 0), luW(LU.luc, -0.8, 1.6, 0), u, 38); } },
  // 4 — 15 June 1972: Lucette sails the Pacific (drone), then the chart: west of the Galápagos
  { id: 'viaje', html(w: World, s: Scene) { luCaptions(w, s); luCard(w, '15 JUNIO 1972', 'OCÉANO PACÍFICO', luK(s, 'fecha') - 0.1, 560, luK(s, 'lucette') - 0.3, 120); luTag(w, 'VELERO LUCETTE', luK(s, 'lucette'), 1080, '#f4e6c4', '#141210', luK(s, 'lucette') + 1.2, 70, -2);
      luTag(w, 'AL OESTE DE LAS GALÁPAGOS', luK(s, 'galapagos') - 0.4, 1080, '#f2c14e', '#141210', 0, 58, 2); },
    fn(t: number, u: number, s: Scene) { const kc = luK(s, 'lucette') + 1.3;
      if (t < kc) { luSky('calm'); luSea(0.45); luLucetteAt(t, 0, 0, 0.1); luFamDeck(t); const v = p3Clamp((t - s.t0) / (kc - s.t0));
        luLook([-30 + 22 * v, 24 - 14 * v, 22 - 6 * v], luW(LU.luc, 0, 3, 0), 40, t); }
      else { luSky('studio'); const v = p3Clamp((t - kc) / (s.t1 - kc)); LU.chartT.paint('0|b'); LU.chartSheet.visible = true; LU.chartSheet.position.set(...luCh(0, 0.96, 0)); LU.chartSheet.rotation.set(-Math.PI / 2, 0, 0); LU.chLight.intensity = 3;
        luLook(luCh(-0.1, 2.5 - 0.5 * v, 0.6 - 0.1 * v), luCh(-0.12, 0.95, 0.05), 40, t); } } },
  // 5 — aboard: Dougal, Lyn, Douglas, Neil, Sandy and Robin, each named as the camera passes
  { id: 'abordo', html(w: World, s: Scene) { luCaptions(w, s); const N: [string, string][] = [['dougal', 'DOUGAL · EL PADRE'], ['lyn', 'LYN · LA MADRE'], ['douglas', 'DOUGLAS · 18 AÑOS'], ['neil', 'NEIL · 12 AÑOS'], ['sandy', 'SANDY · 12 AÑOS'], ['robin', 'ROBIN · 22 AÑOS']];
      N.forEach(([k, txt], i) => luTag(w, txt, luK(s, k) - 0.05, 1080, '#f4e6c4', '#141210', i < 5 ? luK(s, N[i + 1][0]) - 0.1 : 0, 62, i % 2 ? 2 : -2)); },
    fn(t: number, u: number, s: Scene) { luSky('calm'); luSea(0.4); luLucetteAt(t, 0, 0, 0.1, { heel: 0.08 }); luFamDeck(t); LU.fam[0].position.add(new THREE.Vector3(0, 0, 0.95).applyQuaternion(LU.luc.quaternion));
      const ks = ['dougal', 'lyn', 'douglas', 'neil', 'sandy', 'robin'].map((k) => luK(s, k)), who = [0, 1, 2, 3, 4, 5]; let i = 0; while (i < 5 && t > ks[i + 1] - 0.35) i++;
      const a = luHead(LU.fam[who[i]]), b = luHead(LU.fam[who[Math.min(5, i + 1)]]), k = i < 5 ? p3Smooth(p3Clamp((t - (ks[i + 1] - 0.6)) / 0.5)) : 0, h = luMix(a, b, k);
      const sd = h[2] < -0.2 ? -1 : 1; luLook([h[0] - 2.0, h[1] + 1.1, h[2] + sd * 3.2], [h[0], h[1] - 0.2, h[2]], 38, t); } },
  // 6 — suddenly, three orcas hit the hull: fins close in under a gray sky; the impact in slow motion
  { id: 'orcas', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, '3 ORCAS', luK(s, 'orcas'), 1060, '#141210', '#f4e6c4', 0, 96, -3); luFlash(w, luK(s, 'golpe'), 0.4); },
    fn(t: number, u: number, s: Scene) { const kg = luK(s, 'golpe'), tt = luSlow(t, kg, 0.3); P3_T.value = tt; luSky('storm'); luSea(1.0); luRain(tt, [4, 0, 6], 0.4); const hit = p3Clamp((t - kg) / 0.3);
      luLucetteAt(tt, 0, 0, 0.15, { heel: 0.14 - 0.12 * Math.sin(hit * Math.PI) }); (LU.crack.material as THREE.MeshStandardMaterial).opacity = hit;
      if (t < kg) { const v = p3Clamp((t - s.t0) / (kg - s.t0)); [0, 1, 2].forEach((i) => luOrcaAt(i, [2.6 + (1 - v) * (6 + i * 3), -0.35 + 0.08 * Math.sin(t * 3 + i), 3 + (1 - v) * (10 - i * 4) + i * 1.5], 2.4 + i * 0.25, t, 0.05));
        luLook([10 - 2 * v, 0.6, 13 - 3 * v], [2.6, 0.2, 3.5], 42, t); }
      else { luOrcaAt(0, [2.6, -0.7 + 0.8 * Math.sin(hit * Math.PI), 2.9], 2.7, tt, 0.4); luOrcaAt(1, [3.8, -0.9, 5.2], 2.5, tt, 0.2); luOrcaAt(2, [0.5, -1.0, 5.6], 3.0, tt, 0.1);
        luSplash(tt, [{ p: luW(LU.luc, 2.6, 0.2, 1.9), t0: kg, n: 260, pow: 7, up: 1.5 }]); luLook([6.5, 0.7, 7.5], luW(LU.luc, 2.4, 0.3, 1.6), 44, t, 0, 0.14 * Math.max(0, 1 - (t - kg) / 0.8)); } } },
  // 7 — the boat fills with water (the cabin floods, the lamp swings); in minutes she goes down
  { id: 'agua', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'EN MINUTOS', luK(s, 'minutos') - 0.1, 1080, '#b3121c', '#ffffff', 0, 76, -2); },
    fn(t: number, u: number, s: Scene) { const kh = luK(s, 'hundio') - 0.4, ka = luK(s, 'agua');
      if (t < kh) { luSky('storm'); luSea(0.9); const v = p3Clamp((t - s.t0) / (kh - s.t0)); luLucetteAt(t, 0, 0, 0.15, { sink: 0.06 * v, heel: 0.2 });
        LU.inWater.visible = true; LU.inWater.position.y = -0.74 + 0.62 * p3Smooth(p3Clamp((t - ka + 1.2) / 3)); LU.cabLamp.intensity = 5 + Math.sin(t * 13) * 1.5;
        luSplash(t, [{ p: luW(LU.luc, 1.8, -0.5, 0.9), t0: s.t0, n: 60, pow: 2.5, up: 0.6 }, { p: luW(LU.luc, 1.8, -0.5, 0.9), t0: s.t0 + 1.0, n: 60, pow: 2.5, up: 0.6 }, { p: luW(LU.luc, 1.8, -0.5, 0.9), t0: s.t0 + 2.0, n: 60, pow: 2.5, up: 0.6 }]);
        luLook(luW(LU.luc, -2.8, 0.15 + 0.1 * Math.sin(t * 2), -0.5), luW(LU.luc, 1.6, -0.45, 0.6), 62, t, 0.08 * Math.sin(t * 1.3)); }
      else { luSky('storm'); luSea(0.9); luRain(t, [0, 0, 8], 0.5); const v = p3Clamp((t - kh) / (s.t1 - kh)); luLucetteAt(t, 0, 0, 0.15, { sink: 0.15 + 0.2 * v });
        luLook([-10 + 2 * v, 2.2, 15], [0, 0.5, 0], 40, t); } } },
  // 8 — six people abandon her for a life raft and a tiny fiberglass dinghy
  { id: 'abandonan', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, '6 PERSONAS', luK(s, 'seis'), 1060, '#f2c14e', '#141210', 0, 92, -2); },
    fn(t: number, u: number, s: Scene) { luSky('storm'); luSea(0.8); luRain(t, [0, 0, 6], 0.35); const v = p3Clamp(u); luLucetteAt(t, 0, 0, 0.15, { sink: 0.35 + 0.35 * v });
      luRaftAt(t, -2.5, 6.0, 0.2); luFamRaft(t, (i) => ({ ...LU_SIT, head: [0, i % 2 ? 0.6 : -0.4] })); luEdAt(t, 2.8, 7.2, 0.5); const kb = luK(s, 'balsa'), kl = luK(s, 'lancha');
      if (t < kb - 0.2) luLook([-12 + 3 * v, 3.2, 16], [0, 1.2, 3], 40, t);
      else if (t < kl - 0.2) { const R = LU.raft.position; luLook([R.x - 3.2, 1.6, R.z + 3.6], [R.x + 1.5, 0.8, R.z - 2], 42, t); }
      else { const E = LU.ed.position; luLook([E.x + 3.0, 1.3, E.z + 3.0], [E.x - 1.5, 0.8, E.z - 3.5], 42, t); } } },
  // 9 — they had lost their home at sea: under the water, Lucette goes down into the dark
  { id: 'hogar', html(w: World, s: Scene) { luCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { luSky('under'); luSea(0.6); luLucetteAt(t, 0, 0, 0.15, { sink: 0.8 }); LU.luc.position.y -= 3 + 3 * u; LU.luc.rotation.z += 0.1 * u;
      luRaftAt(t, -2.5, 6.0, 0.2); luBubbles(t, [0, -10, 0], 3.5, 10); luRays(t, [0, 0, 2]); luLook([12 - 2 * u, -6 - 2 * u, 12], [0, -9 - 3 * u, 0], 48, t); } },
  // 10 — no charts, no compass, no instruments: they sink past the camera
  { id: 'sinmapa', html(w: World, s: Scene) { luCaptions(w, s); luStamp(w, 'SIN MAPAS', luK(s, 'mapas'), 860, '#d9262f', 76); luStamp(w, 'SIN BRÚJULA', luK(s, 'brujula'), 990, '#d9262f', 76); luStamp(w, 'SIN INSTRUMENTOS', luK(s, 'instrumentos'), 1120, '#d9262f', 68); },
    fn(t: number, u: number, s: Scene) { luSky('under'); luSea(0.6); luBubbles(t, [0, -6, 0], 1.6, 6, 0.6); luRays(t, [0, 0, 0], 0.8);
      const drop = (k: number) => Math.max(0, t - k + 1.0) * 0.5; const km = luK(s, 'mapas'), kc = luK(s, 'brujula'), ki = luK(s, 'instrumentos');
      LU.chartSheet.visible = true; LU.chartT.paint('0|'); LU.chartSheet.scale.setScalar(0.55); LU.chartSheet.position.set(-0.45, -3.2 - drop(km), -0.4); LU.chartSheet.rotation.set(-1.1 + Math.sin(t) * 0.2, 0.4, Math.sin(t * 0.7) * 0.3);
      LU.compass.visible = true; LU.compass.position.set(0.45, -3.6 - drop(kc), 0.1); LU.compass.rotation.set(t * 0.4, t * 0.3, 0.5);
      LU.sextant.visible = true; LU.sextant.position.set(-0.1, -4.0 - drop(ki), 0.5); LU.sextant.rotation.set(0.3, t * 0.5, t * 0.2);
      luKey([0, -3.6 - u * 0.8, 0], 40, [0.5, 3, 1.5], 0.8, '#bfefff'); luLook([0.3, -3.1 - u * 0.9, 2.4], [0, -3.7 - u * 0.9, 0], 44, t); } },
  // 11 — food for three days, water for about ten: inside the raft, the tins on the floor
  { id: 'comida', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'COMIDA: 3 DÍAS', luK(s, 'tres') - 0.05, 960, '#c83a2a', '#ffffff', 0, 72, -2); luTag(w, 'AGUA: 10 DÍAS', luK(s, 'diez'), 1100, '#2a6aa8', '#ffffff', 0, 72, 2); },
    fn(t: number, u: number, s: Scene) { luSky('calm'); luSea(0.5); luRaftAt(t); luFamRaft(t, () => ({ ...LU_SIT, head: [0.45, 0] })); luTinsIn(LU.raft); LU.raft.canopy.visible = false;
      const c = luW(LU.raft, 0.08, 0.05, 0.05); luLook([c[0] + 0.3, c[1] + 2.9 - 0.5 * u, c[2] + 0.9], c, 44, t); } },
  // 12 — nobody knew they were missing: night falls, the camera rises away from the raft's little light
  { id: 'nadie', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'NADIE LOS BUSCABA', luK(s, 'nadie'), 1060, '#141210', '#f4e6c4', 0, 70, -2); luDayChip(w, s.t0 + 0.2, 'DÍA 1'); },
    fn(t: number, u: number, s: Scene) { luSky(u < 0.35 ? 'dusk' : 'night'); luSea(0.5); luRaftAt(t); luFamRaft(t, () => LU_SLUMP); luEdAt(t); const v = p3Smooth(u);
      luLook([LU_R[0] + 4 + 26 * v, 3 + 40 * v, LU_R[2] + 5 + 30 * v], [LU_R[0], 0.5, LU_R[2]], 40 + 6 * v, t); } },
  // 13 — day six: a ship on the horizon; they fire distress rockets
  { id: 'barco', html(w: World, s: Scene) { luCaptions(w, s); luDayChip(w, luK(s, 'sexto') - 0.1, 'DÍA 6'); luTag(w, '¡UN BARCO!', luK(s, 'barco'), 1060, '#f2c14e', '#141210', luK(s, 'senales') - 0.1, 84, -2); luTag(w, 'SEÑALES DE AUXILIO', luK(s, 'senales'), 1060, '#b3121c', '#ffffff', 0, 68, 2); },
    fn(t: number, u: number, s: Scene) { luSky('day'); luSea(0.55); luRaftAt(t); luFamRaft(t, (i) => i < 3 ? LU_LOOKOUT : LU_SIT); luEdAt(t); luFloat(LU.frt, LU_R[0] - 120 + (t - 60) * 3, LU_R[2] - 260, 0, t, 110, 17, { damp: 0.2 });
      const ks = luK(s, 'senales'); luRocket(t, luW(LU.raft, 0, 1.2, 0), ks);
      luLook([LU_R[0] + 2.8, 1.5, LU_R[2] + 3.6], t < ks ? [LU_R[0] - 100 + (t - 60) * 3, 6, LU_R[2] - 260] : [LU_R[0] - 8, 10 + (t - ks) * 6, LU_R[2] - 60], t < ks ? 28 : 46, t); } },
  // 14 — it passed close and kept going: their faces, the ship getting smaller
  { id: 'delargo', html(w: World, s: Scene) { luCaptions(w, s); luStamp(w, 'EL BARCO PASÓ DE LARGO', luK(s, 'largo'), 1040, '#d9262f', 64); },
    fn(t: number, u: number, s: Scene) { luSky('day'); luSea(0.55); luRaftAt(t); luFamRaft(t, (i) => i < 3 ? { ...LU_LOOKOUT, aL: [0.4, 0.1, 1] } : LU_SIT); luEdAt(t); luFloat(LU.frt, LU_R[0] - 120 + (t - 60) * 3, LU_R[2] - 260 - (t - s.t0) * 25, 0, t, 110, 17, { damp: 0.2 }); luGray(0.25 * u);
      const kl = luK(s, 'largo'); if (t < kl - 0.2) { const h = luHead(LU.fam[1]); luLook([h[0] - 0.6, h[1] + 0.05, h[2] - 1.4], h, 34, t); }
      else luLook([LU_R[0] + 2.2, 1.6, LU_R[2] + 3.2], [LU_R[0] - 80, 6, LU_R[2] - 330], 30 + 6 * p3Clamp((t - kl) / 3), t); } },
  // 15 — how do you keep hope when rescue passes before your eyes? Dougal at dusk, the empty horizon (quiet)
  { id: 'esperanza', html(w: World, s: Scene) { luCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { luSky('dusk'); luSea(0.5); luGray(0.3); luRaftAt(t); luFamRaft(t, (i) => i === 0 ? { ...LU_SIT, head: [-0.1, 0] } : LU_SLUMP); luEdAt(t);
      luLook([LU_R[0] + 2.5, 1.6, LU_R[2] + 5.5 - 0.8 * u], [LU_R[0] - 25, 1.5, LU_R[2] - 30], 50, t); } },
  // 16 — the raft started to deflate
  { id: 'desinfla', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'LA BALSA SE DESINFLA', luK(s, 'desinfla') - 0.1, 1060, '#b3121c', '#ffffff', 0, 64, -2); },
    fn(t: number, u: number, s: Scene) { luSky('day'); luSea(0.6); const sag = p3Smooth(p3Clamp((t - luK(s, 'desinfla') + 1.0) / 1.6)) * 0.75; luRaftAt(t, LU_R[0], LU_R[2], 0.3, sag); luFamRaft(t, () => LU_SLUMP); luEdAt(t);
      luBubbles(t, luW(LU.raft, 1.1, -0.1, 0.2), 0.15, 0.6, 0.4); luLook([LU_R[0] + 4.6, 1.2, LU_R[2] + 3.8], [LU_R[0] + 0.3, 0.45, LU_R[2]], 40, t); } },
  // 17 — day 17: all six crowd into the Ednamair, nine feet long
  { id: 'lancha', html(w: World, s: Scene) { luCaptions(w, s); luDayChip(w, luK(s, 'n17') - 0.1, 'DÍA 17'); luTag(w, 'LANCHA EDNAMAIR', luK(s, 'ednamair'), 1060, '#f4e6c4', '#141210', luK(s, 'pies') - 0.1, 66, -2); luTag(w, '2,7 METROS', luK(s, 'pies'), 1060, '#f2c14e', '#141210', 0, 84, 2); },
    fn(t: number, u: number, s: Scene) { luSky('harsh'); luSea(0.55); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t); const ke = luK(s, 'ednamair');
      if (t < ke - 0.2) { luRaftAt(t, LU_R[0] - 4, LU_R[2] - 2, 0.3, 0.9); const v = p3Clamp((t - s.t0) / (ke - s.t0)); luLook([LU_R[0] + 3 + 25 * v, 2 + 30 * v, LU_R[2] + 4 + 20 * v], [LU_R[0], 0.3, LU_R[2]], 40, t); }
      else { const v = p3Clamp((t - ke) / (s.t1 - ke)); luLook([LU_R[0] + 0.3, 6.5 - 1.5 * v, LU_R[2] + 0.6], [LU_R[0], 0, LU_R[2]], 40, t, 0.3); } } },
  // 18 — rain water, fish, food from the ocean
  { id: 'sobrevivir', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'AGUA DE LLUVIA', luK(s, 'lluvia') - 0.1, 1080, '#2a6aa8', '#ffffff', luK(s, 'pescaron') - 0.1, 68, -2); luTag(w, 'PESCA', luK(s, 'pescaron'), 1080, '#f2c14e', '#141210', 0, 76, 2); },
    fn(t: number, u: number, s: Scene) { const kp = luK(s, 'pescaron');
      if (t < kp - 0.15) { luSky('storm'); luSea(0.7); luRain(t, [LU_R[0], 0, LU_R[2]], 1, 14); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, (i) => i === 1 ? { sit: 1, aR: [1.6, 0.6, 0.4], aL: [1.6, 0.6, 0.4], head: [-0.4, 0] } : LU_SLUMP);
        LU.tarp.visible = true; const h = luHand(LU.fam[1]); LU.tarp.position.set(h[0], h[1] + 0.15, h[2]); LU.tarp.quaternion.copy(LU.ed.quaternion); LU.tarp.rotateX(-Math.PI / 2 + 0.3);
        LU.cup.visible = true; const cp = luW(LU.ed, -0.7, 0.0, 0.0); LU.cup.position.set(cp[0], cp[1] + 0.07, cp[2]); LU.cupW.visible = true; LU.cupW.position.set(cp[0], cp[1] + 0.02 + 0.1 * u, cp[2]);
        luLook([h[0] + 3.2, h[1] + 0.9, h[2] + 3.4], [h[0] - 0.3, h[1] - 0.4, h[2]], 42, t); }
      else { luSky('harsh'); luSea(0.5); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, (i) => i === 5 ? { sit: 1, aR: [2.2, 0.3, 0.6], aL: [1.4, 0.2, 0.8], lean: -0.2 } : LU_SIT); const h = luHand(LU.fam[5]);
        const v = p3Clamp((t - kp) / 1.2), fp: Vec3 = [h[0] + 0.3, h[1] - 1.6 + 1.5 * p3Smooth(v), h[2] + 0.8 * (1 - v)]; LU.fish[0].visible = true; LU.fish[0].position.set(...fp); LU.fish[0].rotation.set(0, t * 0.8, 1.3 + Math.sin(t * 14) * 0.3);
        LU.line.visible = true; LU.line.position.set(h[0], h[1], h[2]); LU.line.lookAt(new THREE.Vector3(...fp)); LU.line.rotateX(Math.PI / 2); LU.line.scale.set(1, Math.hypot(fp[0] - h[0], fp[1] - h[1], fp[2] - h[2]) / 6 * 2, 1);
        luSplash(t, [{ p: [fp[0], luWave(fp[0], fp[2], t), fp[2]], t0: kp + 0.3, n: 70, pow: 2.5 }]); luLook([h[0] + 2.0, h[1] + 0.2, h[2] + 2.0], [h[0] + 0.2, h[1] - 0.6, h[2] + 0.3], 42, t); } } },
  // 19 — the waves pounded the little boat
  { id: 'olas', html(w: World, s: Scene) { luCaptions(w, s); luFlash(w, luK(s, 'olas'), 0.3); },
    fn(t: number, u: number, s: Scene) { luSky('storm'); luSea(1.7); luRain(t, [LU_R[0], 0, LU_R[2]], 1, 16); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, () => ({ ...LU_SLUMP, head: [0.7, 0] }));
      const ko = luK(s, 'olas'), kg = luK(s, 'golpe'); luSplash(t, [{ p: luW(LU.ed, 1.3, 0.2, 0.5), t0: ko, n: 200, pow: 5, up: 1.2 }, { p: luW(LU.ed, -0.6, 0.2, 0.7), t0: kg, n: 200, pow: 5, up: 1.2 }]);
      const E = LU.ed.position; luLook([E.x + 4.5, Math.max(E.y + 1.0, luWave(E.x + 4.5, E.z + 4, t) + 0.8), E.z + 4], [E.x, E.y + 0.4, E.z], 44, t, 0.06 * Math.sin(t * 1.7), 0.03); } },
  // 20 — exhaustion and thirst: a white sun, slumped bodies, an empty can
  { id: 'sed', html(w: World, s: Scene) { luCaptions(w, s); luStamp(w, 'SIN AGUA', luK(s, 'sed') - 0.05, 1040, '#d9262f', 110); },
    fn(t: number, u: number, s: Scene) { luSky('harsh'); luSea(0.35); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, () => LU_SLUMP); const tin = LU.tins[3]; tin.visible = true; tin.position.copy(new THREE.Vector3(...luW(LU.ed, -0.1, -0.12, 0.05))); tin.quaternion.copy(LU.ed.quaternion); tin.rotateZ(1.5);
      const c = luW(LU.ed, -0.1, 0.2, 0); luLook([c[0] - 0.3, c[1] + 3.6 - 0.6 * u, c[2] + 1.8], c, 44, t); } },
  // 21 — every day a new fight: days fly by (sun, night, sun), the counter climbs
  { id: 'lucha', html(w: World, s: Scene) { luCaptions(w, s); luCounter(w, s.t0 + 0.2, s.t1 - 0.3, 18, 37, (n) => `DÍA ${n}`, 300, 0, 54); },
    fn(t: number, u: number, s: Scene) { const ph = luFr(u * 4.5); luSky(ph < 0.45 ? 'harsh' : ph < 0.6 ? 'dusk' : ph < 0.9 ? 'night' : 'dawn'); luSea(0.5); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, () => LU_SLUMP);
      luLook([LU_R[0] + 7, 5, LU_R[2] + 7], [LU_R[0], 0.3, LU_R[2]], 34, t); } },
  // 22 — and then came day 38: gold dawn
  { id: 'dia38', html(w: World, s: Scene) { luCaptions(w, s); luCard(w, 'DÍA 38', '', luK(s, 'n38') - 0.1, 600, 0, 210); },
    fn(t: number, u: number, s: Scene) { luSky('dawn'); luSea(0.4); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, (i) => i === 0 ? { sit: 1, aR: [0.3, 0.1, 1.2], head: [-0.2 * u, 0] } : LU_SLUMP);
      luLook([LU_R[0] - 9 + 4 * u, 1.2 + 0.6 * u, LU_R[2] - 3 + u], [LU_R[0], 0.6, LU_R[2]], 36, t); } },
  // 23 — Dougal saw a Japanese fishing boat, the Toka Maru II: his eyes, then the ship
  { id: 'toka', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'TOKA MARU II', luK(s, 'toka'), 1060, '#f2c14e', '#141210', 0, 90, -2); },
    fn(t: number, u: number, s: Scene) { luSky('dawn'); luSea(0.4); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, (i) => i === 0 ? { ...LU_LOOKOUT, sit: 1, head: [-0.1, 0.2] } : LU_SLUMP); const kb = luK(s, 'barco');
      luFloat(LU.tok, LU_R[0] - 60 + (t - s.t0) * 1.5, LU_R[2] - 200, 0.25, t, 36, 7.4, { damp: 0.5 });
      if (t < kb - 0.1) { const e = luEyes(LU.fam[0]); const v = p3Clamp((t - s.t0) / (kb - s.t0)); const d = 2.2 - 0.9 * p3Smooth(v); luLook([e[0] - d, e[1] + 0.15, e[2] - 0.4 * d], [e[0], e[1] - 0.05, e[2]], 30, t); }
      else { const T = LU.tok.position, v = p3Clamp((t - kb) / (s.t1 - kb)); luLook([LU_R[0] - 1.5, 1.3, LU_R[2] - 1.5], [T.x, 6, T.z], 24 - 6 * v, t); } } },
  // 24 — he lit a flare and held it as it burned, until the heat burned his hand
  { id: 'bengala', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'LA ÚLTIMA BENGALA', luK(s, 'bengala'), 1080, '#b3121c', '#ffffff', 0, 70, -2); },
    fn(t: number, u: number, s: Scene) { luSky('dawn'); luSea(0.4); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, () => LU_SLUMP); luSeat(LU.fam[0], LU.ed, 0.1, -0.05, 0.05, Math.PI / 2 + 0.6, { aR: [2.9, 0.15, 0.25], aL: [0.4, 0.2, 0.5], head: [-0.25, 0], t });
      luFloat(LU.tok, LU_R[0] - 55 + (t - s.t0) * 1.5, LU_R[2] - 190, 0.25, t, 36, 7.4, { damp: 0.5 }); const kb = luK(s, 'bengala'), kq = luK(s, 'quemo'); const h = luHand(LU.fam[0]); luFlareAt(t, h, kb);
      if (t < kq - 0.3) { const e = luHead(LU.fam[0]); luLook([e[0] + 1.6, e[1] + 0.2, e[2] + 1.5], [e[0], e[1] + 0.3, e[2]], 40, t); }
      else luLook([h[0] + 0.55, h[1] - 0.05, h[2] + 0.5], [h[0], h[1] - 0.08, h[2]], 40, t); } },
  // 25 — this time the signal was seen: from the fishing boat's bridge, red smoke on the sea; the crew points
  { id: 'vista', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, '¡LOS VIERON!', luK(s, 'vista') - 0.05, 1060, '#f2c14e', '#141210', 0, 96, -3); },
    fn(t: number, u: number, s: Scene) { luSky('dawn'); luSea(0.4); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, () => LU_SIT); luSeat(LU.fam[0], LU.ed, 0.1, -0.05, 0.05, Math.PI / 2 + 0.6, { aR: [2.9, 0.15, 0.25], t }); luFlareAt(t, luHand(LU.fam[0]), s.t0 - 3);
      const T: Vec3 = [LU_R[0] - 50 + (t - s.t0) * 1.5, 0, LU_R[2] - 180]; luFloat(LU.tok, T[0], T[2], 0.25, t, 36, 7.4, { damp: 0.5 });
      [0, 1].forEach((i) => luSeat(LU.crew[i], LU.tok, 10 + i * 1.2, LU.tok.G.top(0.78), 1.5 - i * 1.6, -0.6, { aR: i ? [0.2, 0, 0.3] : [1.5, 0.2, 0.1], t }));
      const c = luW(LU.tok, 8, 7.2, -0.5); luLook(c, [LU_R[0], 0.6, LU_R[2]], 28 - 6 * u, t); } },
  // 26 — the ship changed course (from above: the wake curves toward the dinghy)
  { id: 'rumbo', html(w: World, s: Scene) { luCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { luSky('dawn'); luSea(0.4); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, () => ({ ...LU_SIT, aR: [2.6, 0.3, 0.3] })); const yaw = 0.25 - 0.9 * p3Smooth(u);
      const T: Vec3 = [LU_R[0] - 40 + 10 * u, 0, LU_R[2] - 120 + 30 * u]; luFloat(LU.tok, T[0], T[2], yaw, t, 36, 7.4, { damp: 0.5 }); luSplash(t, [{ p: luW(LU.tok, 18, 0, 0), t0: s.t0, n: 120, pow: 2 }, { p: luW(LU.tok, 18, 0, 0), t0: s.t0 + 0.9, n: 120, pow: 2 }]);
      luLook([LU_R[0] + 25, 38 - 6 * u, LU_R[2] - 10], [p3Lerp(T[0], LU_R[0], 0.4), 0, p3Lerp(T[2], LU_R[2], 0.4)], 44, t); } },
  // 27 — a rope fell toward them
  { id: 'cuerda', html(w: World, s: Scene) { luCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { luSky('dawn'); luSea(0.35); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, (i) => i === 2 ? { sit: 1, aR: [2.4, 0.2, 0.3], aL: [2.2, 0.2, 0.3], head: [-0.4, 0] } : LU_SIT);
      luFloat(LU.tok, LU_R[0] - 4, LU_R[2] - 9.5, 0.1, t, 36, 7.4, { damp: 0.4 }); LU.crew.forEach((c: any, i: number) => luSeat(c, LU.tok, -2 + i * 1.6, LU.tok.G.top(0.45), 3.0, Math.PI / 2 + 0.3, { aR: i === 1 ? [2.2, 0.2, 0.4] : [0.4, 0, 0.3], t }));
      const a = luW(LU.tok, 0.6, LU.tok.G.top(0.45) + 1.6, 3.2), b = luHand(LU.fam[2]); luRope(a, b, 1.2 * (1 - u), p3Smooth(p3Clamp(u * 1.6)));
      luLook([LU_R[0] + 5, 2.0, LU_R[2] + 4.5], [LU_R[0] - 2, 2.2, LU_R[2] - 5], 46, t); } },
  // 28 — after five weeks adrift, all six were rescued: on the fishing boat's deck, warm light; the dinghy left behind
  { id: 'rescate', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'RESCATADOS', luK(s, 'rescatados'), 1040, '#1e9a4a', '#ffffff', 0, 104, -3); luFlash(w, luK(s, 'rescatados'), 0.3, '#ffe6b0'); },
    fn(t: number, u: number, s: Scene) { luSky('dawn'); luSea(0.35); luFloat(LU.tok, LU_R[0] - 4, LU_R[2] - 9.5, 0.1, t, 36, 7.4, { damp: 0.4 }); luEdAt(t, LU_R[0] + 1.5 * u, LU_R[2] + 1.0 * u, 0.3);
      LU.fam.forEach((p: any, i: number) => luSeat(p, LU.tok, -4 + i * 1.1, LU.tok.G.top(0.4), 2.2 - (i % 2) * 0.9, Math.PI / 2 - 0.2, { aR: [0.2, 0.1, 0.3], aL: i === 1 ? [1.2, 0.4, 1.4] : [0.2, 0.1, 0.3], t }));
      LU.crew.forEach((c: any, i: number) => luSeat(c, LU.tok, -5 + i * 2.2, LU.tok.G.top(0.4), 0.8, Math.PI / 2 + 0.6, { aR: [0.6, 0.2, 0.9], t }));
      const v = p3Smooth(u); const c = luW(LU.tok, -1.5, LU.tok.G.top(0.4) + 1.4, 2.0); luLook([c[0] + 3 + 16 * v, c[1] + 0.8 + 10 * v, c[2] + 6 + 22 * v], [c[0] + 2 * v, c[1] - 0.6 * v, c[2] + 3 * v], 42, t); } },
  // 29 — more than 750 miles on a raft and a dinghy: the drift line on the chart
  { id: 'millas', html(w: World, s: Scene) { luCaptions(w, s); luCounter(w, s.t0 + 0.4, luK(s, 'n750'), 0, 750, (n) => `${n} MILLAS`, 300, 0, 60); },
    fn(t: number, u: number, s: Scene) { luSky('studio'); const v = p3Clamp((t - s.t0 - 0.4) / (luK(s, 'n750') - s.t0 - 0.4)); LU.chartT.paint(`${(Math.round(v * 40) / 40).toFixed(3)}|s${v > 0.98 ? 'r' : ''}`);
      LU.chartSheet.visible = true; LU.chartSheet.position.set(...luCh(0, 0.96, 0)); LU.chartSheet.rotation.set(-Math.PI / 2, 0, 0); LU.chLight.intensity = 3; LU.dividers.visible = true; LU.dividers.position.set(...luCh(0.45, 0.97, 0.35)); LU.dividers.rotation.set(0, 0.6, 0);
      luLook(luCh(-0.1, 2.05 - 0.2 * u, 0.75), luCh(-0.12, 0.95, 0.02), 40, t); } },
  // 30 — they survived because they organized, shared the work and kept fighting when the first ship passed by
  { id: 'organizar', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, 'ORGANIZACIÓN', luK(s, 'organizaron') - 0.05, 1080, '#f4e6c4', '#141210', luK(s, 'tareas') - 0.1, 70, -2); luTag(w, 'TAREAS', luK(s, 'tareas'), 1080, '#f2c14e', '#141210', luK(s, 'primer') - 0.4, 76, 2); },
    fn(t: number, u: number, s: Scene) { const kp = luK(s, 'primer') - 0.3;
      if (t < kp) { luSky('calm'); luSea(0.45); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, (i) => [{ sit: 1, aR: [1.0, 0.2, 1.2], aL: [1.0, 0.2, 1.2] }, { sit: 1, aR: [0.9 + 0.5 * Math.sin(t * 4), 0.2, 1.0] }, { sit: 1, aR: [1.3, 0.3, 0.3], aL: [1.3, 0.3, 0.3] }, LU_SIT, LU_LOOKOUT, { sit: 1, aR: [2.0, 0.3, 0.6] }][i]);
        const v = p3Clamp((t - s.t0) / (kp - s.t0)), a = 0.5 + v * 1.6; luLook([LU_R[0] + Math.cos(a) * 3.6, 1.8, LU_R[2] + Math.sin(a) * 3.6], [LU_R[0], 0.5, LU_R[2]], 42, t); }
      else { luSky('day'); luSea(0.5); luGray(0.6); luRaftAt(t); luFamRaft(t, (i) => i < 3 ? LU_LOOKOUT : LU_SIT); luFloat(LU.frt, LU_R[0] - 90 + (t - kp) * 3, LU_R[2] - 260, 0, t, 110, 17, { damp: 0.2 });
        luLook([LU_R[0] + 2.2, 1.6, LU_R[2] + 3.2], [LU_R[0] - 90, 6, LU_R[2] - 260], 30, t); } } },
  // 31 — 38 days, six lives, an immense ocean: the empty dinghy left behind, the camera rising into the dusk
  { id: 'resumen', html(w: World, s: Scene) { luCaptions(w, s); luTag(w, '38 DÍAS', luK(s, 'd38'), 760, '#f2c14e', '#141210', 0, 96, -2); luTag(w, '6 VIDAS', luK(s, 'vidas'), 900, '#f4e6c4', '#141210', 0, 96, 2); luTag(w, 'UN OCÉANO INMENSO', luK(s, 'oceano') - 0.05, 1040, '#1a4a6a', '#ffffff', 0, 76, -2); },
    fn(t: number, u: number, s: Scene) { luSky('dusk'); luSea(0.5); luEdAt(t, LU_R[0], LU_R[2], 0.3 + 0.1 * u); const v = p3Smooth(u); luLook([LU_R[0] + 3 + 40 * v, 2 + 70 * v, LU_R[2] + 3 + 40 * v], [LU_R[0], 0, LU_R[2]], 40, t); } },
  // 32 — and now imagine: eye level with the sea, from the dinghy
  { id: 'imagina', html(w: World, s: Scene) { luCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { luSky('dusk'); luSea(0.55); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, () => LU_SLUMP); luLook(luW(LU.ed, -2.6, 1.8, 0.1), luW(LU.ed, 25, -1.2 + 1.5 * u, 3 * u), 50, t); } },
  // 33 — have you ever watched a ship pass without rescuing you? (the ship on the horizon, going away)
  { id: 'q1end', html(w: World, s: Scene) { luCaptions(w, s); },
    fn(t: number, u: number, s: Scene) { luSky('dusk'); luSea(0.55); luGray(0.35); luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, () => LU_LOOKOUT); const F: Vec3 = [LU_R[0] - 150 + (t - s.t0) * 4, 0, LU_R[2] - 300]; luFloat(LU.frt, F[0], F[2], 0, t, 110, 17, { damp: 0.2 });
      luLook([LU_R[0] + 3.5, 1.5, LU_R[2] + 3], [F[0], 7, F[2]], 26 - 4 * u, t); } },
  // 34 — would you have had the strength to keep signaling? The open ocean at dusk (like the opening); title; silence
  { id: 'final', html(w: World, s: Scene) { const last = WORDS[WORDS.length - 1].t1; luCaptions(w, s, s.t0, last + 0.4); luBlack(w, last + 0.15, last + 0.9, 0.55);
      const ttl = luEl(w, `position:absolute;left:0;top:640px;width:1080px;text-align:center;opacity:0;color:#f4e6c4`,
        `<div style="font:900 116px/1.02 ${LU_SERIF};letter-spacing:2px;text-shadow:0 8px 40px rgba(0,0,0,1)">38 DÍAS<br>A LA DERIVA</div><div style="width:420px;height:4px;background:#f2c14e;margin:34px auto"></div><div style="font:800 50px/1.3 ${LU_FONT};color:#f2c14e;text-shadow:0 4px 20px rgba(0,0,0,1)">SEIS PERSONAS.<br>UNA MISMA ESPERANZA.</div><div style="font:700 28px/1.3 ${LU_FONT};color:#c9bfa8;margin-top:30px;letter-spacing:4px">RECREACIÓN · HISTORIA REAL · 1972</div>`);
      w.tl.fromTo(ttl, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, last + 0.35); },
    fn(t: number, u: number, s: Scene) { luSky('dusk'); luSea(0.8); const last = WORDS[WORDS.length - 1].t1;
      if (t < last) { luEdAt(t, LU_R[0], LU_R[2], 0.3); luFamEd(t, (i) => i === 0 ? { ...LU_LOOKOUT, aR: [2.4, 0.2, 0.4] } : LU_SLUMP); const h = luHead(LU.fam[0]); const v = p3Clamp((t - s.t0) / (last - s.t0));
        luLook([h[0] + 2.2 + 3 * v, h[1] + 0.4 + 1.2 * v, h[2] + 2.0 + 3 * v], [h[0] - 1, h[1], h[2] - 1], 40, t); }
      else { const v = p3Clamp((t - last) / (s.t1 - last)); luLook([16 - 2 * v, 1.6, 20 - 2 * v], [0, 2.6, 0], 40, t); } } },
];
luShots(LU_SHOTS as any[], (t, u, shot: any, s) => { luRest(t); LU.raft.canopy.visible = true; shot.fn(t, u, s); });
