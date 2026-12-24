// Scenes of «El lago que desapareció»: each one only assembles the world (world3d.ts).
const lgW = (i: number) => WORDS[i].t0;
const lgStyle = () => { if (document.getElementById('lg-style')) return; const st = document.createElement('style'); st.id = 'lg-style';
  st.textContent = `.label, .title { display: none !important; }
  .lg-c { position:absolute; left:60px; width:960px; top:1080px; text-align:center; font:700 84px/1.1 Fredoka, sans-serif; color:#fff; -webkit-text-stroke:12px #1a1c26; paint-order:stroke fill; text-shadow:0 6px 0 #1a1c26, 0 12px 24px rgba(0,0,0,0.35); }
  .lg-c span { display:inline-block; margin:0 12px; } .lg-c span.on { color:#ffd21f; }
  .lg-l { position:absolute; left:0; width:1080px; text-align:center; font:400 128px/1 'Lilita One', Fredoka, sans-serif; color:#ffd21f; -webkit-text-stroke:15px #14234a; paint-order:stroke fill; text-shadow:0 9px 0 #14234a, 0 16px 30px rgba(0,0,0,0.3); }`; document.head.appendChild(st); };
const lgCaps = (w: World, from: number, to: number) => { lgStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); if (cur.length >= 3 || cur.map((c) => c.w).join(' ').length >= 15 || /[,.?!:…]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t1 = ci + 1 < chunks.length ? Math.min(chunks[ci + 1][0].t0 - 0.02, ch[ch.length - 1].t1 + 0.7) : Math.min(to, ch[ch.length - 1].t1 + 0.7);
    const e = document.createElement('div'); e.className = 'lg-c'; e.innerHTML = ch.map((x) => `<span>${x.w}</span>`).join(''); w.titles.appendChild(e);
    w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.12, ease: 'back.out(2)' }, Math.max(from, ch[0].t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const sp = e.querySelectorAll('span'); ch.forEach((x, k) => { w.tl.set(sp[k], { className: 'on' }, x.t0); if (k + 1 < ch.length) w.tl.set(sp[k], { className: '' }, ch[k + 1].t0); }); }); };
// a yellow sign that pops in (at 0 it is already there: the hook must be readable in the first frame)
const lgSignT = (w: World, txt: string, at: number, until: number, size = 128, top = 300) => { lgStyle(); const e = document.createElement('div'); e.className = 'lg-l'; e.style.cssText = `top:${top}px; font-size:${size}px`; e.textContent = txt; w.titles.appendChild(e);
  if (at <= 0) w.tl.fromTo(e, { opacity: 1, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 0);
  else { w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' }, at); }
  w.tl.to(e, { opacity: 0, scale: 0.85, duration: 0.12 }, until); };

// ---- camera: a list of cuts; each lasts until the next one
interface LgCut { at: number; a?: Vec3; b?: Vec3; ta: Vec3; tb?: Vec3; fov?: number; fov2?: number; roll?: number; ease?: 's' | 'o' | 'l'; whip?: number; hit?: number; orb?: [Vec3, number, number, number, number, number] }   // orb: center, radius, y0, y1, angle0, angle1
const lgCuts = (t: number, s: Scene, cuts: LgCut[]) => { let i = 0; while (i + 1 < cuts.length && t >= cuts[i + 1].at) i++;
  const c = cuts[i], end = i + 1 < cuts.length ? cuts[i + 1].at : s.t1, d = t - c.at, u = p3Clamp(d / Math.max(0.1, end - c.at));
  const k = c.ease === 'l' ? u : c.ease === 'o' ? 0.85 * (1 - Math.pow(1 - p3Clamp(d / 0.4), 3)) + 0.15 * u : p3Smooth(u);
  const pos: Vec3 = c.orb ? [c.orb[0][0] + Math.sin(p3Lerp(c.orb[4], c.orb[5], k)) * c.orb[1], p3Lerp(c.orb[2], c.orb[3], k), c.orb[0][2] + Math.cos(p3Lerp(c.orb[4], c.orb[5], k)) * c.orb[1]] : lgMix(c.a!, c.b || c.a!, k);
  const tg = lgMix(c.ta, c.tb || c.ta, k);
  if (c.whip) { const q = c.whip * Math.pow(1 - p3Clamp(d / 0.28), 3), dx = tg[0] - pos[0], dz = tg[2] - pos[2]; tg[0] += -dz * q; tg[2] += dx * q; }
  const sh = c.hit ? 0.09 * Math.max(0, 1 - Math.max(0, t - c.hit) / 0.35) * (t >= c.hit ? 1 : 0) : 0;
  lgLook(pos, tg, p3Lerp(c.fov || 44, c.fov2 || c.fov || 44, k), t, c.roll || 0, sh); return i; };


// a big number that changes at once
const lgCounter = (w: World, at: (k: number) => number, n: number, until: number) => { lgStyle(); for (let k = 1; k <= n; k++) { const e = document.createElement('div'); e.className = 'lg-l'; e.style.cssText = 'top:240px; font-size:240px'; e.textContent = String(k); w.titles.appendChild(e); w.tl.set(e, { opacity: 0 }, 0); w.tl.set(e, { opacity: 1 }, at(k)); w.tl.fromTo(e, { scale: 1.35 }, { scale: 1, duration: 0.11 }, at(k)); w.tl.set(e, { opacity: 0 }, k < n ? at(k + 1) : until); } };
// ---- small pieces of action
const lgFocus = (p: Vec3, key = 12, rim = 0.5) => { LG.focus = p; LG.keyK = key; LG.rimK = rim; };
const lgBoatAt = (t: number, x: number, z: number, ry: number, look = 0) => { lgFloat(LG.skiff, x, z, ry, t); const c = Math.cos(ry), q = Math.sin(ry), y = LG.skiff.position.y; const P = (a: number, b: number): Vec3 => [x + a * c + b * q, y + 0.16, z - a * q + b * c]; lgSitAt(LG.fish, P(0, -1.35), ry); lgSitAt(LG.kid, P(0, 0.35), ry, 0.8); for (const m of [LG.fish, LG.kid]) { m.armR.rotation.x = -1.1; m.armL.rotation.x = -1.1; m.head.rotation.y = look; } lgFocus([x, y + 1.1, z], 9, 0.5); };
const lgWhirl = (d: number, r: number, sp = 1) => { lgU.d.value = d; lgU.r.value = r; lgU.sp.value = sp; };
const lgSpray = (t: number, c: Vec3, R: number, n = 160, H = 2.4, v = 1.5) => { LG.dropS.visible = true; for (let i = 0; i < 160; i++) { if (i >= n) { LG.dropS.hide(i); continue; } const f = lgFr(t * v + i * 0.618034), a = i * 2.39996, q = R * (0.5 + 0.7 * f); LG.dropS.put(i, c[0] + Math.cos(a) * q, c[1] + H * 4 * f * (1 - f) * (0.4 + lgFr(i * 0.37)), c[2] + Math.sin(a) * q, 0.5 + lgFr(i * 0.7)); } LG.dropS.done(); };
const lgFoamRing = (t: number, c: Vec3, R: number, k = 1) => { LG.foam.visible = k > 0.01; for (let i = 0; i < 260; i++) { const a = i * 2.39996 + t * 0.6, q = R * (0.75 + 0.5 * lgFr(i * 0.618)), z = 0.15 * k * (0.5 + lgFr(i * 0.37)); LG.foam.put(i, c[0] + Math.cos(a) * q, c[1] + 0.1 * Math.sin(t * 5 + i), c[2] + Math.sin(a) * q, z * 1.6, z * 0.6, z * 1.6, i, i * 2, 0); } LG.foam.done(); };
const lgLift = (t: number, y: number) => { LG.cage.visible = true; LG.cage.position.set(...lgMx(8.6, y, -9.5)); LG.cage.rotation.y = -0.5; };
const lgRock = (t: number) => { LG.rocks.visible = true; for (let i = 0; i < 60; i++) { const f = lgFr(t * 0.12 + i / 60), z = 10 - f * 58; LG.rocks.put(i, LG_MINE[0] - 7.75 + (lgFr(i * 0.618) - 0.5) * 0.9, 2.05 + f * 4.0, LG_MINE[2] + z, 0.7 + lgFr(i * 0.37) * 0.7, undefined, undefined, i, i * 2, 0); } LG.rocks.done(); };
const lgWork = (t: number, n = 8) => LG.miners.slice(0, n).forEach((m: any, i: number) => { const x = -4.6 + (i % 4) * 2.9, z = 3 - Math.floor(i / 4) * 5.5 - (i % 2) * 1.6; lgManAt(t, lgMx(x, 0, z), i * 1.7, 0, m); m.armR.rotation.x = -1.4 - 0.8 * Math.sin(t * 7 + i * 1.3); m.armL.rotation.x = -1.0 - 0.5 * Math.sin(t * 7 + i * 1.3); m.body.rotation.x = 0.15 + 0.1 * Math.sin(t * 7 + i * 1.3); });
const lgMine = (p = 1) => { lgLight('mine', 45, 210); lgPower(p); };
const lgRun = (t: number, t0: number, v = 5.2, n = 12) => LG.miners.slice(0, n).forEach((m: any, i: number) => { const q = (t - t0) * v; const x0 = -5 + (i % 4) * 2.4, z0 = -34 + (i % 3) * 3 + Math.floor(i / 4) * 5, k = p3Clamp(q / 34); lgManAt(t + i * 0.17, lgMx(p3Lerp(x0, 6.5, k * k), 0, p3Lerp(z0, -8, k)), 0.15 + 0.5 * k, 0, m, 1); });

lgShots([
  { id: 'gancho', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgSignT(w, '¿Y EL LAGO?', 0, 2.9, 150); },
    fn(t: number, u: number, s: Scene) { lgLight('dawn', 50, 520); const p = p3Ramp(t, 3.7, 5.2), x = 20 - 9 * p, z = 60 - 22 * p; const i = lgCuts(t, s, [
        { at: 0, a: [26.4, 2.4, 66], b: [24.2, 2.0, 65.2], ta: [20, 1.35, 60], tb: [20, 1.3, 60.2], fov: 50 },
        { at: 2.2, a: [38, 1.4, 84], b: [23, 6, 78], ta: [20, 1.2, 60], tb: [20, 1.2, 58], fov: 52, ease: 'l' },
        { at: 3.65, a: [17.6, 0.8, 66.4], b: [16.0, 0.9, 62.0], ta: [20.6, 0.5, 60], tb: [13, 0.6, 46], fov: 52, ease: 'o', roll: 0.09 },
        { at: 4.72, a: [-9, 1.2, 152], b: [-7.5, 0.1, 146], ta: [-20, 0.8, 146], tb: [-20, -0.8, 146], fov: 54 }]);
      if (i < 3) { lgBoatAt(t, x, z, 2.6 + 0.6 * p, i === 2 ? 0.7 : 0.2 * Math.sin(t)); lgMistAt(t, [10, 0, 20], 105, 0.55, 40, 46, 3); if (i === 2) { lgWhirl(5 * p, 12); lgFoamRing(t, [x, 0.0, z], 3.2, p); } } else { lgU.lv.value = -3.4 * p3Clamp((t - 4.8) / 1.5); lgSpray(t, [-20, lgU.lv.value, 146], 3, 60, 0.6); lgMistAt(t, [-20, 0, 120], 60, 0.4, 26, 24, 2); } } },

  { id: 'remolino', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgSignT(w, 'SIN TORMENTA', 6.95, 8.0, 130); lgSignT(w, 'SIN TERREMOTO', 8.2, 9.2, 122); },
    fn(t: number, u: number, s: Scene) { lgLight('dawn', 60, 620); const o = p3Ramp(t, 10.75, 12.2); lgWhirl(2 * p3Ramp(t, 9.3, 10.6) + 17 * o, 9 + 12 * o); const i = lgCuts(t, s, [
        { at: s.t0, a: [8, 0.9, 52], b: [9.2, 1.1, 50.5], ta: [12, 3.2, 44], tb: [13, 7.5, 40], fov: 56, roll: -0.05 },
        { at: 8.0, a: [-84, 5, -96], b: [-98, 4, -90], ta: [-120, 6, -126], fov: 54, ease: 'l' },
        { at: 9.2, a: [30, 1.6, 86], b: [8, 5.5, 34], ta: [0, 0.4, 0], fov: 56, ease: 's' },
        { at: 10.75, a: [3, 30, 26], b: [6, 58, 40], ta: [0, -2, 0], fov: 54, ease: 'o', hit: 11.0, roll: 0.12 }]);
      if (i === 0) { lgBoatAt(t, 11.5, 45, 3.0); LG.fish.head.rotation.x = LG.kid.head.rotation.x = -0.5; } if (i >= 2) lgFoamRing(t, [0, lgSurf(16, 0) + 0.2, 0], 17 * (0.4 + 0.6 * o), 0.6 + o); if (i !== 3) lgMistAt(t, [0, 0, 0], 120, 0.4, 40, 40, 3); if (i === 3) lgSpray(t, [0, lgSurf(8, 0), 0], 10, 160, 3); } },

  { id: 'torre', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgSignT(w, 'MINUTOS ANTES', 12.6, 13.95, 124); lgSignT(w, '¡ATASCADO!', 17.12, 18.0, 140); },
    fn(t: number, u: number, s: Scene) { lgLight('dawn', 60, 700); const tl = 0.3 * Math.pow(p3Clamp((t - 18.3) / 1.7), 2), stuck = t > 17.1 && t < 18.05 ? 1 : 0; const i = lgCuts(t, s, [
        { at: s.t0, orb: [[0, 0, 0], 62, 4, 16, 0.75, 0.15], ta: [0, 19, 0], fov: 54 },
        { at: 14.65, a: lgCx(20, -1.2, 30), b: lgCx(15, -8, 27), ta: lgCx(5, 0, 0), tb: lgCx(5, -13, 0), fov: 58 },
        { at: 16.35, a: [6.4, 7.6, 9.5], b: [3.8, 7.2, 7.2], ta: [0, 7.4, 0], fov: 52, ease: 'o', hit: 17.15 },
        { at: 18.0, a: [28, 1.5, 36], b: [20, 2.4, 40], ta: [0, 14, 0], tb: [-5, 21, 0], fov: 62 },
        { at: 19.95, a: [15.5, 6.6, 6.5], b: [17.5, 7.6, 9.5], ta: [2, 6.4, 3], tb: [9, 6.0, 5], fov: 58, roll: 0.17 },
        { at: 21.2, a: [33, 3.2, 22], b: [40, 4.2, 26], ta: [20, 3.2, 6], fov: 52, ease: 'o' }]);
      if (i === 1) { lgLight('day'); const y = 3 + 20 * p3Clamp((t - 14.7) / 1.6); LG.drill.scale.y = y; LG.bit.position.set(LG_CUT[0] + 6, -y, 0.7); LG.bit.rotation.y = t * 9; return; }
      LG.rig.visible = true; LG.rig.position.set(0, i >= 3 ? -5 * tl : 0, 0); LG.rig.rotation.z = i >= 4 ? 0 : tl; LG.rig.rotation.x = -tl * 0.3 + stuck * 0.004 * Math.sin(t * 60); lgFloat(LG.tug, 24, 5, 0.1, t, 0.2); lgFloat(LG.barges[0], -26, 4, 0.1, t); lgFloat(LG.barges[1], -39, -6, 0.3, t); if (i === 3) { lgWhirl(3 * p3Ramp(t, 18.5, 20), 12); lgFoamRing(t, [0, 0, 0], 15, 1); lgSpray(t, [0, 0, 0], 15, 160, 3); }
      if (i === 2) { [[1.5, 1.5, -2.3], [-1.6, 1.4, 2.4], [0.3, -2.0, 0.1]].forEach(([x, z, ry], k) => { lgManAt(t, [x, 5.3, z], ry, 0, LG.crew[k]); LG.crew[k].armR.rotation.x = -1.4 + 0.1 * stuck * Math.sin(t * 50); LG.crew[k].armL.rotation.x = -1.4; LG.crew[k].body.rotation.x = 0.2; }); lgFocus([0, 6.8, 0], 14, 0.6); lgSpray(t, [0, 5.4, 0], 0.7, stuck * 90, 1.6, 3); }
      if (i === 4) { LG.crew.forEach((m: any, k: number) => { const q = (t - 19.95) * 6.4 - k * 1.25; lgManAt(t + k * 0.2, [p3Clamp(q - 1, -9, 11.4), 5.3, 3.4 + (k % 3) * 1.3], Math.PI / 2, 0, m, 1); }); lgFocus([6, 6.5, 4.5], 14, 0.6); }
      if (i === 5) { LG.crew.forEach((m: any, k: number) => { const q = p3Clamp((t - 21.2 - k * 0.12) / 0.6), T = LG.tug.position; lgManAt(t, [p3Lerp(12.4, T.x - 1.4 + (k % 3) * 1.3, q), p3Lerp(5.3, T.y + 1.0, q * q) + 1.4 * Math.sin(q * Math.PI), p3Lerp(3 + k * 0.7, T.z - 5 + k * 1.1, q)], Math.PI / 2, 0, m, q < 1 ? 1 : 0); }); lgFocus([19, 3, 5], 14, 0.6); LG.rig.rotation.z = 0; } } },

  { id: 'mina', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgSignT(w, '¿PETRÓLEO?', 23.9, 25.3, 140); lgSignT(w, 'UNA MINA DE SAL', 26.6, 27.85, 112); lgSignT(w, '+50 PERSONAS', 29.2, 30.35, 130); },
    fn(t: number, u: number, s: Scene) { const y = 25 + 23 * p3Clamp((t - 23.6) / 2.6); LG.drill.scale.y = y; LG.bit.position.set(LG_CUT[0] + 6, -y, 0.7); LG.bit.rotation.y = t * 9; const i = lgCuts(t, s, [
        { at: s.t0, a: lgCx(16, -3, 24), b: lgCx(12, -21, 22), ta: lgCx(6, -4, 0), tb: lgCx(5, -20, 0), fov: 56 },
        { at: 25.35, a: lgCx(12, -27, 26), b: lgCx(20, -44, 96), ta: lgCx(6, -28, 0), tb: lgCx(0, -50, 0), fov: 56, hit: 26.65 },
        { at: 27.9, a: lgMx(-3.4, 5.4, 19), b: lgMx(-1.0, 2.6, 13), ta: lgMx(1, 5.5, -24), tb: lgMx(0.6, 3.6, -20), fov: 60 },
        { at: 29.05, orb: [lgMx(-0.6, 0, 0), 9.5, 2.0, 3.2, 0.6, -0.35], ta: lgMx(-0.6, 1.6, -1), fov: 54 },
        { at: 30.35, a: lgMx(-3.4, 1.9, 9.6), b: lgMx(-4.2, 2.1, 7.0), ta: lgMx(-6.6, 1.8, 0), fov: 52, ease: 'o' }]);
      if (i < 2) { lgLight('day'); return; } lgMine(1); LG.truck.visible = true; LG.truck.position.set(...lgMx(2.4, 0, -30 + (t - 27.9) * 5.5)); lgWork(t, 12); lgRock(t); lgFocus(lgMx(-0.5, 1.4, 0), 6, 0.45); } },

  { id: 'agujero', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgSignT(w, '36 CM', 33.0, 34.1, 170); },
    fn(t: number, u: number, s: Scene) { const g = 0.62 + 0.25 * p3Ramp(t, 35.6, 37.2) + 1.2 * p3Spring(t, 38.12, 120, 14) + 2.4 * p3Spring(t, 39.2, 120, 14) + 5.5 * p3Spring(t, 40.28, 110, 15); const i = lgCuts(t, s, [
        { at: s.t0, a: lgMx(4.5, 0.7, 7), b: lgMx(2.6, 1.6, 8.6), ta: lgMx(0, 9, -6), tb: lgMx(0, 6, -6), fov: 62, hit: 32.1 },
        { at: 32.85, a: lgHx(1.4, 5.2, 5.2), b: lgHx(1.0, 5.6, 3.4), ta: lgHx(1.0, 0, 0.2), fov: 62 },
        { at: 35.15, a: lgHx(2.3, 1.0, 2.0), b: lgHx(1.3, 0.8, 2.2), ta: lgHx(0.2, 0, 0), fov: 50, ease: 'o', roll: 0.08 },
        { at: 37.4, a: lgHx(2.6, 4.6, 4.8), b: lgHx(2.2, 6.4, 6.0), ta: lgHx(0.4, 0, 0), fov: 52, hit: 38.15 },
        { at: 39.1, a: lgHx(-4.5, 7.5, 7), b: lgHx(-3.6, 9.5, 8), ta: lgHx(0, 0, 0), fov: 54, ease: 'o', hit: 39.24, roll: -0.08 },
        { at: 40.2, a: lgHx(3, 14, 12), b: lgHx(5, 24, 18), ta: lgHx(0, 0, 0), fov: 58, ease: 'o', hit: 40.32, roll: 0.1 }]);
      if (i === 0) { lgMine(0.8); LG.jet.visible = true; const k = p3Clamp((t - 31.9) / 0.35); LG.jet.scale.set(0.55 + 0.1 * Math.sin(t * 20), k, 0.55); LG.jet.position.set(...lgMx(0, 17 - 8.5 * k, -6)); if (k >= 1) lgSpray(t, lgMx(0, 0.1, -6), 2.6, 160, 2.6, 2); LG.miners.slice(0, 4).forEach((m: any, q: number) => { lgManAt(t, lgMx([-5, 4.6, 6, -3.4][q], 0, [-4, -7, -2, -10][q]), [1.6, -1.5, -2.2, 0.8][q], 0, m); m.head.rotation.x = -0.6; m.armR.rotation.x = -2.2 * p3Ramp(t, 32.1, 32.4); }); lgFocus(lgMx(0, 2, -5), 8, 0.5); return; }
      lgLight('day', 60, 700); LG.hU.value = g; LG.hTube.scale.set(g * 1.12, 1, g * 1.12); LG.pizza.visible = t < 39.75; const pk = p3Ramp(t, 34.0, 34.4), f = Math.max(0, t - 39.05); LG.pizza.position.set(...lgHx(p3Lerp(7, 1.95, pk) - f * 2.6, 0.08 + (f > 0.25 ? -16 * (f - 0.25) ** 2 : 0), 0.35)); LG.pizza.rotation.set(0, t * 0.3, f * 2.4); LG.crumbs.visible = i >= 2; if (i >= 2) { for (let k = 0; k < 70; k++) { const q = lgFr(t * 0.9 + k * 0.618034), a = k * 2.39996, R = g * (1.12 - 0.45 * q); LG.crumbs.put(k, LG_HOLE[0] + Math.cos(a + q) * R, -9 * q * q + 0.05, Math.sin(a + q) * R, (0.35 + 0.5 * lgFr(k * 0.37)) * (0.35 + g * 0.16), undefined, undefined, t * 4 + k, k, 0); } LG.crumbs.done(); } } },

  { id: 'traga', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgCounter(w, (k) => 44.86 + (k - 1) * 0.13, 11, 46.35); },
    fn(t: number, u: number, s: Scene) { lgLight('storm', 70, 620); lgWhirl(22, 24, 1.6); const i = lgCuts(t, s, [
        { at: s.t0, a: [44, 15, 56], b: [30, 24, 58], ta: [6, 9, -6], tb: [2, 0, 0], fov: 58, hit: 42.7 },
        { at: 43.2, a: [38, 7, 22], b: [24, 9, 30], ta: [18, 1, 4], tb: [2, -7, 0], fov: 56, roll: -0.1 },
        { at: 44.7, a: [10, 92, 62], b: [-10, 74, 50], ta: [0, -4, 0], fov: 58, ease: 'l', roll: 0.14 },
        { at: 46.35, a: [50, 3.4, 66], b: [58, 5, 60], ta: [84, 7, 98], tb: [82, 3, 96], fov: 60, hit: 46.6 },
        { at: 47.5, a: [120, 34, 60], b: [92, 52, 84], ta: [20, 0, 0], fov: 58 }]);
      lgFoamRing(t, [0, lgSurf(22, 0) + 0.3, 0], 24, 2.2); lgSpray(t, [0, lgSurf(9, 0), 0], 12, 160, 7);
      if (i === 0) { const k = p3Clamp((t - 41.2) / 1.9); LG.rig.visible = true; LG.rig.position.set(p3Lerp(14, 2, k), -2 - 52 * k * k * k, p3Lerp(-14, -2, k)); LG.rig.rotation.set(-0.25 * k, 0.8 * k, 0.3 + 0.55 * k); lgSwallow(LG.tug, 0.12, 0.6, 46, 0.5, t, 0.2); for (let b = 0; b < 5; b++) lgSwallow(LG.barges[b], 0.02 * b, 2 + b * 0.9, 60 + b * 5, 0.5, t); }
      if (i === 1) { lgSwallow(LG.tug, 0.35 + 0.65 * (t - 43.2) / 1.45, 0.4, 40, 0.45, t, 0.2); for (let b = 0; b < 5; b++) lgSwallow(LG.barges[b], 0.05 + 0.02 * b, 2.6 + b * 0.8, 62 + b * 5, 0.5, t); }
      if (i === 2) LG.barges.forEach((b: any, k: number) => lgSwallow(b, p3Clamp((t - 43.75 - k * 0.13) / 1.25), k * 0.571 + (t - 44.7) * 0.0, 62, 0.42, t));
      if (i >= 3) { lgU.lv.value = -1.4; LG.fallT.forEach((g: any, k: number) => { const a = 0.86 + k * 0.05, R = lgShore(a) - 1 + (k % 2) * 4, q = p3Clamp((t - 46.3 - k * 0.17) / 0.8), sl = Math.max(0, t - 46.9 - k * 0.17) * 9; g.visible = true; g.position.set(Math.cos(a) * (R - sl), p3Lerp(1, 0.4, q * q) - Math.max(0, sl - 6) * 0.35, Math.sin(a) * (R - sl)); g.rotation.set(Math.sin(a) * -1.5 * q * q, 0, Math.cos(a) * 1.5 * q * q); }); } } },

  { id: 'canal', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgSignT(w, '¡AL REVÉS!', 51.7, 52.3, 150); },
    fn(t: number, u: number, s: Scene) { lgLight('storm', 70, 720); const k = p3Ramp(t, 50.6, 51.4); LG.canalU.value = p3Lerp(-0.6, 1.2, k); LG.canal.position.y = -0.3; const i = lgCuts(t, s, [
        { at: s.t0, a: [172, 9, 26], b: [196, 5, 12], ta: [150, 0, 0], tb: [240, 0, 0], fov: 58 },
        { at: 50.55, a: [214, 2.2, 7], b: [186, 2.0, 6], ta: [170, 0, -1], tb: [140, 0, -1], fov: 60, ease: 'l', roll: 0.07 },
        { at: 51.4, a: [108, 2.4, 22], b: [97, 6, 30], ta: [140, -2, 0], tb: [144, -1, 0], fov: 56, ease: 'o', hit: 51.55 }]);
      LG.water.visible = i === 0; lgU.lv.value = -0.6; if (i === 2) { LG.fall.visible = true; LG.fall.scale.set(1, 6.4, 1); LG.fall.position.set(137, -3.4, 0); lgSpray(t, [134, -6, 0], 9, 160, 4, 1.8); lgMistAt(t, [132, -5, 0], 9, 0.6, 9, 24, 3); } } },

  { id: 'luces', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgCounter(w, (k) => 60.72 + (k - 1) * 0.34, 3, 61.95); lgSignT(w, '¡HUYAN!', 62.9, 63.65, 170); },
    fn(t: number, u: number, s: Scene) { let pw = 1; if (t > 58.28 && t < 58.98) pw = 0; for (let k = 0; k < 3; k++) if (t > 60.72 + k * 0.34 && t < 60.72 + k * 0.34 + 0.18) pw = 0; if (t > 59.55 && t < 59.75) pw = 0; lgMine(0.04 + 0.96 * pw); const fz = -72 + (t - 52.4) * 12, E = lgMx(-6.3, 0, 14.6), i = lgCuts(t, s, [
        { at: s.t0, a: lgMx(-8.8, 2.5, 20.5), b: lgMx(-7.6, 2.3, 18.4), ta: lgMx(-3, 2.6, -20), fov: 58 },
        { at: 53.75, a: lgMx(-3.8, 1.5, 11.6), b: lgMx(-4.6, 1.6, 12.6), ta: lgMx(-6.3, 1.65, 14.6), fov: 48, ease: 'o', roll: 0.07 },
        { at: 54.95, a: lgMx(3, 0.9, 8), b: lgMx(1.5, 1.6, 13), ta: lgMx(0, 2.4, -24), fov: 60, hit: 55.2 },
        { at: 55.9, a: lgMx(-1.6, 1.4, 21), b: lgMx(-2.6, 4.6, 24), ta: lgMx(-5, 1.8, 10), tb: lgMx(-3, 2.4, -10), fov: 58 },
        { at: 57.8, a: lgMx(-4.9, 2.2, 16.6), b: lgMx(-5.7, 2.1, 15.7), ta: lgMx(-7.4, 1.85, 13.7), fov: 50, ease: 'o', hit: 58.3 },
        { at: 59.2, a: lgMx(4.5, 9.5, 20), b: lgMx(0.5, 6.0, 18), ta: lgMx(0, 5, -22), fov: 62 },
        { at: 62.0, a: lgMx(-1.6, 1.2, 4.2), b: lgMx(-0.8, 1.4, 3.0), ta: lgMx(-0.8, 2.0, -3), fov: 54, ease: 'o', roll: -0.06 },
        { at: 62.8, a: lgMx(1.5, 1.4, 4), b: lgMx(-0.5, 2.8, 7), ta: lgMx(3.4, 2.4, -14), fov: 60, hit: 62.95 }]);
      LG.flood.visible = i !== 4 && i !== 1; LG.flood.position.set(...lgMx(0, 0, i >= 6 ? -24 : Math.min(i === 2 ? -6 : -19, fz))); lgManAt(t, E, i === 0 ? Math.PI - 0.5 : i === 1 ? 2.2 : i === 3 ? Math.PI - 0.4 : 3.9, 0, LG.elec); if (i === 1) { LG.elec.head.rotation.y = 0.5 * Math.sin((t - 53.75) * 4); LG.elec.armR.rotation.x = -2.4 * p3Ramp(t, 54.4, 54.7); } if (i === 3) { LG.elec.armR.rotation.set(-2.2, 0, 0.5); LG.elec.armL.rotation.set(-2.2, 0, -0.5); LG.elec.body.position.y = 0.05 * Math.abs(Math.sin(t * 9)); } if (i >= 4) LG.elec.armR.rotation.x = -1.65 + 0.35 * pw; LG.sw.rotation.x = pw ? 0 : 1.9;
      lgFocus(i === 5 || i >= 6 ? lgMx(0, 1.6, -4) : [E[0], 1.5, E[2]], 7 * (0.35 + 0.65 * pw), 0.45); if (i === 0 || i === 3 || i === 5) { lgWork(t, 8); LG.miners.slice(0, 8).forEach((m: any) => (m.position.z -= 9)); LG.truck.visible = true; LG.truck.position.set(...lgMx(2.6, 0, -24)); } if (i === 5 || i === 6) { LG.miners.slice(0, 8).forEach((m: any, k: number) => { if (i === 6) lgManAt(t, lgMx(-3.4 + (k % 4) * 1.7, 0, -2 - Math.floor(k / 4) * 2), 0.2 * (k % 3), 0, m); if (t > 60.9) { m.body.rotation.x = 0; m.armR.rotation.x = -0.3; m.armL.rotation.x = -0.3; m.head.rotation.x = -0.55; } }); } if (i === 7) { lgRun(t, 61.4); lgLift(t, 0.1); lgSpray(t, lgMx(0, 0.4, -20), 10, 160, 4, 2); } if (i === 2) lgSpray(t, lgMx(0, 0.5, fz - 2), 9, 160, 5, 2); } },

  { id: 'vacio', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgSignT(w, 'DESAPARECIÓ', 65.78, 66.95, 140); },
    fn(t: number, u: number, s: Scene) { lgLight('storm', 80, 760); const k = p3Clamp((t - 63.9) / 1.15); lgU.lv.value = -34 * k * k; lgWhirl(18 * (1 - k), 22); const i = lgCuts(t, s, [
        { at: s.t0, a: [60, 44, 130], b: [40, 60, 108], ta: [0, -4, 0], fov: 58 },
        { at: 65.0, a: [52, -2.6, 70], b: [46, -1.0, 62], ta: [38, -4.6, 48], tb: [30, -5, 30], fov: 56, roll: 0.06, hit: 65.35 },
        { at: 65.75, a: [70, 14, 104], b: [92, 40, 138], ta: [4, -12, 0], tb: [0, -10, 0], fov: 60 }]);
      if (i >= 1) { const y = lgBed(39, 49); LG.skiff.visible = true; LG.skiff.position.set(39, y + 0.35 + 1.6 * Math.pow(1 - p3Clamp((t - 65.0) / 0.35), 2), 49); LG.skiff.rotation.set(0.05, 2.4, 0.32 * p3Clamp((t - 65.3) / 0.15)); LG.fall.visible = true; LG.fall.scale.set(1, 6.4, 1); LG.fall.position.set(137, -3.4, 0); LG.canalU.value = 1; } } },

  { id: 'mineros', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgSignT(w, '0 MUERTOS', 70.0, 72.0, 160); },
    fn(t: number, u: number, s: Scene) { const h = LG.head.position, by = (x: number, z: number) => lgBed(x, z) + 0.05, c = Math.cos(1.3), q = Math.sin(1.3), H = (x: number, z: number): Vec3 => { const X = h.x + x * c + z * q, Z = h.z - x * q + z * c; return [X, by(X, Z), Z]; }; const up = (p: Vec3, y: number): Vec3 => [p[0], p[1] + y, p[2]]; const i = lgCuts(t, s, [
        { at: s.t0, a: lgMx(3.0, 1.0, -1), b: lgMx(4.2, 1.2, -2.6), ta: lgMx(8.6, 2.6, -9.5), tb: lgMx(8.6, 9, -9.5), fov: 58 },
        { at: 68.35, a: up(H(4.5, 24), 1.2), b: up(H(1.5, 17), 2.4), ta: up(H(0, 0), 7), tb: up(H(0, 0), 5), fov: 58, hit: 68.95 },
        { at: 69.8, a: up(H(-6, 17), 1.6), b: up(H(4, 18), 2.6), ta: up(H(0, 9), 1.8), fov: 54 },
        { at: 71.1, a: up(H(1.8, 14.2), 0.8), b: up(H(1.0, 13.0), 1.0), ta: up(H(0, 9), 2.3), fov: 52, ease: 'o', roll: 0.06 }]);
      if (i === 0) { lgMine(0.25 + 0.1 * Math.sin(t * 20)); const y = 0.1 + 12 * Math.pow(p3Clamp((t - 67.1) / 1.2), 1.6); lgLift(t, y); LG.miners.slice(0, 6).forEach((m: any, k: number) => lgManAt(t, lgMx(8.6 - 1.1 + (k % 3) * 1.1, y + 0.2, -9.9 + Math.floor(k / 3) * 0.9), -0.6, 0, m)); LG.flood.visible = true; LG.flood.position.set(...lgMx(0, 0, -2)); lgFocus(lgMx(8.6, y + 1.5, -9.5), 9, 0.6); return; }
      lgLight('day', 80, 760); LG.wheels.forEach((x: any) => (x.rotation.z = t * 3)); const P = [...LG.miners.slice(0, 11), LG.elec]; P.forEach((m: any, k: number) => { if (i === 1) { const d = p3Clamp((t - 68.3 - (k % 6) * 0.1) / 1.5) * 9 - 3 + (k % 3); lgManAt(t + k * 0.2, H(-3 + (k % 5) * 1.5, Math.min(11, d + Math.floor(k / 5) * 1.6)), 1.3, 0, m, 1); } else { const a = k * 0.5236, R = k === 11 ? 0 : 2.2 + (k % 2) * 0.8; lgManAt(t, up(H(Math.sin(a) * R, 9 + Math.cos(a) * R), 0.28 * Math.abs(Math.sin(t * 7 + k))), 1.3 + (k === 11 ? 0 : a + Math.PI), 0, m); m.armR.rotation.x = -2.7 + 0.3 * Math.sin(t * 9 + k); m.armL.rotation.x = -2.6 + 0.3 * Math.sin(t * 8 + k); } }); if (i >= 2) LG.elec.position.y += 0.9 + 0.25 * Math.sin(t * 6); lgFocus(up(H(0, i === 1 ? 6 : 9), 1.5), 7, 0.35); } },

  { id: 'final', html(w: World, s: Scene) { lgCaps(w, s.t0, s.t1); lgSignT(w, 'DÍAS DESPUÉS', 72.4, 73.8, 135); lgCounter(w, (k) => 74.95 + (k - 1) * 0.2, 9, 77.3); lgSignT(w, '¿TE METERÍAS?', 78.7, 80.75, 128); },
    fn(t: number, u: number, s: Scene) { lgLight(t < 73.95 ? 'day' : 'dawn', 80, 760); const f = p3Ramp(t, 72.3, 73.9); lgU.lv.value = t < 73.95 ? -30 + 30 * f : 0; const i = lgCuts(t, s, [
        { at: s.t0, a: [84, 16, 92], b: [60, 22, 104], ta: [30, -8, 0], tb: [10, 0, 0], fov: 60 },
        { at: 73.95, a: [30, 2.2, 74], b: [22, 3.2, 62], ta: [0, 1.5, 0], fov: 56 },
        { at: 74.85, a: [26, 9, 50], b: [40, 20, 58], ta: [0, 3, 6], tb: [0, 1, 0], fov: 60, ease: 'l' },
        { at: 76.6, orb: [[0, 0, 0], 86, 14, 34, 0.7, 0.15], ta: [0, 0, 0], fov: 58 },
        { at: 77.85, a: [-16.8, 2.9, 151.4], b: [-17.6, 3.1, 153.0], ta: [-22, 2.3, 138], fov: 56 }]);
      if (i === 0) { LG.canalU.value = 1; LG.fall.visible = f < 0.8; LG.fall.scale.set(1, 6.4 * (1 - f) + 0.2, 1); LG.fall.position.set(137, -3.4 * (1 - f), 0); }
      if (i >= 1) { lgMistAt(t, [0, 0, 20], 110, 0.4, 36, 40, 3); if (i === 1) lgFoamRing(t, [0, 0.1, 0], 7 + 4 * Math.sin(t * 3), 1.4); let last = -1; for (let k = 0; k < 9; k++) { const at = 74.95 + k * 0.2, d = t - at; if (d < 0) continue; if (d < 0.9) last = k; const a = k * 0.698 + 0.4, R = 11 + (k % 3) * 15, x = Math.cos(a) * R, z = Math.sin(a) * R + 6, b = LG.barges[k]; b.visible = true; const j = d < 0.75 ? -14 * (1 - d / 0.33) * (d < 0.33 ? 1 : 0) + (d >= 0.33 ? 7 * Math.sin((d - 0.33) / 0.42 * Math.PI) : 0) : 0.9 * Math.exp(-(d - 0.75) * 3) * Math.sin((d - 0.75) * 9); b.position.set(x, j + 0.1 * Math.sin(t * 1.6 + k), z); b.rotation.set((d < 0.75 ? -0.9 * (1 - d / 0.75) : 0.06 * Math.exp(-(d - 0.75) * 2) * Math.sin(d * 9)), a * 1.3 + t * 0.02, 0); }
        if (last >= 0 && i === 2) { const a = last * 0.698 + 0.4, R = 11 + (last % 3) * 15; lgSpray(t, [Math.cos(a) * R, 0, Math.sin(a) * R + 6], 9, 160, 8, 1.6); lgFoamRing(t, [Math.cos(a) * R, 0.1, Math.sin(a) * R + 6], 11, 2); } if (i === 4) { lgManAt(t, [-19.2, 1.45, 147], Math.PI, 0, LG.fish); lgManAt(t, [-20.7, 1.45, 147.3], Math.PI, 0, LG.kid); LG.kid.scale.setScalar(0.8); LG.kid.armR.rotation.x = -1.6 * p3Ramp(t, 78.2, 78.6); lgFocus([-20, 2.8, 147], 9, 0.7); } } } },
], (t, u, shot, s) => { lgRest(t); shot.fn(t, u, s); });
