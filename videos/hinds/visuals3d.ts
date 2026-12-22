// Scenes of «Houdini Hinds»: each one only assembles the world (world3d.ts).
// Camera rule: a new framing every 1–2.5 s (never the same move twice in a row); everything the voice names is on screen.
const hdW = (i: number) => WORDS[i].t0;
const hdStyle = () => { if (document.getElementById('hd-style')) return; const st = document.createElement('style'); st.id = 'hd-style';
  st.textContent = `.label, .title { display: none !important; }
  .hd-c { position:absolute; left:60px; width:960px; top:1080px; text-align:center; font:700 84px/1.1 Fredoka, sans-serif; color:#fff; -webkit-text-stroke:12px #1a1c26; paint-order:stroke fill; text-shadow:0 6px 0 #1a1c26, 0 12px 24px rgba(0,0,0,0.35); }
  .hd-c span { display:inline-block; margin:0 12px; } .hd-c span.on { color:#ffd21f; }
  .hd-l { position:absolute; left:0; width:1080px; text-align:center; font:400 128px/1 'Lilita One', Fredoka, sans-serif; color:#ffd21f; -webkit-text-stroke:15px #14234a; paint-order:stroke fill; text-shadow:0 9px 0 #14234a, 0 16px 30px rgba(0,0,0,0.3); }`; document.head.appendChild(st); };
const hdCaps = (w: World, from: number, to: number) => { hdStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); if (cur.length >= 3 || cur.map((c) => c.w).join(' ').length >= 15 || /[,.?!:…]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t1 = ci + 1 < chunks.length ? Math.min(chunks[ci + 1][0].t0 - 0.02, ch[ch.length - 1].t1 + 0.7) : Math.min(to, ch[ch.length - 1].t1 + 0.7);
    const e = document.createElement('div'); e.className = 'hd-c'; e.innerHTML = ch.map((x) => `<span>${x.w}</span>`).join(''); w.titles.appendChild(e);
    w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.12, ease: 'back.out(2)' }, Math.max(from, ch[0].t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const sp = e.querySelectorAll('span'); ch.forEach((x, k) => { w.tl.set(sp[k], { className: 'on' }, x.t0); if (k + 1 < ch.length) w.tl.set(sp[k], { className: '' }, ch[k + 1].t0); }); }); };
// a yellow sign that pops in (at 0 it is already there: the hook must be readable in the first frame)
const hdSignT = (w: World, txt: string, at: number, until: number, size = 128, top = 300) => { hdStyle(); const e = document.createElement('div'); e.className = 'hd-l'; e.style.cssText = `top:${top}px; font-size:${size}px`; e.textContent = txt; w.titles.appendChild(e);
  if (at <= 0) w.tl.fromTo(e, { opacity: 1, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 0);
  else { w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' }, at); }
  w.tl.to(e, { opacity: 0, scale: 0.85, duration: 0.12 }, until); };

// ---- camera: a list of cuts; each lasts until the next one
interface HdCut { at: number; a?: Vec3; b?: Vec3; ta: Vec3; tb?: Vec3; fov?: number; fov2?: number; roll?: number; ease?: 's' | 'o' | 'l'; whip?: number; hit?: number; orb?: [Vec3, number, number, number, number, number] }   // orb: center, radius, y0, y1, angle0, angle1
const hdCuts = (t: number, s: Scene, cuts: HdCut[]) => { let i = 0; while (i + 1 < cuts.length && t >= cuts[i + 1].at) i++;
  const c = cuts[i], end = i + 1 < cuts.length ? cuts[i + 1].at : s.t1, d = t - c.at, u = p3Clamp(d / Math.max(0.1, end - c.at));
  const k = c.ease === 'l' ? u : c.ease === 'o' ? 0.85 * (1 - Math.pow(1 - p3Clamp(d / 0.4), 3)) + 0.15 * u : p3Smooth(u);
  const pos: Vec3 = c.orb ? [c.orb[0][0] + Math.sin(p3Lerp(c.orb[4], c.orb[5], k)) * c.orb[1], p3Lerp(c.orb[2], c.orb[3], k), c.orb[0][2] + Math.cos(p3Lerp(c.orb[4], c.orb[5], k)) * c.orb[1]] : hdMix(c.a!, c.b || c.a!, k);
  const tg = hdMix(c.ta, c.tb || c.ta, k);
  if (c.whip) { const q = c.whip * Math.pow(1 - p3Clamp(d / 0.28), 3), dx = tg[0] - pos[0], dz = tg[2] - pos[2]; tg[0] += -dz * q; tg[2] += dx * q; }
  const sh = c.hit ? 0.09 * Math.max(0, 1 - Math.max(0, t - c.hit) / 0.35) * (t >= c.hit ? 1 : 0) : 0;
  hdLook(pos, tg, p3Lerp(c.fov || 44, c.fov2 || c.fov || 44, k), t, c.roll || 0, sh); return i; };

// ---- small pieces of action
const hdClimb = (t: number, who: any, x: number, y: number) => { hdManAt(t, [x, y, -9.2], Math.PI, 0, who); const a = Math.sin(t * 9); who.armR.rotation.x = -2.5 - 0.4 * a; who.armL.rotation.x = -2.5 + 0.4 * a; who.legR.rotation.x = -0.5 + 0.4 * a; who.legL.rotation.x = -0.5 - 0.4 * a; };
const hdJump = (t: number, t0: number, who: any, x: number, z1 = -5) => { const k = p3Clamp((t - t0) / 0.75), fly = k > 0 && k < 1; who.visible = true;
  hdManAt(t, [x, 6.3 * (1 - k * k) + 0.9 * Math.sin(k * Math.PI) * (1 - k), p3Lerp(-10, z1, k)], 0, 0, who); if (fly) { who.armR.rotation.x = -2.6; who.armL.rotation.x = -2.6; who.legR.rotation.x = -0.9; who.legL.rotation.x = 0.4; }
  if (k >= 1) { const q = Math.max(0, 1 - (t - t0 - 0.75) / 0.3); who.body.position.y = -0.25 * q; } };
const hdCourt = (t: number, dock = true) => { hdLight('court'); HD.judges.forEach((j: any, i: number) => { hdManAt(t, hdK2(-2.4 + i * 2.4, 1.75, -7.6), 0, 0, j); j.head.rotation.x = 0.12 * Math.sin(t * 2 + i); });
  HD.jury.forEach((j: any, i: number) => { const r = Math.floor(i / 6); hdSit(j, hdK2(-9.2 - r * 1.1, 0.75 + r * 0.65, -4 + (i % 6) * 1.0), Math.PI / 2); j.body.rotation.x = 0.08 * Math.sin(t * 1.6 + i * 1.3); });
  HD.gavel.visible = true; HD.gavel.position.set(...hdK2(0.9, 2.53, -6.3)); HD.gavel.pose(0.7); if (dock) hdManAt(t, hdK2(0, 0.15, 1.6), Math.PI); };
const hdGuardStand = (t: number) => { [-1, 1].forEach((q, i) => hdManAt(t, hdK2(q * 2.0, 0, 2.2), Math.PI, 0, HD.guards[i])); };
const hdStrike = (t: number, at: number) => HD.gavel.pose(t < at - 0.14 ? 0.9 * p3Ramp(t, at - 0.6, at - 0.2) : 0.9 * (1 - p3Clamp((t - at + 0.14) / 0.14)));
const hdHands = (who: any, t: number, k = 1) => { who.armR.rotation.x = -1.2 * k - 0.5 * k * Math.sin(t * 6); who.armL.rotation.x = -0.9 * k + 0.4 * k * Math.sin(t * 5 + 1); };
const hdDust = (t: number, t0: number, fall = false) => { HD.dust.visible = t >= t0; if (t < t0) return; const S = HD_S;
  for (let i = 0; i < 160; i++) { const a = i * 2.39996, r = 0.36 + hdFr(i * 0.618) * 0.09, d = t - t0 - hdFr(i * 0.37) * 0.7, tw = 0.7 + 0.6 * Math.abs(Math.sin(t * 5 + i));
    if (fall) { if (d < 0) { HD.dust.hide(i); continue; } const k = p3Clamp(d / 0.45), x = 0.32 + (hdFr(i * 0.75) - 0.5) * 0.3, z = 0.28 + (hdFr(i * 0.29) - 0.5) * 0.25; HD.dust.put(i, S[0] + x, p3Lerp(1.15, 0.31, k * k), S[2] + 2 + z, tw); }
    else HD.dust.put(i, S[0] + Math.cos(a) * r, 0.32 + hdFr(i * 0.37) * 0.05 + 0.02 * Math.sin(t * 3 + i), S[2] + 2 + Math.sin(a) * r, tw); } HD.dust.done(); };
const hdDocIn = (t: number, at: number, p: Vec3, key: string, stampAt = 1e9) => { const [ti, st, co] = key.split('|'); HD.doc.visible = t >= at; const k = p3Clamp((t - at) / 0.3); HD.doc.position.set(p[0], p[1], p[2]); HD.doc.rotation.set(0, 0, (1 - k) * 2.2 - 0.05); HD.doc.scale.setScalar(p3Lerp(2.4, 1, 1 - Math.pow(1 - k, 3))); HD.docTex.paint(t >= stampAt ? `${ti}|${st}|${co}` : `${ti}||`); };
const hdPolice = (t: number, ps: [Vec3, number][], k = 1) => { ps.forEach(([p, r], i) => { const c = HD.police[i]; c.visible = true; c.position.set(...p); c.rotation.y = r; }); hdSiren(t, k, ps[0][0]); };
const hdPages = (t: number, c: Vec3, R = 5) => { HD.pages.visible = true; for (let i = 0; i < 40; i++) { const f = hdFr(t * 0.45 + i * 0.618034); HD.pages.put(i, c[0] + (hdFr(i * 0.7548) - 0.5) * R + Math.sin(t * 3 + i) * 0.3, c[1] + 4.5 - f * 4.5, c[2] + (hdFr(i * 0.3819) - 0.5) * R * 0.6, 1, 1, 1, t * 2 + i, t * 1.5 + i, i); } HD.pages.done(); };
const hdBooks = (t: number, t0: number, c: Vec3) => HD.books.forEach((B: any, b: number) => { B.visible = true; for (let i = 0; i < 70; i++) { const n = i * 3 + b, col = n % 14, lay = Math.floor(n / 14), at = t0 + lay * 0.11 + hdFr(n * 0.618) * 0.15;
  if (t < at || col > 11) { B.hide(i); continue; } const side = col % 2 ? 1 : -1, x = side * (0.95 + Math.floor(col / 6) * 0.62), z = -1.2 + (Math.floor(col / 2) % 3) * 0.55; B.put(i, c[0] + x, p3Lerp(4, 0.07 + lay * 0.115, p3Clamp((t - at) / 0.16)), c[2] + z, 1, 1, 1, 0, (hdFr(n * 0.37) - 0.5) * 0.5, 0); } B.done(); });
const hdFlags = () => HD.flags.forEach((f: any, k: number) => { f.visible = true; for (let i = 0; i < 20; i++) { const x = -12 + (i * 4 + k) * 0.3; f.put(i, HD_IR[0] + x, 3.6 - 0.4 * Math.sin(((x + 12) / 24) * Math.PI), HD_IR[2] - 11.5, 1, 1, 1, Math.PI, 0, 0); } f.done(); });
const hdGuardGrab = (t: number, p: Vec3, ry = 0) => { hdManAt(t, p, ry); for (const [i, s] of [[0, -1], [1, 1]] as [number, number][]) { hdManAt(t, [p[0] + s * 0.62, p[1], p[2] - 0.05], ry - s * 0.5, 0, HD.guards[i]); HD.guards[i].armR.rotation.x = -1.2; HD.guards[i].armL.rotation.x = -1.2; } HD.man.body.rotation.z = 0.12 * Math.sin(t * 9); };
const HD_MAP = (x: number, y: number): Vec3 => [HD_M[0] + (x / 1024 - 0.5) * 10, 15.6 * (1 - y / 1600), HD_M[2] + 0.1];
const hdPlateOf = (t: number) => { HD.plate.visible = true; HD.plate.position.set(HD.saleCar.position.x, 0.62, HD.saleCar.position.z + 2.27); };

hdShots([
  { id: 'gancho', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, '3 FUGAS', 0, 2.45, 170); hdSignT(w, '1 JUICIO', 3.72, 6.2, 150); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: 0, a: [-8.6, 0.7, -3.4], b: [-10.2, 1.8, -4.8], ta: [-12, 4.4, -9.4], tb: [-12, 5.6, -9.4], fov: 52, roll: 0.06 },
        { at: 1.0, a: [-9.5, 2.4, 1.8], b: [-11.4, 1.0, 0.4], ta: [-12, 5.2, -9], tb: [-12, 1.6, -5], fov: 50 },
        { at: 2.6, a: hdK2(4.5, 4.4, 7), b: hdK2(1.5, 2.8, 1.5), ta: hdK2(-0.5, 2.6, -5), fov: 50, whip: 0.9 },
        { at: 3.4, a: hdK2(2.3, 3.6, -4.2), b: hdK2(1.7, 3.05, -4.9), ta: hdK2(0.9, 2.75, -6.4), fov: 38, ease: 'o', hit: 3.72 },
        { at: 4.45, orb: [hdK2(1, 0, 1.6), 6.4, 1.2, 1.7, 0.6, -0.25], ta: hdK2(1, 1.45, 1.6), fov: 46 },
        { at: 5.5, a: hdK2(0.9, 0.9, 5.2), b: hdK2(0.2, 1.0, 4.0), ta: hdK2(0.1, 1.75, 1.6), fov: 44, ease: 'o', roll: -0.07 }]);
      if (i === 0) { hdClimb(t, HD.man, -12, 3.0 + t * 2.4); hdRain(t, [-11, 0, -5]); }
      else if (i === 1) { hdJump(t, 1.04, HD.man, -12); hdJump(t, 1.3, HD.jury[0], -13.8, -5.6); hdJump(t, 1.56, HD.jury[1], -10.4, -6); hdRain(t, [-11, 0, -5]); }
      else { hdCourt(t, false); hdStrike(t, 3.72); HD.dock.visible = i < 4; hdManAt(t, hdK2(0, 0, 1.6), i >= 4 ? 0.35 : Math.PI); hdManAt(t, hdK2(2.1, 0, 1.4), i >= 4 ? -0.35 : Math.PI, 0, HD.det);
        if (t > 5.45) { HD.man.armR.rotation.x = -2.9; HD.man.armL.rotation.x = -2.9; HD.man.body.position.y = 0.06 * Math.abs(Math.sin(t * 8)); } if (i >= 4) HD.det.head.rotation.x = 0.5 * p3Ramp(t, 4.9, 5.3); } } },

  { id: 'londres', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, 'LONDRES', 6.5, 9.7, 150, 250); hdSignT(w, '1953', 7.5, 9.7, 150, 400); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdL2(1, 15, 34), b: hdL2(0.5, 3.4, 24), ta: hdL2(2, 20, -90), tb: hdL2(-1, 4.5, -20), fov: 52 },
        { at: 8.3, a: hdL2(4.6, 1.0, 9), b: hdL2(0.8, 1.3, 5), ta: hdL2(-7, 3.2, -1), tb: hdL2(-6.6, 2.8, 0), fov: 58, roll: 0.05 },
        { at: 9.9, a: hdS(-10.2, 1.9, 2.4), b: hdS(-10.8, 1.7, 1.7), ta: hdS(-12, 0.95, -2.5), fov: 44, whip: -0.9, ease: 'o' },
        { at: 11.35, a: hdL2(-3.6, 1.1, 6.8), b: hdL2(1.5, 2.2, 12), ta: hdL2(-6, 2.0, 0), tb: hdL2(-6, 3.2, -2), fov: 54 }]);
      if (i === 2) { hdLamp(1.3, [-12, 0.9, -2]); HD.safe.visible = true; HD.safe.position.set(...hdS(-12, 0, -3)); HD.safe.pose(p3Ramp(t, 10.35, 10.8), t * 6); hdJewels(t, 10.6, hdS(-12, 0.8, -2.2)); hdManAt(t, hdS(-13.4, 0, -2.0), 1.1, 0, HD.jury[0]); HD.jury[0].armR.rotation.x = -1.3; return; }
      hdFog(t, hdL2(0, 0, 4), 34); HD.bus.visible = true; HD.bus.position.set(...hdL2(3.0, 0, -34 + (t - s.t0) * 11)); HD.taxis[0].visible = true; HD.taxis[0].position.set(...hdL2(-2.6, 0, 14 - (t - s.t0) * 5)); HD.taxis[0].rotation.y = Math.PI;
      if (i === 1) { HD.bus.visible = false; HD.taxis[0].visible = false; hdManAt(t, hdL2(-5.6, 0, 3.6 - (t - 8.3) * 1.3), Math.PI, 1, HD.jury[0]); hdManAt(t, hdL2(-5.0, 0, 5.0 - (t - 8.3) * 1.3), Math.PI, 1, HD.jury[1]); }
      if (i === 3) { HD.bus.visible = false; HD.taxis[0].visible = false; const z = 0 + (t - 11.35) * 4.6; hdManAt(t, hdL2(-5.2, 0, z), 0.25, 0, HD.jury[0], 1); hdManAt(t, hdL2(-4.4, 0, z - 1.4), 0.25, 0, HD.jury[1], 1); } } },

  { id: 'arresto', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdL2(3.6, 0.8, 9.5), b: hdL2(1.6, 1.3, 7.2), ta: hdL2(-0.4, 1.4, 2), fov: 48, roll: 0.09 },
        { at: 13.42, a: hdS(12, 1.7, 1.4), b: hdS(12, 1.65, 0.0), ta: hdS(12, 1.6, -4), fov: 40, ease: 'o', hit: 13.5 },
        { at: 14.75, a: [0.6, 5.4, 2], b: [0, 2.6, -1.4], ta: [0, 3.2, -9], tb: [0, 2.8, -9], fov: 48, hit: 15.5 }]);
      if (i === 0) { hdGuardGrab(t, hdL2(-0.4, 0, 3), 0.3); hdPolice(t, [[hdL2(-3.4, 0, p3Lerp(-10, -0.5, p3Ramp(t, s.t0, s.t0 + 0.45))), 0.25], [hdL2(3.0, 0, p3Lerp(-14, -2, p3Ramp(t, s.t0, s.t0 + 0.6))), -0.25]]); hdFog(t, hdL2(0, 0, 0)); }
      else if (i === 1) { hdLamp(1.2, [12, 1.4, -3]); HD.height.visible = true; HD.height.position.set(...hdS(12, 1.9, -4.6)); hdManAt(t, hdS(12, 0, -4)); HD.placard.visible = true; HD.placard.position.set(...hdS(12, 1.15, -3.62)); const f = Math.max(0, 1 - (t - 13.5) / 0.3) * (t >= 13.5 ? 1 : 0) + Math.max(0, 1 - (t - 14.1) / 0.25) * (t >= 14.1 ? 1 : 0); hdSet(HD.flashS, hdS(12.8, 2.4, -2.5), 6, 6, Math.min(1, f)); }
      else { HD.gate.pose(1 - p3Ramp(t, 14.9, 15.5)); hdManAt(t, [0, 0, p3Lerp(-8.6, -10.6, p3Ramp(t, 14.75, 15.4))], Math.PI, 1); HD.count.visible = true; HD.count.position.set(0, 3.5, -6.6); HD.count.scale.setScalar(1 + 0.18 * Math.max(0, 1 - Math.abs(t - 15.55) / 0.2)); HD.countTex.paint(`${Math.max(1, Math.round(12 * p3Clamp((t - 14.8) / 0.7)))}|AÑOS`); } } },

  { id: 'prueba', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, 'LA PRUEBA', 16.95, 18.3, 150); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdS(1.6, 1.5, 4.2), b: hdS(-0.4, 2.7, -1.2), ta: hdS(0, 2.2, -5), tb: hdS(-0.6, 3.0, -5.9), fov: 50 },
        { at: 18.35, orb: [hdS(0.2, 0, -1.7), 3.0, 1.5, 1.9, 0.9, -0.3], ta: hdS(0.2, 1.6, -1.7), fov: 42, whip: 0.7 },
        { at: 19.45, a: hdS(2.4, 1.7, 5.2), b: hdS(1.0, 0.75, 4.2), ta: hdS(0, 0.9, 2), tb: hdS(0, 0.4, 2), fov: 40, hit: 20.0 },
        { at: 21.1, a: hdS(-1.1, 0.4, 3.9), b: hdS(-0.35, 0.5, 3.15), ta: hdS(0, 0.34, 2.2), fov: 38, ease: 'o', roll: -0.08 },
        { at: 22.15, a: hdS(-0.4, 0.5, 3.4), b: hdS(-1.4, 1.9, 5.6), ta: hdS(0, 0.4, 2), tb: hdS(0, 1.3, 2), fov: 42 }]);
      hdLamp(1.3, i >= 2 ? [0, 0.4, 2] : [0, 1.2, -1]); if (i < 2) { hdManAt(t, hdS(0.2, 0, -1.7), 0.1, 0, HD.det); HD.det.armR.rotation.x = -1.75; HD.mag.visible = i === 1; HD.mag.scale.setScalar(0.5); HD.mag.position.set(...hdS(0.42, 1.78, -1.05)); return; }
      HD.desk.visible = false; HD.bulb.visible = false; HD.leg.visible = true; HD.leg.position.set(...hdS(0, 0, 2)); hdDust(t, 19.95); if (i === 2) { HD.mag.visible = true; HD.mag.position.set(...hdS(p3Lerp(1.3, 0.42, p3Ramp(t, 19.5, 20.1)), 0.52, 3.05)); HD.mag.rotation.set(0, 0.35, -0.5); } } },

  { id: 'juro', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, '¿SE LO PUSIERON?', 24.45, 25.65, 112); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdK2(-1.9, 0.9, -2.6), b: hdK2(-0.7, 1.2, -1.5), ta: hdK2(0, 1.75, 1.6), fov: 46, roll: 0.11 },
        { at: 24.3, a: hdS(1.7, 1.5, 4.4), b: hdS(0.9, 0.95, 3.7), ta: hdS(0.15, 0.75, 2.2), tb: hdS(0.2, 0.5, 2.2), fov: 42, whip: 0.8 }]);
      if (i === 0) { hdCourt(t); HD.man.armR.rotation.x = -2.9 * p3Ramp(t, 23.3, 23.65); hdGuardStand(t); return; }
      hdLamp(1.2, [0, 0.4, 2]); HD.desk.visible = false; HD.bulb.visible = false; HD.leg.visible = true; HD.leg.position.set(...hdS(0, 0, 2)); HD.hand.visible = true; HD.hand.position.set(...hdS(p3Lerp(1.4, 0.36, p3Ramp(t, 24.3, 24.65)), 1.25, 2.35)); HD.hand.rotation.y = -1.7; hdDust(t, 24.62, true); } },

  { id: 'nadie', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdC2(-1.3, 1.3, 0.9), b: hdC2(0.6, 2.6, 6.6), ta: hdC2(-1.6, 1.1, -1.2), tb: hdC2(-0.4, 1.5, -1.2), fov: 44 },
        { at: 27.45, a: hdC2(-0.6, 0.5, 1.6), b: hdC2(-0.3, 0.7, 0.9), ta: hdC2(0.5, 2.2, -1.6), tb: hdC2(0.8, 3.0, -2), fov: 52, ease: 'o' },
        { at: 28.55, orb: [hdC2(1.6, 0, 0.9), 2.6, 1.2, 1.6, -0.2, -1.0], ta: hdC2(2.0, 1.45, 1.0), fov: 46 }]);
      if (i === 0) { hdSit(HD.man, hdC2(-1.6, 0.18, -1.25)); HD.man.body.rotation.x = 0.25; HD.man.head.rotation.x = 0.5; } else if (i === 1) hdManAt(t, hdC2(0.4, 0, -0.9), Math.PI - 0.4); else { hdManAt(t, hdC2(p3Lerp(1.2, 2.2, p3Ramp(t, 28.55, 29.1)), 0, 1.2), Math.PI / 2, t < 29.1 ? 1 : 0); if (t > 29.1) HD.man.armR.rotation.x = -1.4; } } },

  { id: 'fuga1', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, 'FUGA 1', 29.6, 31.9, 170); hdSignT(w, '6 METROS', 33.15, 34.3, 150); hdSignT(w, 'MESES DESPUÉS', 34.95, 35.95, 120); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdR2(-1.0, 0.6, -6.5), b: hdR2(-0.6, 1.2, -4.6), ta: hdR2(0, 1.5, 0), fov: 50, roll: 0.07, whip: 0.6 },
        { at: 30.75, a: hdR2(0.7, 2.0, 3.2), b: hdR2(0.4, 1.8, -13), ta: hdR2(0, 1.4, -5), tb: hdR2(0, 1.4, -23), fov: 52, ease: 'l' },
        { at: 32.25, a: [15.8, 0.6, -5.2], b: [14.2, 6.8, -3.6], ta: [13, 1.8, -9.3], tb: [13, 6.0, -9.6], fov: 54 },
        { at: 33.75, a: [8.6, 1.2, 0.6], b: [9.6, 1.2, 1.4], ta: [13, 5.0, -9], tb: [13, 2.0, -6], fov: 60 },
        { at: 34.55, a: [16.5, 3.8, 3.4], b: [14.2, 1.7, 0.2], ta: [13, 1.4, -5], fov: 46, ease: 'o', hit: 34.6 }]);
      if (i < 2) { HD.doors.forEach((d: any, k: number) => (d.rotation.y = -1.5 * p3Ramp(t, 30.7 + k * 0.32, 30.95 + k * 0.32))); hdManAt(t, i ? hdR2(0, 0, p3Lerp(0, -18, p3Clamp((t - 30.75) / 1.5))) : hdR2(0, 0, 0.6 - (t - s.t0) * 0.5), Math.PI * i + (i ? 0 : Math.PI), i ? 0 : 1, HD.man, i ? 1 : 0); }
      else if (i === 2) hdClimb(t, HD.man, 13, p3Lerp(0.2, 6.0, p3Clamp((t - 32.25) / 1.45))); else if (i === 3) hdJump(t, 33.78, HD.man, 13);
      else { hdGuardGrab(t, [13, 0, -5], 0.2); hdPolice(t, [[[9.6, 0, -4.5], 0.5], [[16.8, 0, -5.5], -0.5]]); hdPages(t, [13, 0, -3], 7); } } },

  { id: 'fuga2', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, 'FUGA 2', 36.25, 37.5, 170); hdSignT(w, '¡LA MÁS LOCA!', 37.62, 38.75, 130); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdK2(5.5, 7.5, 9.5), b: hdK2(3, 3.4, 7), ta: hdK2(-1.5, 2, -3), fov: 54 },
        { at: 37.55, a: hdK2(1.0, 1.6, -3.2), b: hdK2(0.35, 1.75, -0.9), ta: hdK2(0, 1.8, 1.6), fov: 42, ease: 'o', roll: -0.1 },
        { at: 38.85, a: hdK2(0.3, 2.5, 6.2), b: hdK2(0.05, 2.4, 5.2), ta: hdK2(0, 2.4, 3), fov: 42, hit: 39.15 },
        { at: 40.4, orb: [hdK2(0, 0, 0.6), 7.6, 1.5, 2.8, 0.7, -0.45], ta: hdK2(0, 1.9, -1.5), fov: 50 },
        { at: 41.35, a: hdK2(2.2, 1.6, 8.8), b: hdK2(3.4, 1.8, 8.8), ta: hdK2(3.2, 1.4, 4), tb: hdK2(8.0, 1.7, 4), fov: 58, whip: -0.7 }]);
      hdCourt(t, i < 4); if (i < 4) hdGuardStand(t); if (i === 1) hdHands(HD.man, t, 0.8); if (i === 2) hdDocIn(t, 38.9, hdK2(0, 2.4, 3), 'DEMANDA|VS. CÁRCEL|#b3262d', 39.6); if (i === 3) hdHands(HD.man, t);
      if (i === 4) { HD.wcDoor.rotation.y = -1.3 * p3Ramp(t, 41.7, 42.1); const x = p3Lerp(2.8, 7.4, p3Clamp((t - 41.35) / 1.2)); hdManAt(t, hdK2(x, 0, 3.9), Math.PI / 2, 1); HD.man.armR.rotation.x = -2.7 * (1 - p3Ramp(t, 41.8, 42.1)); hdManAt(t, hdK2(x - 0.9, 0, 3.3), Math.PI / 2, 1, HD.guards[0]); hdManAt(t, hdK2(x - 0.9, 0, 4.6), Math.PI / 2, 1, HD.guards[1]); } } },

  { id: 'candado', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, '2 GUARDIAS', 45.5, 47.1, 140); },
    fn(t: number, u: number, s: Scene) { const L = hdK2(8.4, 1.05, 6.2), i = hdCuts(t, s, [
        { at: s.t0, a: hdK2(6.4, 1.9, 8.0), b: hdK2(7.5, 1.6, 8.5), ta: hdK2(8.4, 1.0, 6.2), fov: 44 },
        { at: 43.85, a: hdK2(8.9, 1.9, 9.4), b: hdK2(8.7, 1.4, 8.2), ta: hdK2(8.4, 0.92, 6.2), fov: 40, ease: 'o', hit: 43.98 },
        { at: 44.7, a: hdK2(5.2, 2.6, 6.8), b: hdK2(6.4, 1.6, 4.6), ta: hdK2(10.4, 1.5, 4), fov: 50, hit: 45.4 },
        { at: 45.95, a: hdK2(8.6, 1.35, 5.6), b: hdK2(9.2, 1.4, 5.1), ta: hdK2(10.6, 1.45, 4.6), fov: 44, ease: 'o', roll: 0.08 },
        { at: 47.15, a: hdK2(4.6, 1.3, 5.6), b: hdK2(-0.6, 1.5, 6.4), ta: hdK2(7.8, 1.5, 4.1), tb: hdK2(3.0, 1.5, 4.3), fov: 48, ease: 'l' }]);
      hdCourt(t, false); HD.gavel.visible = false;
      if (i < 2) { HD.ledge.visible = true; HD.ledge.position.set(L[0], 0, L[2]); HD.lock.visible = true; HD.lock.scale.setScalar(0.75); HD.lock.position.set(L[0], L[1] + p3Lerp(0.9, 0, p3Ramp(t, 42.75, 43.35)), L[2]); HD.lock.rotation.y = 0.35 * Math.sin(t * 2.5); HD.lock.pose(1); HD.hand.visible = t < 44.0; HD.hand.rotation.y = -2.2; const ho = p3Ramp(t, 43.4, 43.8) * 2; HD.hand.position.set(L[0] + 0.1 + ho, HD.lock.position.y + 0.42, L[2] - 0.1); hdSet(HD.lockGlow, [L[0], L[1], L[2] + 0.1], 1.6, 1.6, 0.06 + 0.3 * Math.max(0, 1 - Math.abs(t - 44.0) / 0.3)); return; }
      const cl = p3Ramp(t, 45.15, 45.4), bang = t > 45.9 ? 0.05 * Math.abs(Math.sin(t * 13)) : 0; HD.wcDoor.rotation.y = -1.3 * (1 - cl) - bang; for (const [k, z] of [[0, 3.8], [1, 4.3]] as [number, number][]) { const x = p3Lerp(8.2 + k * 0.7, 11.9, p3Clamp((t - 44.6) / 0.6)); if (x < 11.6) hdManAt(t, hdK2(x, 0, z), Math.PI / 2, 1, HD.guards[k]); }
      if (t > 45.35) { HD.lock.visible = true; HD.lock.scale.setScalar(0.5); HD.lock.position.set(...hdK2(10.5 - bang, 1.5, 4.72)); HD.lock.rotation.y = -Math.PI / 2; HD.lock.pose(1 - p3Ramp(t, 46.1, 46.25)); hdSet(HD.lockGlow, hdK2(10.4, 1.5, 4.72), 1.2, 1.2, 0.5 * Math.max(0, 1 - Math.abs(t - 46.25) / 0.4)); }
      if (i === 2) { hdManAt(t, hdK2(9.0, 0, 5.4), 1.9); HD.man.armR.rotation.x = -1.5 * p3Ramp(t, 45.0, 45.35); HD.man.armL.rotation.x = HD.man.armR.rotation.x; } if (i === 4) hdManAt(t, hdK2(p3Lerp(8.4, 3.4, p3Clamp((t - 47.15) / 1.5)), 0, 4.3), -Math.PI / 2 + 0.2, 0.7); } },

  { id: 'aeropuerto', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, '5 HORAS', 48.9, 49.95, 160); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdA2(-20, 3.0, 13), b: hdA2(-20, 3.0, 9.8), ta: hdA2(-20, 3.0, 5), fov: 44, roll: 0.05 },
        { at: 49.95, a: hdA2(-7, 1.0, 9), b: hdA2(-1.5, 1.4, 8), ta: hdA2(-5, 1.4, 1), tb: hdA2(1.2, 1.6, 0), fov: 52, whip: 0.7 },
        { at: 50.75, a: hdA2(-3, 1.6, 9), b: hdA2(-11, 8.5, 19), ta: hdA2(1.5, 1.6, 0), tb: hdA2(0.6, 2.6, -3), fov: 52 }]);
      if (i === 0) { HD.clock.visible = true; HD.clock.position.set(...hdA2(-20, 3.0, 5)); HD.clock.pose(10 + 5 * p3Ramp(t, s.t0, 49.85)); return; }
      HD.plane.spin(t, 1); HD.stairs.visible = true; HD.stairs.position.set(...hdA2(1.9, 0, -3.4)); const x = p3Lerp(-6, 1.2, p3Clamp((t - 49.95) / 0.75)); if (i === 1) { hdManAt(t, hdA2(x, 0, 0.6), Math.PI / 2, 0, HD.man, 1); hdManAt(t, hdA2(x - 1.1, 0, 1.2), Math.PI / 2, 0, HD.guards[0], 1); hdManAt(t, hdA2(x - 1.6, 0, 0), Math.PI / 2, 0, HD.guards[1], 1); } else hdGuardGrab(t, hdA2(1.2, 0, 0.6), 0);
      const k = p3Ramp(t, 49.95, 50.8); hdPolice(t, [[hdA2(p3Lerp(14, 5.6, k), 0, 2.6), -2.0], [hdA2(p3Lerp(-18, -4.6, k), 0, 4.2), 1.8]]); } },

  { id: 'fuga3', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, 'FUGA 3', 51.85, 53.6, 170); hdSignT(w, 'IRLANDA', 55.85, 56.45, 150); hdSignT(w, 'SIN PLACAS', 60.35, 61.1, 140); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: [-17.5, 8.2, 0.4], b: [-15.8, 3.4, 1.4], ta: [-20, 6.0, -9.6], tb: [-20, 2.6, -7], fov: 58, roll: -0.08 },
        { at: 52.95, a: [-16, 0.8, 1], b: [-6, 1.3, 11], ta: [-19, 1.6, -5], tb: [-10.5, 1.5, 5], fov: 48, ease: 'l' },
        { at: 54.45, a: [HD_M[0] + 2.6, 6.0, 9], b: [HD_M[0] - 1.6, 7.2, 8], ta: HD_MAP(860, 1080), tb: HD_MAP(400, 900), fov: 60 },
        { at: 55.75, a: hdI2(9, 9, 16), b: hdI2(4, 3.2, 11), ta: hdI2(0, 4, -20), tb: hdI2(0, 2.4, -8), fov: 52 },
        { at: 56.5, a: hdI2(-0.4, 1.7, 3.4), b: hdI2(-0.8, 1.6, 2.9), ta: hdI2(-1, 1.22, 0.4), fov: 42, ease: 'o' },
        { at: 57.5, orb: [hdI2(-0.2, 0, 0), 6.2, 1.2, 2.0, -0.5, 0.45], ta: hdI2(-0.1, 1.5, 0), fov: 48 },
        { at: 58.9, a: hdI2(4.0, 1.2, 20), b: hdI2(1.0, 1.5, 11.8), ta: hdI2(-1, 1.2, 4), tb: hdI2(-1.1, 1.2, 4), fov: 54, ease: 'o', hit: 59.5 },
        { at: 60.2, a: hdI2(0.8, 0.9, 8.6), b: hdI2(0.2, 0.75, 7.4), ta: hdI2(0, 0.42, 4.4), fov: 42, ease: 'o', roll: 0.06, hit: 60.36 }]);
      if (i === 0) { if (t < 52.15) hdClimb(t, HD.man, -20, 5.4); else hdJump(t, 52.15, HD.man, -20); return; } if (i === 1) { const k = (t - 52.95) / 1.5; hdManAt(t, [p3Lerp(-19, -10, k), 0, p3Lerp(-5, 5.5, k)], 0.7, 0, HD.man, 1); return; }
      if (i === 2) { HD.trail.visible = true; const n = Math.floor(240 * p3Clamp((t - 54.5) / 1.1)), A = HD_MAP(880, 1090), B = HD_MAP(255, 900); for (let k = 0; k < 240; k++) { const q = k / 239; if (k < n && k % 6 < 4) HD.trail.put(k, p3Lerp(A[0], B[0], q), p3Lerp(A[1], B[1], q) + Math.sin(q * Math.PI) * 1.3, 0.12, 1); else HD.trail.hide(k); } HD.trail.done(); const q = n / 240; hdSet(HD.dots[0], [p3Lerp(A[0], B[0], q), p3Lerp(A[1], B[1], q) + Math.sin(q * Math.PI) * 1.3, 0.3], 1.5, 1.5, 1); return; }
      hdLight('dusk'); hdFlags(); if (i < 6) { HD.saleCar.visible = true; HD.saleCar.position.set(...hdI2(1.4, 0, -2.2)); HD.saleCar.rotation.y = 0.5; hdManAt(t, hdI2(-1, 0, 0), 0.15); }
      if (i === 4) { HD.nameTag.visible = true; const f = p3Clamp((t - 56.75) / 0.3); HD.nameTag.position.set(...hdI2(-1, 1.45, 0.32)); HD.nameTag.scale.set(0.8 * Math.max(0.03, Math.abs(Math.cos(f * Math.PI))), 0.8, 1); HD.nameTex.paint(f < 0.5 ? 'ALFRED HINDS' : 'WILLIAM BISHOP'); }
      if (i === 5) { HD.saleCar.position.set(...hdI2(2.2, 0, -3.6)); hdManAt(t, hdI2(-0.75, 0, 0), 1.4); HD.man.armR.rotation.x = -1.3 - 0.25 * Math.sin(t * 10); hdManAt(t, hdI2(0.45, 0, 0), -1.4, 0, HD.jury[2]); HD.jury[2].armR.rotation.x = -1.3 + 0.25 * Math.sin(t * 10); }
      if (i >= 6) { const z = p3Lerp(-8, 2.2, p3Ramp(t, 58.7, 59.5)); HD.saleCar.visible = true; HD.saleCar.position.set(HD_IR[0], 0, HD_IR[2] + z); HD.saleCar.rotation.y = Math.PI; hdPlateOf(t); if (i === 6) { hdPolice(t, [[hdI2(p3Lerp(-14, -3.6, p3Ramp(t, 58.8, 59.45)), 0, 5.4), 2.0]]); hdManAt(t, hdI2(-1.7, 0, 4.6), 0.9, 0, HD.guards[0]); HD.guards[0].armR.rotation.x = -2.0; } } } },

  { id: 'leyes', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, 'ESTUDIÓ LEYES', 62.45, 64.4, 125); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdC2(-1.8, 2.9, 4.6), b: hdC2(-0.8, 1.7, 2.6), ta: hdC2(0.6, 1.2, -0.6), fov: 50 },
        { at: 62.4, orb: [hdC2(0, 0, -0.5), 4.0, 0.9, 2.5, 0.55, -0.45], ta: hdC2(0, 1.2, -0.6), fov: 48 },
        { at: 64.55, a: hdK2(-3.4, 1.3, -3.2), b: hdK2(-1.4, 1.5, -1.6), ta: hdK2(0, 1.6, 1.6), fov: 46, whip: 0.7 },
        { at: 65.6, a: hdK2(0.8, 5.2, 4), b: hdK2(0, 5.0, 1.6), ta: hdK2(0, 5.0, -3), fov: 44, ease: 'o' },
        { at: 66.55, a: hdK2(3.0, 1.0, 1.8), b: hdK2(-0.8, 1.3, 0.2), ta: hdK2(0, 3.0, -7), tb: hdK2(0, 3.1, -7.2), fov: 66, roll: 0.06 },
        { at: 68.05, a: hdK2(2.8, 3.7, -3.6), b: hdK2(1.9, 3.2, -4.2), ta: hdK2(0.9, 2.8, -6.4), fov: 44, hit: 68.75 },
        { at: 68.85, a: hdK2(0.2, 2.4, 5.8), b: hdK2(0, 2.4, 5.3), ta: hdK2(0, 2.35, 3), fov: 42, ease: 'o', hit: 68.98 }]);
      if (i < 2) { if (i === 0) hdManAt(t, hdC2(0.2, 0, -0.5), 0.3); else { hdSit(HD.man, hdC2(0, 0.05, -0.7)); HD.man.armR.rotation.x = -1.2; HD.man.armL.rotation.x = -1.2; HD.man.head.rotation.x = 0.35; hdSet(HD.glints[0], hdC2(0, 1.0, -0.1), 1.2, 1.2, 0.35); hdPages(t, hdC2(0, 0, -0.4), 4.5); } hdBooks(t, i ? 62.4 : 1e9, HD_C); if (i) { HD.openBook.visible = true; HD.openBook.position.set(...hdC2(0, 0.98, -0.12)); HD.openBook.rotation.set(-0.9, 0, 0); } return; }
      hdCourt(t); hdHands(HD.man, t); if (i === 3) { HD.clock.visible = true; HD.clock.position.set(...hdK2(0, 5, -3)); HD.clock.pose(9 + 3 * p3Clamp((t - 65.6) / 0.9)); } if (i === 5) hdStrike(t, 68.75); if (i === 6) hdDocIn(t, 68.6, hdK2(0, 2.4, 3), 'APELACIÓN|PERDIÓ|#b3262d', 68.95); } },

  { id: 'periodico', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, 'LIBRE', 70.6, 71.3, 170); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: [1.8, 0.8, 0.5], b: [-1.2, 1.5, 2.6], ta: [0, 2.8, -10], tb: [0, 1.7, -5], fov: 52 },
        { at: 71.35, orb: [hdS(0, 0, -1.4), 3.6, 1.7, 1.5, -0.7, 0.3], ta: hdS(0, 1.5, -1.4), fov: 44, whip: -0.7 },
        { at: 72.45, a: hdS(0, 2.0, 7.4), b: hdS(0, 2.0, 5.9), ta: hdS(0, 2.0, 2), fov: 42 },
        { at: 73.9, a: hdS(0.35, 2.3, 5.0), b: hdS(0, 2.45, 3.95), ta: hdS(0, 2.42, 2), fov: 42, ease: 'o', roll: -0.07, hit: 74.2 },
        { at: 75.05, a: [3.4, 0.7, -1.2], b: [1.7, 1.0, -2.0], ta: [0, 1.6, -5], fov: 46, whip: 0.8 },
        { at: 76.3, a: [0.4, 2.2, 2.4], b: [0, 2.1, 1.3], ta: [0, 2.1, -1], fov: 42, ease: 'o', hit: 76.55 }]);
      if (i === 0) { HD.gate.pose(p3Ramp(t, 69.6, 70.3)); hdManAt(t, [0, 0, p3Lerp(-10.8, -4.6, p3Clamp((t - 69.67) / 1.7))], 0, 1); if (t > 70.6) { HD.man.armR.rotation.x = -2.8; HD.man.armL.rotation.x = -2.8; } }
      else if (i === 1) { hdLamp(1.3, [0, 1.2, -1]); hdManAt(t, hdS(0, 0, -1.4), 0, 0, HD.det); HD.det.armR.rotation.x = -1.4; HD.det.armL.rotation.x = -1.4; HD.news.visible = true; HD.news.scale.setScalar(0.36); HD.news.position.set(...hdS(0, 1.36, -0.72)); HD.news.rotation.x = -0.15; }
      else if (i < 4) { hdLamp(1.4, [0, 2, 1.8], 4.6); HD.desk.visible = false; HD.bulb.visible = false; HD.news.visible = true; HD.news.position.set(...hdS(0, 2.0, 2)); const k = p3Clamp((t - 72.45) / 0.75), q = Math.pow(1 - k, 2); HD.news.rotation.z = q * 14; HD.news.scale.setScalar(0.1 + 0.9 * (1 - q)); HD.newsPile.visible = true; for (let n = 0; n < 30; n++) { const f = hdFr(t * 0.5 + n * 0.618); HD.newsPile.put(n, HD_S[0] + (hdFr(n * 0.7548) - 0.5) * 9, 6 - f * 6.5, HD_S[2] - 1.5 - hdFr(n * 0.38) * 2.5, 0.35, 0.35, 0.35, t * 2 + n, t + n, n); } HD.newsPile.done(); }
      else { HD.gate.pose(1); hdManAt(t, [0, 0, -5], 0.2); if (i === 4) { HD.news.visible = true; const th = p3Clamp((t - 75.75) / 0.5); HD.news.scale.setScalar(0.36); HD.news.position.set(0.1 + th * 3, 1.35 + th * 1.2, -4.35); HD.news.rotation.set(0, 0.3, -th * 7); HD.man.armR.rotation.x = -1.4 - 0.9 * Math.sin(th * Math.PI); HD.man.armL.rotation.x = -1.4 * (1 - th); } else hdDocIn(t, 76.25, [0, 2.1, -1], 'DEMANDA|VS. DETECTIVE|#1f4fb0', 76.55); } } },

  { id: 'jurado', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, a: hdK2(-5.6, 2.2, -5.2), b: hdK2(-5.4, 2.0, 1.6), ta: hdK2(-9.4, 1.9, -4.2), tb: hdK2(-9.4, 1.8, 0.4), fov: 46, ease: 'l' },
        { at: 78.55, orb: [hdK2(0.9, 0, 1.6), 5.6, 1.4, 2.0, 2.6, 3.5], ta: hdK2(0.9, 1.4, 1.6), fov: 50 },
        { at: 79.6, a: hdK2(-0.6, 3.6, -4.4), b: hdK2(0.2, 3.0, -4.9), ta: hdK2(0.9, 2.75, -6.4), fov: 42, hit: 80.0 },
        { at: 80.12, a: hdK2(0.2, 2.4, 5.8), b: hdK2(0, 2.4, 5.2), ta: hdK2(0, 2.35, 3), fov: 42, ease: 'o', hit: 80.3 }]);
      hdCourt(t, false); HD.dock.visible = i !== 1; hdManAt(t, hdK2(0, 0, 1.6), Math.PI); hdManAt(t, hdK2(1.9, 0, 1.6), Math.PI, 0, HD.det); if (i === 1) { hdHands(HD.man, t); HD.det.armR.rotation.x = -1.5; } hdStrike(t, 80.0); if (i === 3) hdDocIn(t, 80.0, hdK2(0, 2.4, 3), 'VEREDICTO|GANA HINDS|#1e7a3c', 80.25); } },

  { id: 'final', html(w: World, s: Scene) { hdCaps(w, s.t0, s.t1); hdSignT(w, 'NO', 82.04, 83.2, 190); hdSignT(w, 'SÍ', 83.7, 84.8, 190); hdSignT(w, '¿TÚ LE CREES?', 85.15, 87.2, 135); },
    fn(t: number, u: number, s: Scene) { const i = hdCuts(t, s, [
        { at: s.t0, orb: [hdK2(0, 0, 3), 5.0, 2.6, 1.9, 0.7, 0.05], ta: hdK2(0, 1.8, 3), fov: 46, hit: 82.06 },
        { at: 83.3, a: hdK2(-2.6, 1.0, 6.6), b: hdK2(-0.7, 1.4, 6.6), ta: hdK2(0.3, 2.0, 3), fov: 46, ease: 'o', roll: 0.07 },
        { at: 84.75, a: [0.8, 1.1, -13.4], b: [0, 1.7, -14.6], ta: [0, 1.6, -7], tb: [0, 2.2, -4], fov: 48 }]);
      if (i < 2) { hdCourt(t, false); HD.dock.visible = false; HD.scale.visible = true; HD.scale.position.set(...hdK2(0, 0, 3)); HD.scale.scale.setScalar(0.95); HD.scale.pose(0.32 * p3Spring(t, 81.95, 160, 9) * (t > 81.95 ? 1 : 0) - 0.64 * (t > 83.65 ? p3Spring(t, 83.65, 160, 9) : 0)); return; }
      hdLight('dusk'); HD.sky.position.set(0, 0, -10); HD.gateGlow.visible = false; HD.gate.pose(1); hdManAt(t, [0, 0, p3Lerp(-9.2, -4.2, p3Clamp((t - 84.75) / 2.2))], 0, 0.8); hdSet(HD.lockGlow, [0, 1.6, 30], 22, 22, 0.9 * p3Ramp(t, 84.75, 85.6)); } },
], (t, u, shot, s) => { hdRest(t); shot.fn(t, u, s); });
