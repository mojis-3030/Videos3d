// Scenes of "Piscina de PVC en el patio": each one only assembles the world (world3d.ts). Every shot moves the camera.

// ---- HTML on top of the 3D
const pcEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const PC_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const pcPill = (bg: string, fg: string, txt: string, size = 128) => `<div style="font:900 ${size}px/1 ${PC_FONT};letter-spacing:-2px;background:${bg};color:${fg};padding:16px 38px 20px;border-radius:24px;box-shadow:0 12px 0 rgba(0,0,0,0.35);border:6px solid #15161c;white-space:nowrap">${txt}</div>`;
// the hook sign: visible from frame 0 (slams to size), fades at 2.6 s
const pcSign = (w: World, t0: number, slam: boolean) => {
  const box = pcEl(w, 'position:absolute;left:0;top:1250px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:16px;opacity:0',
    pcPill('#ffd23a', '#15161c', '¿UNA PISCINA', 118) + pcPill('#e5484d', '#ffffff', 'CON TUBOS?', 118));
  if (slam) w.tl.fromTo(box, { scale: 1.3, opacity: 1, rotation: -7 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.22, ease: 'back.out(1.8)' }, t0);
  else w.tl.fromTo(box, { opacity: 0, rotation: -3 }, { opacity: 1, rotation: -3, duration: 0.01 }, t0);
  w.tl.to(box, { opacity: 0, scale: 0.85, duration: 0.18 }, 2.6);
};
const pcFlash = (w: World, at: number) => {
  const f = pcEl(w, 'position:absolute;inset:0;background:#fffbe8;opacity:0');
  w.tl.fromTo(f, { opacity: 0 }, { opacity: 0.55, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.3 }, at + 0.04);
};
const pcWarn = (w: World, at: number) => {
  const e = pcEl(w, 'position:absolute;left:0;top:1260px;width:1080px;display:flex;justify-content:center;opacity:0',
    `<div style="display:flex;align-items:center;gap:22px;background:#ffd23a;border:8px solid #15161c;border-radius:28px;padding:18px 40px;box-shadow:0 12px 0 rgba(0,0,0,0.35);font:900 92px/1 ${PC_FONT};color:#15161c;white-space:nowrap">
      <svg width="100" height="90" viewBox="0 0 24 22"><path d="M12 1 23 21H1z" fill="#e5484d" stroke="#15161c" stroke-width="1.6" stroke-linejoin="round"/><rect x="11" y="7.5" width="2" height="7" rx="1" fill="#fff"/><circle cx="12" cy="17.6" r="1.3" fill="#fff"/></svg>VIGILA SIEMPRE</div>`);
  w.tl.fromTo(e, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, at);
  w.tl.to(e, { scale: 1.05, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, at + 0.5);
};
const pcSave = (w: World, at: number) => {
  const icon = `<svg width="92" height="112" viewBox="0 0 24 30"><path d="M3 2h18v26l-9-6.5L3 28z" fill="#ffd23a" stroke="#15161c" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const e = pcEl(w, 'position:absolute;left:0;top:1330px;width:1080px;display:flex;justify-content:center;opacity:0',
    `<div style="display:flex;align-items:center;gap:28px;background:#2f6fde;border:6px solid #15161c;border-radius:30px;padding:18px 46px;box-shadow:0 12px 0 rgba(0,0,0,0.35);font:900 116px/1 ${PC_FONT};color:#fff">${icon}GUÁRDALO</div>`);
  w.tl.fromTo(e, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(2)' }, at);
  w.tl.to(e, { scale: 1.07, duration: 0.3, yoyo: true, repeat: 2, ease: 'sine.inOut' }, at + 0.45);
};
// a bigger step label ("PASO 1/5") so it reads on a phone
const pcBigLabel = () => { if (document.getElementById('pc-style')) return; const st = document.createElement('style'); st.id = 'pc-style';
  st.textContent = '.label { font-size: 44px !important; padding: 14px 34px !important; top: 172px !important; border: 4px solid #15161c; letter-spacing: 2px !important; }'; document.head.appendChild(st); };

// ---- shared states
const PC_BOTTOM: PcPlan = { cb: PC_DONE, lb: PC_DONE, sb: PC_DONE, tb: PC_DONE, pc: PC_DONE, pm: PC_DONE };
// the finished pool: frame, blanket, tarp folded, clips, water at h
const pcPool = (t: number, h = 0.3) => {
  pcFrame(t, PC_ALL); PC.blanket.pose(1); PC.tarp.visible = true; PC.tarp.pose(0, [1, 1, 1, 1]); PC.clips.visible = true; PC.clips.pose(t, PC_DONE); PC.water.level(h);
};
// glints dancing on the water
const pcGlints = (t: number, h: number, n = 8) => { for (let i = 0; i < n; i++) {
  const r = PC.rings[i], ph = (t * 0.9 + i * 0.618) % 1, s = Math.sin(Math.PI * ph) * 0.6;
  r.visible = s > 0.02; r.scale.set(0.22 * s, 0.22 * s, 1); r.position.set(-0.35 + ((i * 0.37) % 0.7), 0.03 + h, -0.85 + ((i * 0.53) % 1.7));
} };

const PC_SHOTS = [
  // hook-up: the thermometer rises to red under a glaring sun; the sign is there from frame 0
  { id: 'hook', html(w: World, s: Scene) { pcBigLabel(); pcSign(w, 0, true); },
    fn(t: number, u: number, s: Scene) {
      pcLook([p3Lerp(0.6, 0.35, u), p3Lerp(0.45, 0.55, u), p3Lerp(3.3, 2.9, u)], [0, 0.5, 0], 42, t);
      PC.thermo.visible = true; PC.thermo.pose(p3Ramp(t, s.t0, s.t0 + 1.4));
      PC.glare.visible = true; PC.glare.position.set(-0.8, 2.3, -2.2); PC.glare.scale.setScalar(1.4 * (1 + 0.08 * Math.sin(t * 7)));
      pcShow(PC.lab.deg, t, s.t0 + 1.0, [0.36, 0.78, 0.1], 0.9);
    } },
  // orbit-reveal around the finished pool; pop + flash on "agua"
  { id: 'reveal', html(w: World, s: Scene) { pcSign(w, s.t0, false); pcFlash(w, pcK(s, 'agua')); },
    fn(t: number, u: number, s: Scene) {
      const k = 1 - Math.exp(-(t - s.t0) * 2.2), ag = pcK(s, 'agua');
      pcOrbit(t, p3Lerp(-1.1, 0.35, k), 3.9, 2.25, [0, -0.05, 0], 40);
      pcPool(t); pcToys(t, 0.3, -99); pcGlints(t, 0.3);
      PC.frame.scale.setScalar(t > ag ? 1 + 0.05 * Math.exp(-(t - ag) * 6) * Math.sin((t - ag) * 14) : 1);
    } },
  // rows-top: tubes drop in a row on the lawn
  { id: 'tubos', fn(t: number, u: number, s: Scene) {
      pcLook([p3Lerp(0.15, 0.05, u), p3Lerp(2.6, 2.4, u), p3Lerp(1.9, 1.75, u)], [0, 0, 0.05], 40, t);
      pcRow(PC.row1.slice(0, 8), t, pcK(s, 'tubos') - 0.2, -0.25, 0.065, 0, 0.05);
      pcShow(PC.lab.inch, t, pcK(s, 'pvc'), [0.22, 0.2, 0.3], 0.75);
    } },
  // rows-top: corners, T's, the folded tarp
  { id: 'piezas', fn(t: number, u: number, s: Scene) {
      pcLook([p3Lerp(0.1, 0, u), p3Lerp(2.6, 2.45, u), p3Lerp(1.9, 1.78, u)], [0, 0, 0.0], 40, t);
      const o = pcK(s, 'ocho'), c = pcK(s, 'cuatro'), l = pcK(s, 'lona');
      PC.c3.forEach((x: any, i: number) => { const off = pcFall(t, o + 0.1 + i * 0.05, 0.3); x.visible = off !== null; x.position.set(-0.27 + (i % 4) * 0.12, 0.03 + (off ?? 0), -0.32 + Math.floor(i / 4) * 0.12); x.rotation.set(0, 0.5, 0); });
      PC.cT.forEach((x: any, i: number) => { const off = pcFall(t, c + 0.1 + i * 0.06, 0.3); x.visible = off !== null; x.position.set(-0.21 + i * 0.12, 0.03 + (off ?? 0), 0.02); x.rotation.set(0, 0.4, 0); });
      pcShow(PC.lab.x8, t, o + 0.45, [0.27, 0.18, -0.26], 0.75); pcShow(PC.lab.x4, t, c + 0.35, [0.3, 0.18, 0.02], 0.75);
      const off = pcFall(t, l + 0.1, 0.5); PC.pack.visible = off !== null; PC.pack.position.set(-0.03, 0.04 + (off ?? 0), 0.3); PC.pack.rotation.set(0, 0.15, 0); PC.pack.scale.setScalar(0.7);
      pcShow(PC.lab.tarp, t, pcK(s, 'tres'), [0.3, 0.2, 0.32], 0.8);
    } },
  // rows-top: twelve 1 m tubes, six 40 cm posts
  { id: 'corte', fn(t: number, u: number, s: Scene) {
      pcLook([p3Lerp(0.12, 0.02, u), p3Lerp(3.0, 2.85, u), p3Lerp(2.2, 2.05, u)], [0, 0, 0.12], 40, t);
      pcRow(PC.row1, t, pcK(s, 'doce') - 0.15, -0.5, 0.06, -0.08, 0.04);
      pcRow(PC.row4, t, pcK(s, 'seis') - 0.1, 0.36, 0.06, -0.08, 0.05);
      pcShow(PC.lab.x12, t, pcK(s, 'doce') + 0.4, [0.12, 0.2, -0.2], 0.8); pcShow(PC.lab.m1, t, pcK(s, 'doce') + 0.7, [-0.08, 0.25, -0.62], 0.8);
      pcShow(PC.lab.x6, t, pcK(s, 'seis') + 0.25, [0.24, 0.2, 0.5], 0.8); pcShow(PC.lab.c40, t, pcK(s, 'c40'), [-0.08, 0.25, 0.78], 0.8);
    } },
  // build-orbit: bottom corners, long halves, short sides
  { id: 'base', fn(t: number, u: number, s: Scene) {
      pcOrbit(t, p3Lerp(0.22, 0.42, u), 4.2, p3Lerp(2.3, 2.45, u), [0, 0.05, 0], 40);
      const d = pcK(s, 'dos'), o = pcK(s, 'uno');
      pcFrame(t, { cb: pcK(s, 'rect'), lb: d, sb: o }, 0.1);
      pcShow(PC.lab.m2, t, d + 0.35, [0.68, 0.18, 0.1], 0.8); pcShow(PC.lab.m1b, t, o + 0.3, [0, 0.18, 1.18], 0.8);
    } },
  // build-orbit: the T's, corner posts, middle posts
  { id: 'postes', fn(t: number, u: number, s: Scene) {
      pcOrbit(t, p3Lerp(0.42, 0.62, u), 4.2, p3Lerp(2.45, 2.55, u), [0, 0.12, 0], 40);
      const ce = pcK(s, 'centro'), tt = pcK(s, 't');
      pcFrame(t, { cb: PC_DONE, lb: PC_DONE, sb: PC_DONE, tb: tt, pc: pcK(s, 'esq'), pm: pcK(s, 'mid') }, 0.1);
      if (t > ce && t < tt + 0.6) pcGlow(t, [4, 5], ce, 1 - p3Ramp(t, tt, tt + 0.6));
    } },
  // kick: the top rectangle drops in piece by piece; flash when it's done
  { id: 'arriba', html(w: World, s: Scene) { pcFlash(w, pcK(s, 'repite') + 0.95); },
    fn(t: number, u: number, s: Scene) {
      const re = pcK(s, 'repite'), dn = re + 0.95, d = t > dn ? Math.exp(-(t - dn) * 5) : 0;
      pcOrbit(t, p3Lerp(-0.25, -0.1, u), 4.0 - 0.3 * d, 2.4, [0, 0.15, 0], 40 - 4 * d, 0.05 * d * Math.sin((t - dn) * 12));
      pcFrame(t, { ...PC_BOTTOM, top: re }, 0.05);
      if (t > dn) pcGlow(t, [6, 7, 8, 9, 10, 11], dn, 1);
    } },
  // crane: the frame lifts, the blanket unrolls, the frame lands; the tarp drops in
  { id: 'lona', fn(t: number, u: number, s: Scene) {
      pcOrbit(t, p3Lerp(0.3, 0.45, u), 3.7, p3Lerp(2.9, 2.75, u), [0, 0.1, 0], 40);
      const ma = pcK(s, 'manta'), me = pcK(s, 'mete');
      pcFrame(t, PC_ALL); PC.frame.position.y = 0.3 * Math.sin(Math.PI * p3Ramp(t, ma - 0.4, ma + 1.6));
      PC.blanket.pose(p3Ramp(t, ma, ma + 1.1));
      const dr = pcFall(t, me, 0.8); PC.tarp.visible = dr !== null; PC.tarp.pose(dr ?? 0, [0, 0, 0, 0]);
    } },
  // close-rim: flaps fold over the rim, clips pop
  { id: 'dobla', fn(t: number, u: number, s: Scene) {
      pcLook(pcMix([1.25, 1.05, 2.05], [1.7, 1.45, 2.75], u), [0.12, 0.3, 0.45], 40, t);
      const en = pcK(s, 'encima');
      pcFrame(t, PC_ALL); PC.blanket.pose(1); PC.tarp.visible = true;
      PC.tarp.pose(0, [0, 1, 2, 3].map((i) => p3Ramp(t, en + i * 0.12, en + 0.45 + i * 0.12)));
      PC.clips.visible = true; PC.clips.pose(t, pcK(s, 'pinzas'), 0.07);
    } },
  // crane: the hose fills it; label 30 cm; toys splash in, flash
  { id: 'agua', html(w: World, s: Scene) { pcFlash(w, pcK(s, 'ya')); },
    fn(t: number, u: number, s: Scene) {
      pcOrbit(t, p3Lerp(0.45, 0.62, u), 3.4, p3Lerp(2.3, 2.1, u), [0, 0.08, 0], 40);
      const ya = pcK(s, 'ya'), h = 0.3 * p3Ramp(t, s.t0 + 0.1, ya - 0.2);
      pcPool(t, h); PC.hose.visible = true; PC.hose.pose(t, h < 0.299);
      pcShow(PC.lab.c30, t, pcK(s, 'treinta'), [0.68, 0.45, 0.55], 0.8);
      pcToys(t, h, ya); if (t > ya) pcGlints(t, h);
    } },
  // slow push on the pool; the warning card
  { id: 'seguridad', html(w: World, s: Scene) { pcWarn(w, pcK(s, 'nunca')); },
    fn(t: number, u: number, s: Scene) {
      pcOrbit(t, p3Lerp(-0.35, -0.25, u), p3Lerp(3.6, 3.2, u), 2.3, [0, -0.12, 0], 40);
      pcPool(t); pcToys(t, 0.3, -99); pcGlints(t, 0.3, 5);
    } },
  // top-down: crane up above the pool; GUÁRDALO
  { id: 'cierre', html(w: World, s: Scene) { pcSave(w, pcK(s, 'guarda')); },
    fn(t: number, u: number, s: Scene) {
      const k = p3Smooth(u);
      pcLook(pcMix([0.6, 3.0, 2.8], [0.04, 5.1, 1.1], k), [0, 0.1, 0.38], 40, t);
      pcPool(t); pcToys(t, 0.3, -99); pcGlints(t, 0.3);
    } },
];
pcShots(PC_SHOTS, (t, u, shot, s) => { pcRest(t); PC.frame.scale.setScalar(1); shot.fn(t, u, s); });
