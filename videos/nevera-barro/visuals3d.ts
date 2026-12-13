// Scenes of "Nevera de barro": each one only assembles the world (world3d.ts). Every shot moves the camera.

// ---- HTML on top of the 3D
const nbEl = (w: World, css: string, html = '') => { const e = document.createElement('div'); e.style.cssText = css; e.innerHTML = html; w.titles.appendChild(e); return e; };
const NB_FONT = "Inter, 'DejaVu Sans', Arial, sans-serif";
const nbPill = (bg: string, fg: string, txt: string, size = 128) => `<div style="font:900 ${size}px/1 ${NB_FONT};letter-spacing:-2px;background:${bg};color:${fg};padding:16px 38px 20px;border-radius:24px;box-shadow:0 12px 0 rgba(0,0,0,0.35);border:6px solid #15161c;white-space:nowrap">${txt}</div>`;
const NB_PLUG = `<svg width="120" height="120" viewBox="0 0 24 24"><path d="M8 2v5M16 2v5" stroke="#15161c" stroke-width="2.4" stroke-linecap="round"/><path d="M5 7h14v4a7 7 0 0 1-14 0z" fill="#fff" stroke="#15161c" stroke-width="2"/><path d="M12 18v4" stroke="#15161c" stroke-width="2.4" stroke-linecap="round"/><path d="M3 3l18 18" stroke="#e5484d" stroke-width="3.2" stroke-linecap="round"/></svg>`;
// the hook sign: visible from frame 0 (slams to size), fades at 3.3 s
const nbSign = (w: World) => {
  const box = nbEl(w, 'position:absolute;left:0;top:1270px;width:1080px;display:flex;flex-direction:column;align-items:center;gap:16px;opacity:0',
    nbPill('#ffd23a', '#15161c', '¿NEVERA', 124) + nbPill('#e5484d', '#ffffff', 'SIN LUZ?', 124));
  w.tl.fromTo(box, { scale: 1.3, opacity: 1, rotation: -7 }, { scale: 1, opacity: 1, rotation: -3, duration: 0.22, ease: 'back.out(1.8)' }, 0);
  w.tl.to(box, { scale: 1.08, duration: 0.14, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 2.98);
  w.tl.to(box, { opacity: 0, scale: 0.85, duration: 0.18 }, 3.45);
};
const nbFlash = (w: World, at: number, op = 0.5) => {
  const f = nbEl(w, 'position:absolute;inset:0;background:#fffbe8;opacity:0');
  w.tl.fromTo(f, { opacity: 0 }, { opacity: op, duration: 0.04 }, at); w.tl.to(f, { opacity: 0, duration: 0.3 }, at + 0.04);
};
const nbCard = (w: World, at: number, inner: string, bg = '#ffd23a', fg = '#15161c', top = 1300, size = 92) => {
  const e = nbEl(w, `position:absolute;left:0;top:${top}px;width:1080px;display:flex;justify-content:center;opacity:0`,
    `<div style="display:flex;align-items:center;gap:22px;background:${bg};border:8px solid #15161c;border-radius:28px;padding:16px 40px;box-shadow:0 12px 0 rgba(0,0,0,0.35);font:900 ${size}px/1 ${NB_FONT};color:${fg};white-space:nowrap">${inner}</div>`);
  w.tl.fromTo(e, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' }, at);
  return e;
};
const NB_SWEAT = `<svg width="110" height="110" viewBox="0 0 24 24"><circle cx="11" cy="13" r="9" fill="#ffd23a" stroke="#15161c" stroke-width="1.6"/><circle cx="8" cy="12" r="1.2" fill="#15161c"/><circle cx="14" cy="12" r="1.2" fill="#15161c"/><path d="M8 17q3 -2 6 0" stroke="#15161c" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M20 2q3 4 0 6.5q-3-2.5 0-6.5z" fill="#4fb3ff" stroke="#15161c" stroke-width="1.2"/></svg>`;
const nbSave = (w: World, at: number) => {
  const icon = `<svg width="92" height="112" viewBox="0 0 24 30"><path d="M3 2h18v26l-9-6.5L3 28z" fill="#ffd23a" stroke="#15161c" stroke-width="2" stroke-linejoin="round"/></svg>`;
  const e = nbEl(w, 'position:absolute;left:0;top:1330px;width:1080px;display:flex;justify-content:center;opacity:0',
    `<div style="display:flex;align-items:center;gap:28px;background:#2f6fde;border:6px solid #15161c;border-radius:30px;padding:18px 46px;box-shadow:0 12px 0 rgba(0,0,0,0.35);font:900 116px/1 ${NB_FONT};color:#fff">${icon}GUÁRDALO</div>`);
  w.tl.fromTo(e, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(2)' }, at);
  w.tl.to(e, { scale: 1.07, duration: 0.3, yoyo: true, repeat: 2, ease: 'sine.inOut' }, at + 0.45);
};
// a bigger step label ("PASO 1/5") so it reads on a phone
const nbBigLabel = () => { if (document.getElementById('nb-style')) return; const st = document.createElement('style'); st.id = 'nb-style';
  st.textContent = '.label { font-size: 44px !important; padding: 14px 34px !important; top: 172px !important; border: 4px solid #15161c; letter-spacing: 2px !important; }'; document.head.appendChild(st); };

// ---- shared states
const NB_R = NB_BIG.rt + 0.01;
// the finished fridge: wet, cloth on, vapor
const nbDone = (t: number, vapor = 1) => { nbFridge(); NB_WET.value = 0.8; NB_WETS.value = 1; NB_WETC.value = 1; NB.cloth.pose(t, 1, NB_BIG.H, NB_R); nbVapor(t, vapor); };
// a pot that drops to (x, z); upside down with flip
const nbDropPot = (pot: any, p: NbPot, t: number, land: number, x: number, z: number, flip = false, y0 = 0) => {
  const off = land <= NB_DONE ? 0 : nbFall(t, land, 0.4); pot.visible = off !== null;
  pot.rotation.set(flip ? Math.PI : 0, 0, 0); pot.position.set(x, y0 + (flip ? p.H : 0) + (off ?? 0), z);
};
const nbCool = (k: number) => { NB.coolGlow.visible = k > 0.01; NB.coolGlow.position.set(0, 0.22, 0.02); NB.coolGlow.scale.set(0.3, 0.3, 1); (NB.coolGlow.material as THREE.SpriteMaterial).opacity = 0.55 * k; };

const NB_SHOTS = [
  // hero-push on the finished fridge; the thermometer drops red -> blue; flash on "¡Sí existe!"
  { id: 'hook', html(w: World, s: Scene) { nbBigLabel(); nbSign(w); nbFlash(w, nbK(s, 'existe'), 0.45); },
    fn(t: number, u: number, s: Scene) {
      const ex = nbK(s, 'existe'), kick = t > ex ? 1 - Math.exp(-(t - ex) * 3) : 0;
      nbOrbit(t, p3Lerp(0.42, 0.3, u) - 0.35 * kick, p3Lerp(2.15, 1.85, u), p3Lerp(0.55, 0.5, u), [0.1, 0.12, 0], 40);
      nbDone(t, 1.2);
      NB.th1.visible = true; NB.th1.position.set(0.37, 0, 0.1); NB.th1.pose(p3Lerp(0.92, 0.35, p3Ramp(t, 0.1, 2.7)), p3Ramp(t, 0.3, 2.7));
      nbShow(NB.lab.cold, t, ex, [0.37, 0.52, 0.1], 1);
    } },
  // orbit: the big pot drops, the small one drops inside it; flash
  { id: 'reveal', html(w: World, s: Scene) { nbFlash(w, nbK(s, 'ollas') + 0.05, 0.4); },
    fn(t: number, u: number, s: Scene) {
      const k = 1 - Math.exp(-(t - s.t0) * 1.6), d = nbK(s, 'dos'), o = nbK(s, 'ollas');
      nbOrbit(t, p3Lerp(-0.9, 0.25, k), 1.75, p3Lerp(0.95, 0.75, k), [0, 0.12, 0], 40);
      nbDropPot(NB.big, NB_BIG, t, d - 0.1, 0, 0);
      const off = nbFall(t, o + 0.05, 0.55); NB.small.visible = off !== null; NB.small.position.set(0, NB_SB + (off ?? 0), 0);
      if (t > o + 0.05) nbGlow(t, [[NB_BIG.rt, NB_BIG.H, 0], [-NB_BIG.rt, NB_BIG.H, 0], [0, NB_BIG.H, NB_BIG.rt]], o + 0.05, 1 - p3Ramp(t, o + 0.6, o + 1.0));
    } },
  // table: the painted pot is crossed out; the big and the small pot drop
  { id: 'macetas', fn(t: number, u: number, s: Scene) {
      nbLook([p3Lerp(0.1, -0.02, u), p3Lerp(1.05, 0.95, u), p3Lerp(2.35, 2.2, u)], [0.02, 0.12, 0.02], 40, t);
      const si = nbK(s, 'sin'), gr = nbK(s, 'grande'), pe = nbK(s, 'pequena');
      const pOff = nbFall(t, s.t0 + 0.25, 0.4), gone = 0;
      NB.painted.visible = pOff !== null && gone < 0.99; NB.painted.position.set(0.2, (pOff ?? 0), 0.24); NB.painted.scale.setScalar(0.55); NB.painted.rotation.set(0, t * 0.4, 0);
      if (gone < 0.99) { nbShow(NB.cross, t, si, [0.2, 0.12, 0.32], 0.7); nbShow(NB.lab.paint, t, si + 0.15, [0.2, 0.3, 0.24]); }
      nbDropPot(NB.big, NB_BIG, t, gr, -0.16, -0.12); nbDropPot(NB.small, NB_SMALL, t, pe, 0.2, -0.16);
      nbShow(NB.lab.big, t, gr + 0.15, [-0.16, 0.44, -0.12]); nbShow(NB.lab.small, t, pe + 0.15, [0.2, 0.34, -0.16]);
    } },
  // table from above: sand bag, watering can, folded cloth drop next to the pots
  { id: 'resto', fn(t: number, u: number, s: Scene) {
      nbLook([p3Lerp(0.02, 0.08, u), p3Lerp(1.75, 1.85, u), p3Lerp(1.3, 1.4, u)], [0.02, 0.02, 0.06], 40, t);
      nbDropPot(NB.big, NB_BIG, t, NB_DONE, -0.2, -0.18); nbDropPot(NB.small, NB_SMALL, t, NB_DONE, 0.24, -0.18);
      const a = nbK(s, 'arena'), w2 = nbK(s, 'agua'), tr = nbK(s, 'trapo');
      const b = nbFall(t, a, 0.4); NB.bag.visible = b !== null; NB.bag.position.set(-0.24, b ?? 0, 0.3);
      const c = nbFall(t, w2, 0.4); NB.can.visible = c !== null; NB.can.position.set(0.25, 0.08 + (c ?? 0), 0.28); NB.can.rotation.set(0, -0.5, 0);
      const f = nbFall(t, tr, 0.4); NB.folded.visible = f !== null; NB.folded.position.set(0.0, f ?? 0, 0.52); NB.folded.rotation.set(0, 0.15, 0);
      nbShow(NB.lab.sand, t, a + 0.15, [-0.24, 0.36, 0.3]); nbShow(NB.lab.water, t, w2 + 0.15, [0.25, 0.32, 0.28]); nbShow(NB.lab.cloth, t, tr + 0.15, [0.0, 0.14, 0.58]);
    } },
  // bottom-up: both pots upside down, the holes glow, corks drop in, a lump of clay
  { id: 'corcho', fn(t: number, u: number, s: Scene) {
      nbOrbit(t, p3Lerp(0.25, 0.05, u), 1.55, p3Lerp(1.45, 1.35, u), [0.02, 0.2, 0.02], 40);
      const ag = nbK(s, 'agujero'), co = nbK(s, 'corcho'), ba = nbK(s, 'barro');
      nbDropPot(NB.big, NB_BIG, t, s.t0 + 0.15, -0.16, -0.05, true); nbDropPot(NB.small, NB_SMALL, t, s.t0 + 0.35, 0.2, 0.1, true);
      const holes: Vec3[] = [[-0.16, NB_BIG.H + 0.01, -0.05], [0.2, NB_SMALL.H + 0.01, 0.1]];
      if (t > ag && t < co + 0.3) nbGlow(t, holes, ag, 1 - p3Ramp(t, co, co + 0.3), 0.12);
      holes.forEach((h, i) => { const c = nbFall(t, co + i * 0.15, 0.3); NB.cork[i].visible = c !== null; NB.cork[i].position.set(h[0], h[1] + 0.008 + (c ?? 0), h[2]); });
      const l = nbFall(t, ba, 0.3); NB.lump.visible = l !== null; NB.lump.position.set(0.16, 0.02 + (l ?? 0), 0.22);
      nbShow(NB.lab.cork, t, co + 0.25, [-0.12, 0.03, 0.32]); nbShow(NB.lab.clay, t, ba + 0.15, [0.16, 0.03, 0.36], 0.9);
    } },
  // cut-front: a sand layer falls into the big pot, the small pot goes down inside, the rims glow at the same height
  { id: 'capa', fn(t: number, u: number, s: Scene) {
      nbLook([p3Lerp(0.15, 0.0, u), p3Lerp(0.5, 0.42, u), p3Lerp(1.95, 1.75, u)], [0, 0.17, 0], 40, t);
      const a = nbK(s, 'arena'), me = nbK(s, 'mete'), mi = nbK(s, 'misma');
      const h = p3Lerp(NB_TH, NB_SB, p3Ramp(t, a, a + 1.1)), pouring = t > a - 0.2 && t < a + 1.1;
      NB.big.visible = true; NB.big.cut(true); NB.sand.pose(h, false, true);
      NB.scoop.visible = t < a + 1.4; NB.scoop.position.set(0.02, 0.62, -0.03); NB.scoop.rotation.set(0, 0, pouring ? -0.55 : -0.1);
      NB.grains.pose(t, pouring, [0.07, 0.585, -0.03], h, 1.6, 0.03);
      const k = p3Ramp(t, me, me + 0.8); NB.small.visible = t > me - 0.3; NB.small.cut(true); NB.small.position.set(0, p3Lerp(0.62, NB_SB, k), 0);
      if (k >= 1) NB.sand.pose(h, true, true);
      if (t > mi) nbGlow(t, [[-NB_BIG.rt, NB_BIG.H, 0.02], [NB_BIG.rt, NB_BIG.H, 0.02], [-NB_SMALL.rt, NB_BIG.H, 0.02], [NB_SMALL.rt, NB_BIG.H, 0.02]], mi, 1, 0.1);
      nbShow(NB.lab.same, t, mi + 0.1, [0, 0.02, 0.3], 1.2);
    } },
  // cut-front, 3/4: a scoop pours a cascade of sand around the gap; the level rises to the top
  { id: 'llena', fn(t: number, u: number, s: Scene) {
      nbLook([p3Lerp(0.3, 0.38, u), p3Lerp(0.7, 0.62, u), p3Lerp(1.55, 1.4, u)], [0, 0.2, 0], 40, t);
      const ll = nbK(s, 'llena'), ha = nbK(s, 'hasta'), h = p3Lerp(NB_SB, NB_TOPS, p3Ramp(t, ll - 0.1, ha + 0.25));
      nbFridge(h, true);
      const side = t < (ll + ha) / 2 ? -1 : 1, x = side * 0.19, on = t > ll - 0.3 && t < ha + 0.25;
      NB.scoop.visible = t < ha + 0.6; NB.scoop.position.set(x - side * 0.06, 0.6, -0.04); NB.scoop.rotation.set(0, side > 0 ? Math.PI : 0, on ? -0.55 : -0.1);
      NB.grains.pose(t, on, [x, 0.575, -0.04], h, 1.7, 0.025);
      nbShow(NB.lab.fill, t, ha, [-0.04, 0.02, 0.32], 0.95);
    } },
  // close-rim: the watering can pours on the sand slowly; the sand and the clay darken
  { id: 'agua', fn(t: number, u: number, s: Scene) {
      nbOrbit(t, p3Lerp(0.45, 0.25, u), 1.6, p3Lerp(0.95, 0.88, u), [-0.05, 0.4, 0], 40);
      const e = nbK(s, 'echa'), d = nbK(s, 'despacio'), b = nbK(s, 'bien');
      nbFridge(); NB_WETS.value = p3Ramp(t, e + 0.2, b + 0.3); NB_WET.value = 0.8 * p3Ramp(t, e + 1.0, s.t1);
      const inn = p3Ramp(t, s.t0, e - 0.1), a = 0.6 * Math.sin((t - e) * 0.9);
      NB.can.visible = true; NB.can.position.set(Math.sin(a) * -0.28 - 0.25 * (1 - inn), 0.58 + 0.2 * (1 - inn), Math.cos(a) * 0.12 - 0.07); NB.can.rotation.set(0, a, -0.58 * inn); NB.can.updateMatrixWorld(true);
      const tp = NB.can.tip.getWorldPosition(new THREE.Vector3());
      NB.dropsW.pose(t, t > e - 0.05, [tp.x, tp.y, tp.z], NB_TOPS, 2.2, 0.035, [0.3 * Math.cos(a), 0, -0.3 * Math.sin(a)]);
      nbShow(NB.lab.slow, t, d, [0.12, 0.5, 0.2]); nbShow(NB.lab.wet, t, b + 0.1, [0.0, 0.08, 0.3]);
    } },
  // cut-front: the magic. Water crosses the clay, vapor rises outside, the heat leaves the inner pot, it turns cool
  { id: 'ciencia', html(w: World, s: Scene) { nbFlash(w, nbK(s, 'magia'), 0.4); },
    fn(t: number, u: number, s: Scene) {
      const mg = nbK(s, 'magia'), sa = nbK(s, 'sale'), ev = nbK(s, 'evapora'), ca = nbK(s, 'calor');
      nbLook([0, p3Lerp(0.36, 0.3, u), p3Lerp(2.0, 1.55, p3Smooth(u))], [0, 0.18, 0], 40, t);
      nbFridge(NB_TOPS, true); NB_WET.value = 0.8; NB_WETS.value = 1;
      if (t > mg && t < sa + 0.3) nbGlow(t, [[-0.2, 0.3, 0.03], [0.2, 0.3, 0.03], [-0.17, 0.15, 0.03], [0.17, 0.15, 0.03], [0, 0.4, 0.03]], mg, 1 - p3Ramp(t, sa, sa + 0.3), 0.08);
      nbSeep(t, p3Ramp(t, sa, sa + 0.4)); nbVapor(t, p3Ramp(t, ev - 0.2, ev + 0.5) * 1.3, true);
      nbHeat(t, p3Ramp(t, ev + 0.3, ca)); nbCool(p3Ramp(t, ca, ca + 0.8));
      nbShow(NB.lab.evap, t, ev, [0, 0.03, 0.3], 1.2 * (1 - p3Ramp(t, ca - 0.2, ca))); nbShow(NB.lab.heat, t, ca, [0, 0.03, 0.3], 1.2);
    } },
  // close on the wet clay: vapor like sweat; the sweating face card
  { id: 'sudor', html(w: World, s: Scene) { nbCard(w, nbK(s, 'cuerpo'), `${NB_SWEAT}= SUDOR`, '#ffffff', '#15161c', 1320, 104); },
    fn(t: number, u: number, s: Scene) {
      nbLook([p3Lerp(0.6, 0.5, u), p3Lerp(0.42, 0.38, u), p3Lerp(1.35, 1.2, u)], [0.06, 0.16, 0], 40, t);
      nbFridge(); NB_WET.value = 0.9; NB_WETS.value = 1; nbVapor(t, 1.4);
    } },
  // top 3/4: fruits and vegetables drop into the inner pot
  { id: 'frutas', fn(t: number, u: number, s: Scene) {
      nbLook([p3Lerp(0.25, 0.32, u), p3Lerp(1.05, 0.98, u), p3Lerp(0.9, 0.85, u)], [0, 0.24, 0], 40, t);
      nbFridge(); NB_WET.value = 0.8; NB_WETS.value = 1;
      NB.fruits.visible = true; NB.fruits.pose(t, nbK(s, 'frutas') - 0.25, 0.09);
    } },
  // wide: the wet cloth drapes over it, the awning slides in for shade, the wind blows
  { id: 'tapa', fn(t: number, u: number, s: Scene) {
      nbOrbit(t, p3Lerp(0.5, 0.35, u), p3Lerp(1.9, 2.15, u), p3Lerp(0.95, 0.9, u), [0.03, 0.18, 0], 40);
      const tr = nbK(s, 'trapo'), so = nbK(s, 'sombra'), co = nbK(s, 'corra');
      nbFridge(); NB_WET.value = 0.8; NB_WETS.value = 1; NB_WETC.value = 1; NB.fruits.visible = true; NB.fruits.pose(t, NB_DONE);
      NB.cloth.pose(t, p3Ramp(t, tr - 0.35, tr + 0.75), NB_BIG.H, NB_R);
      const aw = p3Ramp(t, so - 0.45, so + 0.15); NB.awning.visible = aw > 0; NB.awning.position.set(p3Lerp(2.2, 0.3, aw), 1.05, 0.35); NB.sun.intensity = p3Lerp(3.1, 1.6, aw);
      nbShow(NB.lab.shade, t, so + 0.1, [-0.05, 0.58, 0]);
      nbWind(t, p3Ramp(t, co - 0.3, co + 0.2)); nbVapor(t, p3Ramp(t, co, co + 0.6)); nbShow(NB.lab.air, t, co + 0.15, [-0.3, 0.4, 0.15], 0.9);
    } },
  // two thermometers: outside 35 °C, inside drops to 25 °C; -10 °C; no plug
  { id: 'resultado', html(w: World, s: Scene) { nbCard(w, nbK(s, 'sin'), `${NB_PLUG}SIN ENCHUFE`, '#ffd23a', '#15161c', 1330, 96); },
    fn(t: number, u: number, s: Scene) {
      const ca = nbK(s, 'caluroso'), di = nbK(s, 'diez');
      const sn = nbK(s, 'sin'); nbLook([p3Lerp(-0.05, 0.05, u), p3Lerp(0.58, 0.52, u), p3Lerp(2.45, 2.3, u)], [0, 0.17, 0], 40, t);
      nbDone(t, 1); NB.sun.intensity = 2.6;
      NB.th1.visible = true; NB.th1.position.set(-0.28, 0, 0.32); NB.th1.pose(0.85, 0);
      NB.th2.visible = true; NB.th2.position.set(0.28, 0, 0.32); NB.th2.pose(p3Lerp(0.85, 0.42, p3Ramp(t, ca + 0.3, di)), p3Ramp(t, ca + 0.3, di));
      nbShow(NB.lab.t35, t, ca, [-0.27, 0.53, 0.32], 0.85); nbShow(NB.lab.t25, t, di - 0.2, [0.27, 0.53, 0.32], 0.85);
      nbShow(NB.lab.minus, t, di, [0, 0.06, 0.45], 1.7 * (1 + 0.04 * Math.sin((t - di) * 6)) * (1 - p3Ramp(t, sn - 0.25, sn)));
    } },
  // crane up around the fridge: the can tops it up, ×2 AL DÍA; GUÁRDALO
  { id: 'cierre', html(w: World, s: Scene) { nbSave(w, nbK(s, 'guarda')); },
    fn(t: number, u: number, s: Scene) {
      const k = p3Smooth(u), dd = nbK(s, 'dos');
      nbOrbit(t, p3Lerp(-0.4, 0.5, k), p3Lerp(1.7, 1.9, k), p3Lerp(0.7, 1.25, k), [0, 0.1, 0], 40);
      nbDone(t, 1);
      const inn = p3Ramp(t, s.t0, s.t0 + 0.4), out = p3Ramp(t, dd + 1.0, dd + 1.4);
      NB.can.visible = out < 1; NB.can.position.set(-0.27 - 0.3 * (1 - inn) - 0.3 * out, 0.52 + 0.2 * out, 0); NB.can.rotation.set(0, 0, -0.55 * inn * (1 - out)); NB.can.updateMatrixWorld(true);
      const tp = NB.can.tip.getWorldPosition(new THREE.Vector3()); NB.dropsW.pose(t, inn > 0.95 && out < 0.2, [tp.x, tp.y, tp.z], NB_BIG.H + 0.02, 2.2, 0.035, [0.3, 0, 0]);
      const gu = nbK(s, 'guarda'); nbShow(NB.lab.x2, t, dd, [0.0, 0.05, 0.4], 1.5 * (1 - p3Ramp(t, gu - 0.25, gu)));
    } },
];
nbShots(NB_SHOTS, (t, u, shot, s) => { nbRest(t); shot.fn(t, u, s); });
