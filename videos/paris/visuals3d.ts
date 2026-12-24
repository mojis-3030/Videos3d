// Scenes of «La ciudad falsa»: each one only assembles the world (world3d.ts).
const paW = (i: number) => WORDS[i].t0;
const paStyle = () => { if (document.getElementById('pa-style')) return; const st = document.createElement('style'); st.id = 'pa-style';
  st.textContent = `.label, .title { display: none !important; }
  .pa-c { position:absolute; left:60px; width:960px; top:1080px; text-align:center; font:700 84px/1.1 Fredoka, sans-serif; color:#fff; -webkit-text-stroke:12px #1a1c26; paint-order:stroke fill; text-shadow:0 6px 0 #1a1c26, 0 12px 24px rgba(0,0,0,0.35); }
  .pa-c span { display:inline-block; margin:0 12px; } .pa-c span.on { color:#ffd21f; }
  .pa-l { position:absolute; left:0; width:1080px; text-align:center; font:400 128px/1 'Lilita One', Fredoka, sans-serif; color:#ffd21f; -webkit-text-stroke:15px #14234a; paint-order:stroke fill; text-shadow:0 9px 0 #14234a, 0 16px 30px rgba(0,0,0,0.3); }`; document.head.appendChild(st); };
const paCaps = (w: World, from: number, to: number) => { paStyle(); const ws = WORDS.filter((x) => x.t0 >= from - 0.05 && x.t0 < to - 0.02); const chunks: (typeof ws)[] = []; let cur: typeof ws = [];
  ws.forEach((x) => { cur.push(x); if (cur.length >= 3 || cur.map((c) => c.w).join(' ').length >= 15 || /[,.?!:…]$/.test(x.w)) { chunks.push(cur); cur = []; } }); if (cur.length) chunks.push(cur);
  chunks.forEach((ch, ci) => { const t1 = ci + 1 < chunks.length ? Math.min(chunks[ci + 1][0].t0 - 0.02, ch[ch.length - 1].t1 + 0.7) : Math.min(to, ch[ch.length - 1].t1 + 0.7);
    const e = document.createElement('div'); e.className = 'pa-c'; e.innerHTML = ch.map((x) => `<span>${x.w}</span>`).join(''); w.titles.appendChild(e);
    w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.12, ease: 'back.out(2)' }, Math.max(from, ch[0].t0 - 0.04)); w.tl.set(e, { opacity: 0 }, t1);
    const sp = e.querySelectorAll('span'); ch.forEach((x, k) => { w.tl.set(sp[k], { className: 'on' }, x.t0); if (k + 1 < ch.length) w.tl.set(sp[k], { className: '' }, ch[k + 1].t0); }); }); };
// a yellow sign that pops in (at 0 it is already there: the hook must be readable in the first frame)
const paSignT = (w: World, txt: string, at: number, until: number, size = 128, top = 300) => { paStyle(); const e = document.createElement('div'); e.className = 'pa-l'; e.style.cssText = `top:${top}px; font-size:${size}px`; e.textContent = txt; w.titles.appendChild(e);
  if (at <= 0) w.tl.fromTo(e, { opacity: 1, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 0);
  else { w.tl.set(e, { opacity: 0 }, 0); w.tl.fromTo(e, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' }, at); }
  w.tl.to(e, { opacity: 0, scale: 0.85, duration: 0.12 }, until); };

// ---- camera: a list of cuts; each lasts until the next one
interface PaCut { at: number; a?: Vec3; b?: Vec3; ta: Vec3; tb?: Vec3; fov?: number; fov2?: number; roll?: number; ease?: 's' | 'o' | 'l'; whip?: number; hit?: number; orb?: [Vec3, number, number, number, number, number] }   // orb: center, radius, y0, y1, angle0, angle1
const paCuts = (t: number, s: Scene, cuts: PaCut[]) => { let i = 0; while (i + 1 < cuts.length && t >= cuts[i + 1].at) i++;
  const c = cuts[i], end = i + 1 < cuts.length ? cuts[i + 1].at : s.t1, d = t - c.at, u = p3Clamp(d / Math.max(0.1, end - c.at));
  const k = c.ease === 'l' ? u : c.ease === 'o' ? 0.85 * (1 - Math.pow(1 - p3Clamp(d / 0.4), 3)) + 0.15 * u : p3Smooth(u);
  const pos: Vec3 = c.orb ? [c.orb[0][0] + Math.sin(p3Lerp(c.orb[4], c.orb[5], k)) * c.orb[1], p3Lerp(c.orb[2], c.orb[3], k), c.orb[0][2] + Math.cos(p3Lerp(c.orb[4], c.orb[5], k)) * c.orb[1]] : paMix(c.a!, c.b || c.a!, k);
  const tg = paMix(c.ta, c.tb || c.ta, k);
  if (c.whip) { const q = c.whip * Math.pow(1 - p3Clamp(d / 0.28), 3), dx = tg[0] - pos[0], dz = tg[2] - pos[2]; tg[0] += -dz * q; tg[2] += dx * q; }
  const sh = c.hit ? 0.09 * Math.max(0, 1 - Math.max(0, t - c.hit) / 0.35) * (t >= c.hit ? 1 : 0) : 0;
  paLook(pos, tg, p3Lerp(c.fov || 44, c.fov2 || c.fov || 44, k), t, c.roll || 0, sh); return i; };


// ---- small pieces of action
const paCount = (t: number, a: number, b: number) => p3Clamp((t - a) / (b - a));
const paDark = () => { PA.focus = null; };
const paFocus = (p: Vec3, key = 30, rim = 1) => { PA.focus = p; PA.keyK = key; PA.rimK = rim; };
// lights running along the wooden train, so it seems to move
const paRun = (t: number, v = 9) => PA.cars.forEach((c: any, i: number) => c.wins.forEach((w: THREE.Mesh, k: number) => ((w.material as THREE.MeshBasicMaterial).opacity = 0.22 + 0.78 * p3Clamp(1.6 * Math.sin((i * 8 + k) * 0.55 - t * v) + 0.5))));
const paFieldLamps = (f: (i: number) => number) => PA.fieldLamps.forEach((g: any, i: number) => { const k = f(i); (g.bulb.halo.material as THREE.SpriteMaterial).opacity = 0.8 * Math.min(1, k); g.bulb.halo.visible = k > 0.02; g.bulb.halo.scale.set(2.2 * (0.5 + 0.5 * k), 2.2 * (0.5 + 0.5 * k), 1); });
const paHam = (t: number, who: any) => { who.armR.rotation.x = -1.7 - 0.8 * Math.max(0, Math.sin(t * 13)); who.armL.rotation.x = -1.3; if (who === PA.crew[0]) PA.hammer.visible = true; };
const paFleet = (t: number, p: Vec3, ry: number, sc = 1, gap = 30, n = 3) => { for (let i = 0; i < n; i++) { const g = PA.gothas[i], a = i === 0 ? 0 : i === 1 ? -1 : 1, bx = a * gap, bz = -Math.abs(a) * gap * 0.8; g.visible = true; g.scale.setScalar(sc); g.position.set(p[0] + Math.cos(ry) * bx + Math.sin(ry) * bz, p[1] + Math.abs(a) * gap * 0.12 + Math.sin(t * 1.3 + i * 2) * 0.5 * sc, p[2] - Math.sin(ry) * bx + Math.cos(ry) * bz); g.rotation.set(0, ry, 0.05 * Math.sin(t * 1.1 + i)); g.spin(t); } };
const paBeams = (t: number) => PA.searchl.forEach((b: any, i: number) => { b.visible = true; b.rotation.set(Math.PI + 0.42 * Math.sin(t * 0.9 + i * 1.7), 0, 0.42 * Math.cos(t * 0.75 + i * 2.3)); });
const paBoom = (t: number, L: [number, Vec3, number][]) => { let n = 0; PA.smoke.visible = true; L.forEach(([at, p, sc], i) => { const d = t - at, h = PA.booms[i]; const k = d < 0 ? 0 : Math.max(0, 1 - d / 0.55); paSet(h, paAdd(p, 0, sc * 0.4, 0), sc * (1 + 2.4 * Math.min(1, Math.max(0, d) * 3)), sc * (1 + 2.4 * Math.min(1, Math.max(0, d) * 3)), k); if (k > 0) { PA.flash.intensity = Math.max(PA.flash.intensity, 9000 * k); PA.flash.position.set(p[0], p[1] + sc, p[2]); }
  for (let q = 0; q < 8; q++) { if (d < 0) { PA.smoke.hide(n++); continue; } const a = q * 2.4, g = Math.min(1, d * 1.6), z = sc * (0.14 + 0.2 * g) * (0.6 + paFr(q * 0.37) * 0.7); PA.smoke.put(n++, p[0] + Math.sin(a) * sc * 0.35 * g, p[1] + sc * (0.1 + d * 0.38) * (0.5 + paFr(q * 0.61)), p[2] + Math.cos(a) * sc * 0.35 * g, z, z, z, q, d, 0); } }); while (n < 70) PA.smoke.hide(n++); PA.smoke.done(); };
const paFar = (t: number) => { PA.far.visible = true; for (let i = 0; i < 44; i++) { const gap = i % 9 === 8; if (gap) { PA.far.hide(i); continue; } const x = -240 + ((i * 7 + t * 46) % 480); PA.far.put(i, PA_B[0] + x * 0.55 + 20, 22, PA_B[2] + 1330, 1); } PA.far.done(); };
const paConfetti = (t: number, c: Vec3, R = 14, H = 12) => PA.confM.forEach((S: any, m: number) => { S.visible = true; for (let i = 0; i < 150; i++) { const n = i + m * 150, f = paFr(t * (0.13 + 0.07 * paFr(n * 0.3)) + n * 0.618034); S.put(i, c[0] + (paFr(n * 0.7548) - 0.5) * R + Math.sin(t * 2 + n) * 0.4, c[1] + H * (1 - f), c[2] + (paFr(n * 0.3819) - 0.7) * R * 1.8, 1, 1, 1, t * 5 + n, t * 3 + n * 2, n); } S.done(); });
const paFlagsOn = (t: number) => { PA.flags.visible = true; const G = PA.flags.geometry.attributes.position; for (let i = 0; i < G.count; i++) { const x = G.getX(i) + 0.95; G.setZ(i, 0.16 * x * Math.sin(x * 3.2 - t * 6)); } G.needsUpdate = true; for (let i = 0; i < 28; i++) { const s = i % 2 ? 1 : -1; PA.flags.put(i, PA_ST[0] + s * 9.6, 5.7 + (i % 3 === 0 ? 10.2 : 0), PA_ST[2] + 11 - Math.floor(i / 2) * 7.6, 1, 1, 1, 0, s > 0 ? Math.PI : 0, 0.12 * Math.sin(t * 2 + i)); } PA.flags.done(); };
const paPapersIn = (t: number, c: Vec3, R = 10) => { PA.papers.visible = true; for (let i = 0; i < 60; i++) { const f = paFr(t * 0.22 + i * 0.618034); PA.papers.put(i, c[0] + (f - 0.5) * R * 1.6, c[1] + 0.2 + Math.abs(Math.sin(t * 1.7 + i)) * 1.8 * paFr(i * 0.37), c[2] + (paFr(i * 0.7548) - 0.5) * R, 1, 1, 1, t * 3 + i, t * 2 + i, i); } PA.papers.done(); };
const paFire = (t: number, t0: number) => PA.glints.forEach((s: any, i: number) => { const b = Math.floor(i / 12), at = t0 + b * 0.42, d = t - at; if (d < 0 || d > 1.3) { s.visible = false; return; } const a = (i % 12) * Math.PI / 6, c = [[-150, 330, -40], [140, 290, -60], [-90, 250, 60], [170, 370, -120], [0, 400, -80]][b], q = 62 * (1 - Math.exp(-d * 3)); paSet(s, paBx(c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q - 14 * d * d, c[2]), 17, 17, 1 - d / 1.3); });
const paStandCrew = (t: number) => { paManAt(t, [-6, 0, 4.4], 0.4, 0, PA.crew[1]); paManAt(t, [7.4, 0, 2.4], -0.8, 0, PA.crew[2]); for (const c of [PA.crew[1], PA.crew[2]]) paHam(t + 0.2, c); };
const paBare = () => { PA.stuff.forEach((o: any) => (o.visible = false)); PA.fakes.forEach((g: any) => (g.visible = false)); PA.station.forEach((g: any) => (g.visible = false)); PA.props.visible = false; };
const paRoom = (o: Vec3, k = 26) => { paLight('room'); PA.warm.intensity = k; PA.warm.position.set(...o); };
const PA_NIGHT = () => paLight('night', 220, 2300);

paShots([
  { id: 'gancho', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, 'CIUDAD FALSA', 0, 3.95, 140); paSignT(w, '¡BOMBARDÉENLA!', 4.95, 6.15, 118); },
    fn(t: number, u: number, s: Scene) { PA.yard.visible = true; paLight('dusk', 60, 700); const i = paCuts(t, s, [
        { at: 0, a: [15, 1.5, 9], b: [6, 2.6, 13], ta: [-2, 7.5, -18], tb: [0, 8.5, -18], fov: 60, ease: 'l' },
        { at: 1.65, orb: [[30, 0, -20.6], 5.6, 1.1, 2.4, 2.9, 1.9], ta: [30, 1.7, -20.4], fov: 52, whip: 0.7 },
        { at: 2.7, a: [50, 5, 4], b: [48, 9, -37], ta: [30, 9, -18], tb: [28, 7, -20], fov: 58 },
        { at: 4.15, a: [1.6, 0.5, 9.4], b: [3.6, 0.45, 8.2], ta: [2.8, 3.4, 2], tb: [2.8, 6.2, -2], fov: 58, roll: 0.07 },
        { at: 5.2, a: [10, 118, 30], b: [2, 74, 12], ta: [0, 0, -30], fov: 54, ease: 'o', roll: -0.15 }]);
      paManAt(t, [2.8, 0, 3.4], i === 3 ? 0.2 : 0.1); PA.man.armR.rotation.x = -2.5; if (i === 3) { PA.man.armL.rotation.x = -2.5; PA.man.head.rotation.x = -0.5; paFocus([2.8, 1.4, 3.4], 18, 0.7); paFleet(t, [4, 27, -46 + (t - 4.15) * 42], 0, 1, 22); } if (i === 0) { paFocus([2.8, 1.4, 3.4], 18, 0.7); paStandCrew(t); }
      if (i === 1) { paManAt(t, [30, 0, -20.7], 0.25, 0, PA.crew[0]); paHam(t, PA.crew[0]); paFocus([30, 1.4, -20.7], 20, 0.8); } if (i === 2) { paManAt(t, [40, 0, -24], 0.4, 0, PA.crew[1]); paHam(t, PA.crew[1]); } if (i === 4) paFleet(t, [-16 + (t - 5.2) * 16, 46, 10 - (t - 5.2) * 22], 2.5, 1, 24); } },

  { id: 'estacion', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, '0 PASAJEROS', 9.05, 10.55, 135); paSignT(w, 'VACÍO', 13.9, 14.9, 170); },
    fn(t: number, u: number, s: Scene) { const i = paCuts(t, s, [
        { at: s.t0, a: [17, 1.2, 6], b: [9, 2.0, 10], ta: [2, 5, -18], tb: [0, 9, -18], fov: 60, hit: 7.5 },
        { at: 8.35, a: [-19, 2.7, -11.6], b: [-9, 2.4, -11.6], ta: [2, 3.0, -12.2], tb: [12, 3.2, -12.2], fov: 58, ease: 'l' },
        { at: 9.55, a: [-8.2, 1.3, -10.4], b: [-6.0, 1.7, -11.2], ta: [-5, 1.5, -14.6], fov: 50, ease: 'o' },
        { at: 10.6, a: [-12, 1.2, 1.5], b: [-8, 2.0, 4], ta: [4, 3.0, -9], tb: [0, 3.2, -9], fov: 60, hit: 11.75 },
        { at: 12.0, a: [-17, 2.6, -3.4], b: [9, 2.9, -3.2], ta: [-11, 2.9, -8.8], tb: [16, 2.9, -8.8], fov: 56, ease: 'l' },
        { at: 13.2, a: [36, 2.8, -0.8], b: [31.6, 2.7, -14.2], ta: [22, 2.7, -8.8], tb: [20, 2.6, -8.9], fov: 54 }]);
      if (i === 0) { paLight('dusk', 60, 700); const k = p3Clamp((t - 6.35) / 1.1), rx = -1.45 * (1 - k * k); PA.station.forEach((g: any) => { g.position.z = -18 - (g === PA.station[1] ? 0.12 : 0); g.rotation.x = rx; }); PA.props.visible = k >= 1; PA.train.visible = false; [-7, -2.5, 2.5, 7].forEach((x, q) => { paManAt(t, [x, 0, -4.5 + 3 * k], Math.PI, 0.6, PA.crew[q + 1]); PA.crew[q + 1].armR.rotation.x = -1.5; PA.crew[q + 1].armL.rotation.x = -1.5; }); paFocus([0, 1.4, -2], 14, 0.6); return; }
      PA.station.forEach((g: any) => (g.rotation.x = 0)); if (i === 1) { PA.train.visible = false; } if (i === 2) { PA.train.visible = false; paPapersIn(t, [-5, 0.9, -13], 5); paFocus([-5, 1.6, -14.4], 12, 0.7); }
      if (i >= 3) paFieldLamps(() => 0.5); if (i === 3) { PA.train.position.x = 70 * Math.pow(1 - p3Clamp((t - 10.55) / 1.2), 2); [-3, 3].forEach((x, q) => { paManAt(t, [x + PA.train.position.x * 0.4, 0, -5.6], -Math.PI / 2, PA.train.position.x > 0.3 ? 1 : 0, PA.crew[q + 1]); PA.crew[q + 1].armR.rotation.x = -1.4; }); paFocus([0, 2, -6], 16, 0.7); } if (i >= 3) paRun(t); } },

  { id: 'lamparas', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, 'A PROPÓSITO', 20.0, 21.1, 140); },
    fn(t: number, u: number, s: Scene) { const off = (i: number) => (i % 4 === 1 ? 1 : 1 - p3Ramp(t, 17.6 + i * 0.04, 17.8 + i * 0.04)), dim = 1 - 0.75 * p3Ramp(t, 18.7, 19.5); const i = paCuts(t, s, [
        { at: s.t0, a: [-23, 1.5, 6.2], b: [1, 2.1, 7.4], ta: [-14, 2.4, -2], tb: [10, 3.0, -4], fov: 56, ease: 'l' },
        { at: 17.35, a: [2, 15, 31], b: [0, 8, 24], ta: [0, 6, -14], fov: 58 },
        { at: 18.65, a: [3.6, 2.2, 3.6], b: [2.75, 2.2, 2.5], ta: [2.05, 2.1, 0.4], fov: 44, ease: 'o' },
        { at: 19.95, orb: [[1.2, 0, 0.7], 3.6, 0.9, 1.3, -0.5, 0.35], ta: [1.3, 1.75, 0.6], fov: 48, roll: -0.06 }]);
      PA.yard.visible = i !== 0; paFieldLamps((k) => (t < 17.35 ? p3Ramp(t, 15.4 + k * 0.13, 15.5 + k * 0.13) : off(k) * dim)); PA.filM.emissiveIntensity = 6 * dim; const g = t < 17.35 ? 1 : 1 - 0.6 * p3Ramp(t, 17.6, 19.3); PA.fakeM.forEach((m: any) => (m.emissiveIntensity = 1.1 * g)); PA.staM.emissiveIntensity = 1.1 * g; paLamps(0.25 + 0.75 * g); paRun(t);
      const x = i === 0 ? p3Lerp(-22, 3, p3Clamp((t - 15.2) / 2.1)) : 1.2; paManAt(t, i === 0 ? [x, 0, 2.6] : [1.2, 0, 0.7], i === 0 ? 1.4 : i === 3 ? 0.1 : 1.35, i === 0 ? 1 : 0); PA.man.armR.rotation.x = i === 3 ? -0.2 : -2.1; paFocus([x, 1.5, i === 0 ? 2.6 : 0.7], 14, 0.8); if (i === 3) PA.man.head.rotation.y = 0.3 * Math.sin((t - 20) * 2); } },

  { id: 'guerra', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, '1918', 21.4, 23.2, 200); paSignT(w, 'ENERO', 28.9, 29.4, 150); },
    fn(t: number, u: number, s: Scene) { const i = paCuts(t, s, [
        { at: s.t0, a: paBx(330, 460, 760), b: paBx(150, 150, 560), ta: paBx(-60, 40, 0), tb: paBx(-20, 105, 0), fov: 54 },
        { at: 23.3, a: paBx(-60, 20, 330), b: paBx(-30, 26, 300), ta: paBx(-20, 150, 0), tb: paBx(20, 200, 60), fov: 60, roll: 0.06 },
        { at: 25.05, orb: [paBx(60, 300, 420), 30, 306, 298, 2.4, 0.9], ta: paBx(60, 300, 420), fov: 52 },
        { at: 26.1, a: paBx(130, 420, 470), b: paBx(70, 350, 380), ta: paBx(-60, 0, -60), tb: paBx(-90, 0, -90), fov: 56, hit: 26.6 },
        { at: 27.0, a: paSx(3.4, 1.3, 13), b: paSx(1.2, 1.6, 9), ta: paSx(-0.8, 3.6, -10), tb: paSx(0, 5.4, -14), fov: 60, hit: 27.95 },
        { at: 29.35, a: paSx(-2.4, 0.75, 4.9), b: paSx(0.3, 1.0, 5.3), ta: paSx(0, 0.2, 0.5), tb: paSx(0, 0.45, -1), fov: 52 },
        { at: 30.7, a: paSx(0.6, 1.0, 6.6), b: paSx(0, 1.9, 10), ta: paSx(0, 1.3, -3), fov: 54, ease: 'l' }]);
      if (i < 4) { PA_NIGHT(); paBeams(t); paU.on.value = i === 0 ? 0.75 : 0.35; if (i === 1) paFleet(t, paBx(62 - (t - 23.3) * 14, 172, -40 + (t - 23.3) * 120), 0.1, 2.4, 34); if (i === 2) { paFleet(t, paBx(60, 300, 420), Math.PI + 0.3, 1, 26); paFocus(paBx(60, 301, 420), 10, 0.55); PA.searchl.forEach((b: any) => (b.visible = true)); }
        if (i === 3) { paFleet(t, paBx(40 - (t - 26.1) * 30, 285, 300 - (t - 26.1) * 60), Math.PI + 0.45, 1.6, 26); paBoom(t, [[26.45, paBx(-110, 10, -20), 42], [26.7, paBx(-160, 10, -330), 60], [26.85, paBx(150, 10, -300), 50]]); } return; }
      if (i === 4) { const o = 1 - p3Ramp(t, 27.3, 28.0); PA.hausM.forEach((m: any, k: number) => (m.emissiveIntensity = 1.3 * (1 - p3Ramp(t, 27.2 + k * 0.18, 27.35 + k * 0.18)) + 0.02)); paLamps(0.05 + 0.95 * o); for (let k = 0; k < 14; k++) { const z = -26 + (k % 7) * 4.2 + (t - 27) * 4.4, x = -5 + (k * 2.7) % 10; paManAt(t + k * 0.21, paSx(x, 0, z), 0.1 * Math.sin(k), 0, PA.crowd[k], 1); } paFocus(paSx(0, 1.3, -4), 9, 0.6); paFleet(t, paSx(-6, 48, -80 + (t - 27) * 34), 0, 1.3, 24); paBoom(t, [[27.95, paSx(1, 0, -112), 26], [28.6, paSx(-4, 0, -124), 30]]); return; }
      PA.hausM.forEach((m: any) => (m.emissiveIntensity = 0.03)); paLamps(0.0); PA.candles.visible = PA.flames.visible = true; let L = 0; for (let k = 0; k < 60; k++) { const a = k * 2.39996, q = 0.35 * Math.sqrt(k), x = PA_ST[0] + Math.cos(a) * q, z = PA_ST[2] + 0.4 + Math.sin(a) * q * 0.8, on = t > 29.35 + k * 0.022; PA.candles.put(k, x, 0.2, z, 1, 0.7 + 0.7 * paFr(k * 0.37), 1); if (on) { L++; PA.flames.put(k, x, 0.42 + 0.21 * (paFr(k * 0.37) - 0.5), z, 0.8 + 0.2 * Math.sin(t * 13 + k), 1.7 + 0.3 * Math.sin(t * 17 + k), 0.8); } else PA.flames.hide(k); } PA.candles.done(); PA.flames.done(); PA.warm.intensity = 0.32 * L * (1 + 0.06 * Math.sin(t * 15)); PA.warm.position.set(...paSx(0, 1.1, 0.6));
      for (let k = 0; k < 9; k++) { paManAt(t, paSx(-3.6 + k * 0.9, 0, -3.4 - (k % 2) * 0.9), 0, 0, PA.crowd[k]); PA.crowd[k].head.rotation.x = 0.55; PA.crowd[k].body.rotation.x = 0.12; } paFocus(paSx(0, 1.4, -3.6), 2.5, 0.35); PA.moon.intensity = 0.22; PA.hemi.intensity = 0.32; } },

  { id: 'pilotos', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, 'SIN RADAR', 32.6, 33.8, 150); },
    fn(t: number, u: number, s: Scene) { PA_NIGHT(); const gp: Vec3 = paBx(150 - (t - s.t0) * 9, 330, 560 - (t - s.t0) * 26), on = p3Ramp(t, 36.95, 37.7); const G = (x: number, y: number, z: number): Vec3 => { const c = Math.cos(Math.PI + 0.33), q = Math.sin(Math.PI + 0.33); return [gp[0] + x * c + z * q, gp[1] + y, gp[2] - x * q + z * c]; }; const i = paCuts(t, s, [
        { at: s.t0, a: G(4.4, 4.4, -8.4), b: G(2.6, 3.2, -7.0), ta: G(-0.5, -1.5, 10), fov: 58 },
        { at: 32.6, a: G(1.6, 1.7, 3.4), b: G(0.9, 1.5, 2.7), ta: G(0, 1.15, -0.4), fov: 46, ease: 'o', roll: 0.08 },
        { at: 33.85, a: G(-1.6, 4.8, -2.2), b: G(-1.1, 3.6, 2.6), ta: G(-0.5, -14, 10), tb: G(-0.4, -26, 13), fov: 62 },
        { at: 36.05, a: paBx(520, 210, 480), b: paBx(300, 150, 170), ta: paBx(260, 0, 0), tb: paBx(20, 0, -230), fov: 58, ease: 'l' },
        { at: 36.95, a: paBx(330, 260, 420), b: paBx(300, 330, 520), ta: paBx(20, 30, -40), fov: 56, ease: 'o' }]);
      if (i < 3) { paFleet(t, gp, Math.PI + 0.33, 1, 34); PA.pilots[0].rotation.y = i === 1 ? 0.7 * Math.sin((t - 32.6) * 3) : 0; paFocus(G(0, 1, 0), i === 1 ? 9 : 5, i === 1 ? 0.6 : 0.4); paU.on.value = 0.3; } else { paU.on.value = 0.06 + 0.94 * on; PA.cityLampM.emissiveIntensity = 0.1 + 3.4 * on; } PA.pilots[1].rotation.x = i === 2 ? 0.35 : 0; } },

  { id: 'locura', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, '¡HAZ OTRA!', 43.06, 44.0, 160); },
    fn(t: number, u: number, s: Scene) { paRoom(paHx(0, 4.0, 0.4), 34); const i = paCuts(t, s, [
        { at: s.t0, a: paHx(3.6, 4.6, 7.2), b: paHx(1.4, 2.7, 4.6), ta: paHx(0, 2.2, -2), fov: 58 },
        { at: 39.3, a: paHx(-0.4, 1.5, 0.2), b: paHx(0.2, 1.75, -0.5), ta: paHx(0.6, 1.95, -2.2), fov: 48, ease: 'o', roll: -0.09, hit: 39.8 },
        { at: 40.9, orb: [paHx(-1.45, 0, 0), 2.7, 2.7, 2.1, 0.6, -0.4], ta: paHx(-1.45, 1.15, 0), fov: 50 },
        { at: 42.95, a: paHx(0.4, 3.6, 2.5), b: paHx(0.2, 4.0, 2.7), ta: paHx(0, 1.1, -0.1), fov: 60, ease: 'o', hit: 43.35 }]);
      [-2.5, -0.9, 0.6, 2.2].forEach((x, k) => { paManAt(t, paHx(x, 0, -2.25), 0, 0, PA.off[k]); PA.off[k].head.rotation.y = k === 2 ? 0 : (0.6 - x) * 0.18; if (k !== 2 || i !== 1) PA.off[k].armR.rotation.x = -0.9 - 0.15 * Math.sin(t * 4 + k); }); if (i === 1) { PA.off[2].armR.rotation.x = -2.9 * p3Ramp(t, 39.35, 39.7); PA.off[2].body.position.y = 0.05 * Math.abs(Math.sin(t * 10)); } paFocus(i >= 2 ? paHx(-0.4, 1.3, 0) : paHx(0.5, 1.5, -2.2), 7, 0.35);
      if (i === 2) { PA.modLamps.visible = true; for (let k = 0; k < 46; k++) { const p = PA_SEINE.getPointAt((k + 0.5) / 46), q = 1 - 0.0 * k; PA.modLamps.put(k, PA_H[0] - 1.45 + p3Clamp(p.x / 700, -1.3, 1.3), 1.25, PA_H[2] + p3Clamp(p.z / 560, -1.17, 1.17) + (k % 2 ? 0.1 : -0.1), q); } PA.modLamps.done(); }
      if (t > 42.95) { PA.modB.visible = true; const k = 1 - Math.pow(1 - p3Clamp((t - 43.0) / 0.4), 3); PA.modB.position.set(...paHx(-1.45 + 2.9 * k, 1.1 + 0.55 * Math.sin(k * Math.PI), 0)); PA.modB.pose(0.0, 0, 0, 0); } } },

  { id: 'copiar', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, 'LA MISMA CURVA', 48.15, 50.2, 118); },
    fn(t: number, u: number, s: Scene) { paRoom(paHx(0.4, 4.0, 0.6), 34); const O = paHx(1.45, 1.1, 0); const i = paCuts(t, s, [
        { at: s.t0, orb: [O, 2.5, 2.3, 1.8, -0.5, 0.5], ta: paAdd(O, 0, 0.12, 0), fov: 50 },
        { at: 45.65, a: paAdd(O, 2.0, 1.25, 0.6), b: paAdd(O, 1.65, 0.85, 0.2), ta: paAdd(O, 0.92, 0.12, -0.85), fov: 50, ease: 'o' },
        { at: 46.25, a: paAdd(O, 0.0, 1.2, 0.7), b: paAdd(O, -0.45, 0.8, 0.35), ta: paAdd(O, -0.9, 0.1, -0.8), fov: 50, ease: 'o', roll: 0.05 },
        { at: 47.3, a: paHx(-1.45, 3.5, 1.3), b: paHx(1.45, 3.5, 1.3), ta: paHx(-1.45, 1.1, 0), tb: paHx(1.45, 1.1, 0), fov: 60 },
        { at: 48.9, a: paHx(0, 4.0, 2.6), b: paHx(0, 4.4, 2.0), ta: paHx(0, 1.1, -0.05), fov: 60 }]);
      PA.modB.visible = true; PA.modB.position.set(...O); PA.modB.pose(paCount(t, 44.4, 45.5), p3Spring(t, 45.68, 220, 13), p3Spring(t, 46.28, 220, 13), p3Spring(t, 46.9, 220, 13)); const gl = i >= 3 ? 1.1 + 0.9 * Math.abs(Math.sin(t * 5)) : 0.9; for (const m of [PA.modA, PA.modB]) (m.rv.material as THREE.MeshStandardMaterial).emissiveIntensity = gl;
      [-2.5, -0.9, 0.6, 2.2].forEach((x, k) => { paManAt(t, paHx(x, 0, -2.25), 0, 0, PA.off[k]); PA.off[k].head.rotation.x = 0.3; PA.off[k].armR.rotation.x = -1.1; }); paFocus(paHx(1.0, 1.3, 0), 7, 0.3); } },

  { id: 'italiano', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, 'JACOPOZZI', 53.2, 54.4, 160); },
    fn(t: number, u: number, s: Scene) { const L = p3Ramp(t, 51.2, 51.5), i = paCuts(t, s, [
        { at: s.t0, a: paWx(-3.6, 3.8, -1.5), b: paWx(1.6, 2.6, -1.1), ta: paWx(-2.6, 3.0, -3.5), tb: paWx(2.4, 2.4, -3.5), fov: 52, ease: 'l' },
        { at: 51.55, orb: [paWx(0, 0, -1.7), 3.9, 1.3, 2.0, -0.75, 0.3], ta: paWx(0, 1.65, -1.7), fov: 50 },
        { at: 53.15, a: paWx(0.7, 1.5, 1.4), b: paWx(0.35, 1.7, 0.5), ta: paWx(0.1, 1.75, -1.7), fov: 46, ease: 'o', roll: 0.07, hit: 53.3 }]);
      paRoom(paWx(0.3, 2.3, -0.4), 3 + 11 * L); PA.shelfM.emissiveIntensity = 0.12 + 0.75 * L; paManAt(t, paWx(0, 0, -1.9), i === 2 ? 0.05 : 0.1 * Math.sin(t)); PA.man.armR.rotation.x = -1.75; PA.bigBulb.visible = true; PA.bigBulb.scale.setScalar(0.62); PA.bigBulb.position.set(...paWx(0.42, 1.85, -1.22)); PA.bigBulb.halo.scale.set(1.0 + 0.1 * Math.sin(t * 9), 1.0, 1); (PA.bigBulb.halo.material as THREE.SpriteMaterial).opacity = 0.7 * L; PA.filM.emissiveIntensity = 6 * L; paFocus(paWx(0, 1.5, -1.9), 5, 0.3); } },

  { id: 'prueba', html(w: World, s: Scene) { const m = document.createElement('div'); m.style.cssText = 'position:absolute; left:0; top:0; width:1080px; height:1920px; background: radial-gradient(circle at 540px 900px, transparent 455px, #05060c 480px)'; w.titles.appendChild(m); w.tl.set(m, { opacity: 0 }, 0); w.tl.set(m, { opacity: 1 }, 57.2); w.tl.set(m, { opacity: 0 }, 58.05); paCaps(w, s.t0, s.t1); },
    fn(t: number, u: number, s: Scene) { const E = (x: number, y: number, z: number): Vec3 => [PA_B[0] + x, 116 + y, PA_B[2] + 28 + z]; const i = paCuts(t, s, [
        { at: s.t0, a: [-20, 2.2, 3], b: [16, 8, 8], ta: [-10, 3, -9], tb: [4, 3, -9], fov: 58 },
        { at: 55.85, a: E(2.0, 2.4, -4.6), b: E(0.7, 2.3, -3.6), ta: E(0, 1.6, 4), fov: 58 },
        { at: 57.2, a: E(0.3, 1.7, 1.4), b: E(0.3, 1.7, 1.4), ta: [PA_B[0] + 20, 21, PA_B[2] + 1330], fov: 14, fov2: 8, ease: 'o' },
        { at: 58.05, a: paBx(26, 125, 62), b: paBx(130, 150, 330), ta: paBx(0, 117, 26), tb: paBx(0, 130, 0), fov: 52, ease: 'o' }]);
      if (i === 0) { paRun(t, 12); paFieldLamps(() => 0.35); paManAt(t, [2, 0, -3.4], 0.4, 0); paFocus([2, 1.5, -3.4], 14, 0.7); return; }
      paLight('night', 220, i === 2 ? 5000 : 2600); paU.on.value = 0.22; PA.cityLampM.emissiveIntensity = 1; paFar(t); if (i !== 2) { paManAt(t, E(0.25, 0, -0.35), 0); PA.man.armR.rotation.x = -1.55; PA.man.head.rotation.x = 0.05; paManAt(t, E(-1.15, 0, -0.1), 0.15, 0, PA.off[0]); PA.off[0].armR.rotation.x = -1.5 * p3Ramp(t, 56.3, 56.7); paFocus(E(-0.3, 1.4, -0.2), 5, 0.5); } } },

  { id: 'fin', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, '¡FIN DE LA GUERRA!', 62.3, 63.35, 108); paSignT(w, 'NUNCA SE USÓ', 64.35, 65.65, 130); },
    fn(t: number, u: number, s: Scene) { const i = paCuts(t, s, [
        { at: s.t0, a: [-28, 1.4, 4], b: [-31, 6.5, -2], ta: [-36, 5, -18], tb: [-36, 9.5, -18], fov: 58 },
        { at: 60.65, orb: [[-34, 0, -17], 27, 9, 15, 0.7, 1.35], ta: [-30, 7, -20], fov: 56 },
        { at: 61.95, a: paSx(0.9, 40.2, 5.4), b: paSx(-0.7, 41.0, 4.4), ta: paSx(0, 41.4, 0), fov: 54, hit: 62.3 },
        { at: 62.65, a: paSx(-3.6, 1.0, 9), b: paSx(2.6, 3.6, 11), ta: paSx(0, 3.0, -6), tb: paSx(0, 5.0, -10), fov: 60 },
        { at: 63.4, a: [-12, 1.3, 7], b: [-5, 2.2, 10], ta: [4, 6, -18], fov: 58 },
        { at: 64.3, a: [0, 5, 16], b: [4, 40, 52], ta: [0, 7, -18], tb: [0, 0, -36], fov: 56 }]);
      const half = () => PA.fakes.forEach((g: any, k: number) => (g.visible = k < 6)); if (i < 2) { paLight('dusk', 60, 700); half(); PA.fakes.forEach((g: any, k: number) => { if (k > 3) g.visible = false; }); PA.scaf.visible = true; PA.scaf.position.set(-34 , 0, -18); PA.ladder.visible = true; PA.ladder.position.set(-26.5, 0, -17.8); PA.yard.visible = true; [[-36, 3.5, 0], [-32, 6.9, 1], [-30, 0, 2], [-38.5, 6.9, 3]].forEach(([x, y, q]) => { paManAt(t, [x, y, q === 2 ? -13 : -16.6], Math.PI, 0, PA.crew[q]); paHam(t + q * 0.3, PA.crew[q]); }); paFocus([-34, 5, -16.6], 14, 0.7); return; }
      if (i === 2) { paLight('day', 200, 2500); PA.bell.visible = PA.belfry.visible = true; PA.bell.position.set(...paSx(0, 42.2, 0)); PA.bell.rotation.z = 0.75 * Math.sin((t - 61.95) * 7.5); PA.belfry.position.set(...paSx(0, 40.4, 0)); paConfetti(t, paSx(0, 36, 0), 12, 12); return; }
      if (i === 3) { paLight('day', 80, 500); paLamps(0); paFlagsOn(t); paConfetti(t, paSx(0, 0, 3), 16, 13); for (let k = 0; k < 26; k++) { const x = -6 + (k % 9) * 1.5, z = 3 - Math.floor(k / 9) * 2.6 - (k % 2) * 0.8; paManAt(t, paSx(x, 0.26 * Math.abs(Math.sin(t * 7 + k * 1.3)), z), 0.4 * Math.sin(k * 2), 0, PA.crowd[k]); PA.crowd[k].armR.rotation.x = -2.7 + 0.3 * Math.sin(t * 9 + k); PA.crowd[k].armL.rotation.x = k % 2 ? -2.6 + 0.3 * Math.sin(t * 8 + k) : -0.3; } return; }
      paLight('night', 60, 700); PA.fakes.forEach((g: any, k: number) => (g.visible = k % 3 !== 1)); PA.fakeM.forEach((m: any) => (m.emissiveIntensity = 0.05)); PA.staM.emissiveIntensity = 0.05; for (const m of [...PA.fakeM, PA.staM]) (m.color as THREE.Color).set('#7f88a6'); paLamps(0); paFieldLamps(() => 0); PA.filM.emissiveIntensity = 0; PA.cars.forEach((c: any) => c.wins.forEach((x: any) => (x.material.opacity = 0.05))); PA.yard.visible = true; paPapersIn(t, [0, 0, 1], 16); } },

  { id: 'secreto', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, '1920', 66.85, 68.65, 170, 190); },
    fn(t: number, u: number, s: Scene) { const i = paCuts(t, s, [
        { at: s.t0, a: [48, 2.4, -34], b: [44, 5, -38], ta: [26, 7, -20], tb: [14, 6, -20], fov: 58 },
        { at: 66.75, a: [0, 3.6, 13.2], b: [0, 3.4, 11.2], ta: [0, 3.1, 6], fov: 44, hit: 67.35 },
        { at: 68.7, a: [-6, 0.35, 9], b: [4, 1.0, 8], ta: [6, 2.6, -40], tb: [2, 3.4, -40], fov: 60 },
        { at: 69.7, a: [2, 3, 14], b: [0, 26, 36], ta: [0, 3, -30], tb: [0, 0, -30], fov: 56 }]);
      if (i === 0) { PA.fakes.forEach((g: any, k: number) => (g.position.y = -26 * p3Ramp(t, 65.8 + (k % 5) * 0.12, 66.7 + (k % 5) * 0.12))); PA.props.visible = t < 65.95; paLamps(0.3); paManAt(t, [36, 0, -35], -0.8, 1, PA.crew[1]); paManAt(t, [33.6, 0, -34], -0.8, 1, PA.crew[2]); paFocus([35, 1.5, -34.5], 14, 0.8); return; }
      paBare(); PA.train.visible = false; PA.cable.visible = false; PA.fieldLamps.forEach((g: any) => (g.visible = false)); if (i === 1) { paLight('dusk', 60, 700); PA.news.visible = true; const k = p3Clamp((t - 66.75) / 0.6), q = Math.pow(1 - k, 2); PA.news.position.set(0, 2.88, 6); PA.news.rotation.z = q * 13; PA.news.scale.setScalar(0.1 + 1.1 * (1 - q)); paPapersIn(t, [0, 1, 2], 10); paFocus([0, 3, 6], 10, 0.2); } else paLight('day', 120, 900); } },

  { id: 'vuelve', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, '1925', 72.45, 74.1, 200); paSignT(w, '250.000 BOMBILLAS', 76.75, 78.4, 108); },
    fn(t: number, u: number, s: Scene) { const i = paCuts(t, s, [
        { at: s.t0, orb: [[0, 0, 4], 5.2, 0.8, 1.5, 0.9, -0.2], ta: [0, 1.6, 4], fov: 50 },
        { at: 72.3, a: paBx(1.6, 2.2, 214), b: paBx(0.8, 1.5, 200), ta: paBx(0, 16, 100), tb: paBx(0, 40, 60), fov: 60 },
        { at: 74.2, a: paBx(30, 1.2, 120), b: paBx(4, 1.0, 96), ta: paBx(0, 90, 0), tb: paBx(0, 150, 0), fov: 70, roll: 0.06 },
        { at: 75.8, orb: [paBx(0, 0, 160), 7.6, 1.6, 3.0, 0.95, -0.35], ta: paBx(0, 1.4, 159), fov: 54 },
        { at: 78.15, a: paBx(2.6, 2.4, 189.4), b: paBx(1.7, 2.1, 188.3), ta: paBx(-0.25, 1.75, 184.3), fov: 46, ease: 'o' }]);
      if (i === 0) { paBare(); PA.train.visible = false; PA.cable.visible = false; PA.fieldLamps.forEach((g: any) => (g.visible = false)); paLight('dusk', 120, 900); paManAt(t, [0, 0, 4], 0.1 + 0.3 * (t - s.t0)); paFocus([0, 1.4, 4], 16, 0.8); return; }
      PA_NIGHT(); paU.on.value = 0.12; PA.cityLampM.emissiveIntensity = 0.7; paLamps(0.55); if (i === 1) { const z = 196 - (t - 72.3) * 2.0; paManAt(t, paBx(-0.4, 0.4, z), Math.PI, 1); paFocus(paBx(-0.4, 1.8, z), 13, 0.8); } if (i === 2) { paManAt(t, paBx(3.2, 0.4, 90), Math.PI); PA.man.head.rotation.x = -0.6; paFocus(paBx(3.2, 1.8, 90), 13, 0.8); }
      if (i === 3) { PA.crates.visible = true; PA.crates.position.set(...paBx(0, 0.4, 161)); PA.crateM.emissiveIntensity = 0.5 + 2.4 * p3Ramp(t, 76.6, 77.1); PA.warm.intensity = 11 * p3Ramp(t, 76.6, 77.1); PA.warm.position.set(...paBx(0, 3, 161.5)); paManAt(t, paBx(0, 0.4, 160), 0.15); PA.man.armR.rotation.x = -1.2 * p3Ramp(t, 76.5, 76.9); PA.man.armR.rotation.z = 0.6 * p3Ramp(t, 76.5, 76.9); PA.man.armL.rotation.x = PA.man.armR.rotation.x; PA.man.armL.rotation.z = -PA.man.armR.rotation.z; paFocus(paBx(0, 1.8, 160), 10, 0.7); }
      if (i === 4) { PA.board.visible = true; PA.board.position.set(...paBx(0.1, 0.4, 184)); paManAt(t, paBx(-0.85, 0.4, 184.75), 2.2); PA.man.armR.rotation.x = -1.7 * p3Ramp(t, 78.3, 78.8); paFocus(paBx(-0.2, 1.8, 184.5), 10, 0.7); } } },

  { id: 'enciende', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); },
    fn(t: number, u: number, s: Scene) { PA_NIGHT(); const y = 330 * Math.pow(p3Clamp((t - 79.5) / 1.35), 0.9); const i = paCuts(t, s, [
        { at: s.t0, a: paBx(1.3, 2.2, 187.6), b: paBx(1.1, 2.1, 187.2), ta: paBx(-0.15, 1.85, 184.2), fov: 44, hit: 79.42 },
        { at: 79.55, a: paBx(46, 3, 250), b: paBx(14, 30, 330), ta: paBx(0, 70, 0), tb: paBx(0, 150, 0), fov: 60, hit: 79.6 }]);
      paU.on.value = 0.12 + 0.3 * p3Ramp(t, 79.6, 81); PA.cityLampM.emissiveIntensity = 0.7; paLamps(0.55); if (i === 0) { PA.board.visible = true; PA.board.position.set(...paBx(0.1, 0.4, 184)); PA.lever.rotation.x = 2.2 * Math.pow(p3Clamp((t - 79.25) / 0.17), 2); paManAt(t, paBx(-0.85, 0.4, 184.75), 2.2); PA.man.armR.rotation.x = -1.7 + 0.7 * p3Clamp((t - 79.25) / 0.17); paFocus(paBx(-0.2, 1.8, 184.5), 10 + 60 * p3Clamp((t - 79.42) / 0.1), 0.7); return; }
      paTowerLit(y, t); PA.flash.intensity = 8000 * p3Clamp(y / 330); PA.flash.position.set(...paBx(0, Math.min(200, y * 0.6), 60)); } },

  { id: 'final', html(w: World, s: Scene) { paCaps(w, s.t0, s.t1); paSignT(w, '¿HABRÍAS CAÍDO?', 86.2, 87.9, 104); },
    fn(t: number, u: number, s: Scene) { const i = paCuts(t, s, [
        { at: s.t0, orb: [paBx(0, 0, 172), 7.0, 1.0, 1.5, 0.5, -0.15], ta: paBx(0, 5.2, 168), fov: 66 },
        { at: 82.75, a: [-18, 1.7, 7], b: [-10, 2.4, 8.4], ta: [-4, 5, -18], tb: [2, 6, -18], fov: 58, whip: 0.7 },
        { at: 84.15, a: paBx(60, 130, 420), b: paBx(260, 330, 860), ta: paBx(0, 140, 0), tb: paBx(0, 105, 0), fov: 54 }]);
      if (i === 1) { PA.yard.visible = true; paRun(t); paFieldLamps((k) => 0.7 + 0.3 * Math.sin(t * 6 + k)); return; }
      PA_NIGHT(); paTowerLit(330, t); PA.flash.intensity = 4500; PA.flash.position.set(...paBx(0, 120, 70)); PA.beacon.forEach((b: any, k: number) => { b.visible = true; b.rotation.set(Math.PI / 2 + 0.06, 0, t * 0.9 + k * Math.PI, 'YXZ'); b.rotation.order = 'YXZ'; b.rotation.set(-Math.PI / 2 - 0.05, t * 0.9 + k * Math.PI, 0); });
      if (i === 0) { paU.on.value = 0.3; paManAt(t, paBx(0, 0.4, 172), Math.PI + 0.1); PA.man.armR.rotation.z = 0.35; PA.man.armL.rotation.z = -0.35; paFocus(paBx(0, 1.8, 172), 6, 1); } else { const k = p3Ramp(t, 84.5, 86.0); paU.on.value = 0.15 + 1.1 * k; PA.cityLampM.emissiveIntensity = 0.7 + 4 * k; paFire(t, 85.25); } } },
], (t, u, shot, s) => { paRest(t); shot.fn(t, u, s); });
